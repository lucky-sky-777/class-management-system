package com.mezon.classmanagement.backend.infrastructure.ingest.service;

import com.mezon.classmanagement.backend.common.exception.entity.GlobalException;
import com.mezon.classmanagement.backend.infrastructure.embedding.service.EmbeddingService;
import com.mezon.classmanagement.backend.infrastructure.s3.service.S3Service;
import com.mezon.classmanagement.backend.infrastructure.vector.entity.BaseVector;
import com.mezon.classmanagement.backend.infrastructure.vector.entity.impl.Vector1536;
import com.pgvector.PGvector;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.transaction.TransactionStatus;
import org.springframework.transaction.support.TransactionCallback;
import org.springframework.transaction.support.TransactionTemplate;

import java.sql.ResultSet;
import java.util.Arrays;
import java.util.List;
import java.util.function.Consumer;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyList;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.contains;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.doAnswer;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

class DocumentEmbeddingWorkerTest {

	private static float[] vector(float fill) {
		float[] values = new float[Vector1536.DIMENSION];
		Arrays.fill(values, fill);
		return values;
	}

	private static TransactionTemplate immediateTx() {
		TransactionTemplate tx = mock(TransactionTemplate.class);
		when(tx.execute(any())).thenAnswer(invocation -> {
			TransactionCallback<?> callback = invocation.getArgument(0);
			return callback.doInTransaction(mock(TransactionStatus.class));
		});
		doAnswer(invocation -> {
			@SuppressWarnings("unchecked")
			Consumer<TransactionStatus> consumer = invocation.getArgument(0);
			consumer.accept(mock(TransactionStatus.class));
			return null;
		}).when(tx).executeWithoutResult(any());
		return tx;
	}

	private static ResultSet candidateRow(long id, String fileName, String storagePath, PGvector embedding) throws Exception {
		ResultSet rs = mock(ResultSet.class);
		when(rs.getLong("id")).thenReturn(id);
		when(rs.getString("file_name")).thenReturn(fileName);
		when(rs.getString("storage_path")).thenReturn(storagePath);
		when(rs.getObject("embedding")).thenReturn(embedding);
		return rs;
	}

	private static ResultSet chunkRow(long id, short index, String content, PGvector embedding) throws Exception {
		ResultSet rs = mock(ResultSet.class);
		when(rs.getLong("id")).thenReturn(id);
		when(rs.getShort("index")).thenReturn(index);
		when(rs.getString("content")).thenReturn(content);
		when(rs.getObject("embedding")).thenReturn(embedding);
		return rs;
	}

	@Test
	@SuppressWarnings("unchecked")
	void skipsAndDefersWhenS3ObjectMissing() {
		JdbcTemplate jdbc = mock(JdbcTemplate.class);
		S3Service s3 = mock(S3Service.class);
		EmbeddingService embedding = mock(EmbeddingService.class);
		DocumentEmbeddingWorker worker = new DocumentEmbeddingWorker(jdbc, immediateTx(), s3, embedding, true, 10, 0, 60);

		when(jdbc.query(contains("FROM documents d"), any(RowMapper.class))).thenAnswer(invocation -> {
			RowMapper<DocumentEmbeddingWorker.CandidateDocument> mapper = invocation.getArgument(1);
			return List.of(mapper.mapRow(candidateRow(10L, "notes.pdf", "upload/notes.pdf", new PGvector(vector(0f))), 0));
		});
		when(s3.documentExists("upload/notes.pdf")).thenReturn(false);

		assertThat(worker.processNext()).isTrue();
		verifyNoInteractions(embedding);
		verify(jdbc).update(contains("embedding_next_attempt"), eq(60L), eq(10L));
	}

	@Test
	@SuppressWarnings("unchecked")
	void embedsFormattedChunksAndHeaderThenMarksReady() throws Exception {
		JdbcTemplate jdbc = mock(JdbcTemplate.class);
		S3Service s3 = mock(S3Service.class);
		EmbeddingService embedding = mock(EmbeddingService.class);
		DocumentEmbeddingWorker worker = new DocumentEmbeddingWorker(jdbc, immediateTx(), s3, embedding, true, 10, 0, 60);

		when(jdbc.query(contains("FROM documents d"), any(RowMapper.class))).thenAnswer(invocation -> {
			RowMapper<DocumentEmbeddingWorker.CandidateDocument> mapper = invocation.getArgument(1);
			return List.of(mapper.mapRow(candidateRow(7L, "notes.pdf", "upload/notes.pdf", new PGvector(vector(0f))), 0));
		});
		when(s3.documentExists("upload/notes.pdf")).thenReturn(true);
		when(jdbc.query(contains("FROM document_chunks"), any(RowMapper.class), eq(7L))).thenAnswer(invocation -> {
			RowMapper<DocumentEmbeddingWorker.ChunkRow> mapper = invocation.getArgument(1);
			return List.of(
					mapper.mapRow(chunkRow(101L, (short) 0, "Chunk one", new PGvector(vector(0f))), 0),
					mapper.mapRow(chunkRow(102L, (short) 1, "Chunk two", new PGvector(vector(0f))), 1)
			);
		});
		when(jdbc.queryForList(contains("FOR UPDATE"), eq(Long.class), eq(7L))).thenReturn(List.of(7L));
		when(embedding.embedMultipleText(anyList()))
				.thenReturn(List.of(new BaseVector(vector(1f)), new BaseVector(vector(2f))));
		when(embedding.embedSingleDocumentText(eq("notes.pdf"), eq("Chunk one Chunk two")))
				.thenReturn(new BaseVector(vector(3f)));

		assertThat(worker.processNext()).isTrue();

		ArgumentCaptor<List<String>> formattedCaptor = ArgumentCaptor.forClass(List.class);
		verify(embedding).embedMultipleText(formattedCaptor.capture());
		assertThat(formattedCaptor.getValue()).containsExactly(
				"title: notes.pdf (Phần 1) | text: Chunk one",
				"title: notes.pdf (Phần 2) | text: Chunk two"
		);
		verify(embedding).embedSingleDocumentText("notes.pdf", "Chunk one Chunk two");
		verify(jdbc).batchUpdate(contains("UPDATE document_chunks SET embedding"), anyList());
		verify(jdbc).update(contains("embedding_status = 'READY'"), any(PGvector.class), eq(7L));
	}

