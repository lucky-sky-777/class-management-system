package com.mezon.classmanagement.backend.infrastructure.ingest.service;

import com.mezon.classmanagement.backend.common.security.RateLimits;
import java.util.stream.IntStream;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import com.mezon.classmanagement.backend.infrastructure.embedding.service.EmbeddingService;
import com.mezon.classmanagement.backend.infrastructure.chunk.formatter.ChunkFormatterPipeline;
import com.mezon.classmanagement.backend.infrastructure.chunk.formatter.impl.GeminiChunkFormatter;
import com.mezon.classmanagement.backend.common.constant.DocumentMetadataKey;
import com.pgvector.PGvector;
import dev.langchain4j.data.document.Metadata;
import java.util.List;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.support.TransactionTemplate;

@Service
@Slf4j
@RequiredArgsConstructor
@ConditionalOnProperty(name = "app.workers.enabled", matchIfMissing = true)
public class AiIndexWorker {
    private final JdbcTemplate jdbc;
    private final TransactionTemplate tx;
    private final EmbeddingService embedding;
    private final RateLimits limits;
    record Job(long id, UUID generation) {}

    private static final String SCOPE = """
            from ai_jobs j join documents d on d.id=j.document_id
            join directory_documents dd on dd.document_id=d.id join directories dir on dir.id=dd.directory_id
            join classes c on c.id=dir.class_id
            where j.document_id=? and j.generation=? and c.external_ai_enabled and d.status='UPLOADED'
            and d.scan_status='PASSED' and d.moderation_status='PASSED'
            """;

    @Scheduled(fixedDelay = 1500, scheduler = "aiScheduler")
    public void runNext() {
        var jobs = jdbc.query("""
            update ai_jobs set attempts=attempts+1,next_attempt=now()+interval '30 minutes',generation=gen_random_uuid()
            where document_id=(select document_id from ai_jobs where next_attempt<=now() and attempts<3
                order by next_attempt limit 1 for update skip locked) returning document_id,generation
            """, (rs,n) -> new Job(rs.getLong(1),rs.getObject(2,UUID.class)));
        if (jobs.isEmpty()) return;
        Job job = jobs.getFirst();
        try {
            if (!eligible(job)) {
                tx.executeWithoutResult(status -> {
                    if (!claimCurrent(job)) return;
                    jdbc.update("update document_chunks set embedding=null where document_id=?", job.id);
                    jdbc.update("delete from document_cluster_memberships where document_id=?", job.id);
                    jdbc.update("update documents set embedding=null,ai_status='DISABLED' where id=?", job.id);
                });
                return;
            }
            String name = jdbc.queryForObject("select d.file_name " + SCOPE, String.class, job.id, job.generation);
            List<String> chunks = jdbc.queryForList("""
                select content from document_chunks where document_id=? order by "index"
                """, String.class, job.id);
            if (chunks.isEmpty()) throw new IllegalStateException();
            var formatted = new ChunkFormatterPipeline(List.of(new GeminiChunkFormatter()))
                    .formatList(chunks, new Metadata().put(DocumentMetadataKey.FILE_NAME, name));
            var vectors = embedding.embedChecked(name, formatted, () -> {
                if (!eligible(job)) throw new IllegalStateException();
                limits.requireAvailable();
            });
            if (vectors.size() != chunks.size()) throw new IllegalStateException();
            String header = chunks.getFirst() + (chunks.size() > 1 ? " " + chunks.get(1) : "");
            var summary = embedding.embedChecked(name, List.of(header), () -> {
                if (!eligible(job)) throw new IllegalStateException();
                limits.requireAvailable();
            }).getFirst();
            tx.executeWithoutResult(status -> {
                if (!eligible(job) || !claimCurrent(job)) return;
                jdbc.batchUpdate("update document_chunks set embedding=? where document_id=? and \"index\"=?",
                        IntStream.range(0, vectors.size()).boxed().toList(), 128, (ps, i) -> {
                            ps.setObject(1, new PGvector(vectors.get(i).getValues()));
                            ps.setLong(2,job.id);
                            ps.setInt(3,i);
                        });
                jdbc.update("update documents set embedding=?,ai_status='INDEXED' where id=?",
                        new PGvector(summary.getValues()), job.id);
            });
        } catch (Exception failure) {
            log.warn("ai_index_failed documentId={} type={}", job.id, failure.getClass().getSimpleName());
            jdbc.update("""
                update documents set ai_status='ERROR' where id=? and exists
                (select 1 from ai_jobs where document_id=? and generation=? and attempts>=3)
                """, job.id,job.id,job.generation);
        }
    }

    private boolean eligible(Job job) {
        return Boolean.TRUE.equals(jdbc.queryForObject("select exists(select 1 " + SCOPE + ")",
                Boolean.class, job.id, job.generation));
    }

    private boolean claimCurrent(Job job) {
        return jdbc.update("delete from ai_jobs where document_id=? and generation=?", job.id,job.generation) == 1;
    }
}