	@Test
	@SuppressWarnings("unchecked")
	void preservesCompletedChunkBatchesAndResumesAfterRateLimit() throws Exception {
		JdbcTemplate jdbc = mock(JdbcTemplate.class);
		S3Service s3 = mock(S3Service.class);
		EmbeddingService embedding = mock(EmbeddingService.class);
		DocumentEmbeddingWorker worker = new DocumentEmbeddingWorker(jdbc, immediateTx(), s3, embedding, true, 2, 0, 60);

		when(jdbc.query(contains("FROM documents d"), any(RowMapper.class))).thenAnswer(invocation -> {
			RowMapper<DocumentEmbeddingWorker.CandidateDocument> mapper = invocation.getArgument(1);
			return List.of(mapper.mapRow(candidateRow(9L, "lec.pdf", "upload/lec.pdf", new PGvector(vector(0f))), 0));
		});
		when(s3.documentExists("upload/lec.pdf")).thenReturn(true);
		when(jdbc.queryForList(contains("FOR UPDATE"), eq(Long.class), eq(9L))).thenReturn(List.of(9L));

		// Run 1: batch 1 succeeds, batch 2 hits rate limit
		when(jdbc.query(contains("FROM document_chunks"), any(RowMapper.class), eq(9L))).thenAnswer(invocation -> {
			RowMapper<DocumentEmbeddingWorker.ChunkRow> mapper = invocation.getArgument(1);
			return List.of(
					mapper.mapRow(chunkRow(201L, (short) 0, "One", new PGvector(vector(0f))), 0),
					mapper.mapRow(chunkRow(202L, (short) 1, "Two", new PGvector(vector(0f))), 1),
					mapper.mapRow(chunkRow(203L, (short) 2, "Three", new PGvector(vector(0f))), 2)
			);
		});
		when(embedding.embedMultipleText(eq(List.of(
				"title: lec.pdf (Phần 1) | text: One",
				"title: lec.pdf (Phần 2) | text: Two"
		)))).thenReturn(List.of(new BaseVector(vector(1f)), new BaseVector(vector(2f))));
		when(embedding.embedMultipleText(eq(List.of(
				"title: lec.pdf (Phần 3) | text: Three"
		)))).thenThrow(new GlobalException(GlobalException.Type.TOO_MANY_REQUEST, "rate limit"))
				.thenReturn(List.of(new BaseVector(vector(3f))));

		assertThat(worker.processNext()).isTrue();
		verify(jdbc, times(1)).batchUpdate(contains("UPDATE document_chunks SET embedding"), anyList());
		verify(jdbc, never()).update(contains("embedding_status = 'READY'"), any(PGvector.class), eq(9L));
		verify(jdbc).update(contains("embedding_next_attempt"), eq(60L), eq(9L));

		// Run 2: chunks 0 and 1 already persisted as non-zero vectors; only chunk 2 and header are embedded
		when(jdbc.query(contains("FROM document_chunks"), any(RowMapper.class), eq(9L))).thenAnswer(invocation -> {
			RowMapper<DocumentEmbeddingWorker.ChunkRow> mapper = invocation.getArgument(1);
			return List.of(
					mapper.mapRow(chunkRow(201L, (short) 0, "One", new PGvector(vector(1f))), 0),
					mapper.mapRow(chunkRow(202L, (short) 1, "Two", new PGvector(vector(2f))), 1),
					mapper.mapRow(chunkRow(203L, (short) 2, "Three", new PGvector(vector(0f))), 2)
			);
		});
		when(embedding.embedSingleDocumentText("lec.pdf", "One Two")).thenReturn(new BaseVector(vector(4f)));

		assertThat(worker.processNext()).isTrue();
		verify(embedding, times(2)).embedMultipleText(eq(List.of(
				"title: lec.pdf (Phần 3) | text: Three"
		)));
		verify(jdbc).update(contains("embedding_status = 'READY'"), any(PGvector.class), eq(9L));
	}

	@Test
	void isZeroVectorDetectsZeroAndNonZeroVectors() {
		assertThat(DocumentEmbeddingWorker.isZeroVector(null)).isTrue();
		assertThat(DocumentEmbeddingWorker.isZeroVector(new float[1536])).isTrue();
		assertThat(DocumentEmbeddingWorker.isZeroVector(new PGvector(new float[1536]))).isTrue();
		assertThat(DocumentEmbeddingWorker.isZeroVector(new Vector1536())).isTrue();
		assertThat(DocumentEmbeddingWorker.isZeroVector("[0,0,0]")).isTrue();
		assertThat(DocumentEmbeddingWorker.isZeroVector("  ")).isTrue();

		float[] nonZero = new float[1536];
		nonZero[500] = 0.01f;
		assertThat(DocumentEmbeddingWorker.isZeroVector(nonZero)).isFalse();
		assertThat(DocumentEmbeddingWorker.isZeroVector(new PGvector(nonZero))).isFalse();
		assertThat(DocumentEmbeddingWorker.isZeroVector(new Vector1536(nonZero))).isFalse();
		assertThat(DocumentEmbeddingWorker.isZeroVector("[0,0.5,0]")).isFalse();
	}
}
