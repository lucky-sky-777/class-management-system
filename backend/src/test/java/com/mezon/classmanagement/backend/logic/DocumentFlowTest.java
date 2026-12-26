package com.mezon.classmanagement.backend.logic;

import com.mezon.classmanagement.backend.infrastructure.ingest.dto.IngestRequest;
import com.mezon.classmanagement.backend.domain.auth.entity.User;
import com.mezon.classmanagement.backend.domain.auth.repository.UserRepository;
import com.mezon.classmanagement.backend.domain.auth.service.AuthService;
import com.mezon.classmanagement.backend.domain.auth.service.JwtService;
import com.mezon.classmanagement.backend.domain.auth.service.UserService;
import com.mezon.classmanagement.backend.domain.document.controller.DocumentController;
import com.mezon.classmanagement.backend.domain.document.dto.request.InternalUpdateDocumentRequestDto;
import com.mezon.classmanagement.backend.domain.document.entity.Document;
import com.mezon.classmanagement.backend.domain.document.projection.DocumentStorageProjection;
import com.mezon.classmanagement.backend.domain.document.repository.DocumentRepository;
import com.mezon.classmanagement.backend.domain.document.service.DocumentService;
import com.mezon.classmanagement.backend.domain.documentaction.document_download.service.DocumentDownloadService;
import com.mezon.classmanagement.backend.domain.documentaction.document_view.service.DocumentViewService;
import com.mezon.classmanagement.backend.infrastructure.chunk.service.ChunkService;
import com.mezon.classmanagement.backend.infrastructure.document_chunk.entity.DocumentChunk;
import com.mezon.classmanagement.backend.infrastructure.ingest.dto.RabbitIngestRequest;
import com.mezon.classmanagement.backend.infrastructure.ingest.service.DocumentOutbox;
import com.mezon.classmanagement.backend.infrastructure.ingest.service.IngestService;
import com.mezon.classmanagement.backend.infrastructure.ingest.service.IngestTransactions;
import com.mezon.classmanagement.backend.infrastructure.ingest.service.UploadStagingService;
import com.mezon.classmanagement.backend.infrastructure.s3.service.S3Service;
import com.mezon.classmanagement.backend.infrastructure.vector.entity.BaseVector;
import com.mezon.classmanagement.backend.infrastructure.vector.entity.impl.Vector1536;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.mock.web.MockMultipartFile;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.OutputStream;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.*;
import static org.mockito.Mockito.*;

class DocumentFlowTest {
	private final DocumentService documents = mock(DocumentService.class);
	private final DocumentDownloadService downloads = mock(DocumentDownloadService.class);
	private final DocumentViewService views = mock(DocumentViewService.class);
	private final UploadStagingService staging = mock(UploadStagingService.class);
	private final IngestTransactions transactions = mock(IngestTransactions.class);
	private final S3Service storage = mock(S3Service.class);
	private final ChunkService chunkService = mock(ChunkService.class);
	private final IngestService ingest = new IngestService(staging, transactions, storage, chunkService, null);
	private final JwtService jwt = mock(JwtService.class);
	private final DocumentOutbox outbox = mock(DocumentOutbox.class);
	private final DocumentController controller = new DocumentController(mock(AuthService.class),
			jwt, documents, views, downloads, ingest, outbox);

	@Test
	void retryQueuesOnlyTheRequestedDocument() {
		var response = controller.retry(17L);
		assertThat(response.getStatusCode().value()).isEqualTo(202);
		assertThat(response.getBody().getSuccess()).isTrue();
		verify(outbox).retry(17L);
		verifyNoInteractions(staging, storage);
	}

	@Test
	void downloadCountsOnlyFlushedResponses() throws Exception {
		when(jwt.extractUserIdFromAuthentication(any())).thenReturn(7L);
		var file = mock(DocumentStorageProjection.class);
		when(file.getFileName()).thenReturn("notes.txt");
		when(documents.findStorageByIdOrThrow(1L)).thenReturn(file);
		when(documents.openStream(7L, file)).thenThrow(new IllegalStateException("S3"))
				.thenAnswer(i -> new ByteArrayInputStream(new byte[]{1, 2}));
		var body = controller.download(1L).getBody();
		verifyNoInteractions(downloads);
		assertThatThrownBy(() -> body.writeTo(OutputStream.nullOutputStream())).isInstanceOf(IllegalStateException.class);
		var interrupted = new OutputStream() {
			public void write(int value) throws IOException { throw new IOException("disconnected"); }
		};
		assertThatThrownBy(() -> body.writeTo(interrupted)).isInstanceOf(IOException.class);
		verifyNoInteractions(downloads);
		var output = new ByteArrayOutputStream();
		body.writeTo(output);
		assertThat(output.size()).isEqualTo(2);
		verify(downloads).create(7L, 1L);
	}

	@Test
	void detailIncludesCurrentView() {
		when(jwt.extractUserIdFromAuthentication(any())).thenReturn(7L);
		controller.get(1L);
		var order = inOrder(views, documents);
		order.verify(views).create(7L, 1L);
		order.verify(documents).get(7L, 1L);
	}

	@ParameterizedTest
	@ValueSource(ints = {202, 207, 503})
	void reportsEveryFileInRequestOrder(int status) throws Exception {
		var a = new MockMultipartFile("files", "a.txt", "text/plain", new byte[]{1});
		var b = new MockMultipartFile("files", "b.txt", "text/plain", new byte[]{2});
		when(staging.stage(any())).thenAnswer(i -> {
			IngestRequest request = i.getArgument(0);
			var file = request.multipartFile();
			if (status == 503 || (status == 207 && file == a)) throw new IOException("storage");
			return file == a ? 1L : 2L;
		});
		var response = controller.upload(1L, 2L, List.of(a, b));
		assertThat(response.getStatusCode().value()).isEqualTo(status);
		var result = response.getBody();
		assertThat(result.getSuccess()).isEqualTo(status != 503);
		assertThat(result.getData()).extracting(IngestService.UploadResult::fileName).containsExactly("a.txt", "b.txt");
		assertThat(result.getData().getFirst().accepted()).isEqualTo(status == 202);
		assertThat(result.getData().getLast().documentId()).isEqualTo(status == 503 ? null : 2L);
		verifyNoInteractions(storage);
	}

	@Test
	void ingestCompletesWithZeroVectorsWithoutCallingEmbedding() throws Exception {
		var request = new RabbitIngestRequest(1L, 2L, "key", "notes.txt");
		var startedAt = new java.sql.Timestamp(2000);
		when(transactions.claim(request)).thenReturn(Optional.of(startedAt));
		when(storage.getFile("key")).thenReturn(new ByteArrayInputStream(new byte[]{1, 2, 3}));
		when(chunkService.getChunkList(any(), any())).thenReturn(List.of("first chunk", "second chunk"));

		ingest.ingestFromRabbit(request);

		@SuppressWarnings("unchecked")
		var rowsCaptor = org.mockito.ArgumentCaptor.forClass((Class<List<DocumentChunk>>) (Class<?>) List.class);
		var docVectorCaptor = org.mockito.ArgumentCaptor.forClass(Vector1536.class);
		verify(transactions).complete(eq(2L), eq(startedAt), rowsCaptor.capture(), eq(List.of("first chunk", "second chunk")), docVectorCaptor.capture());

		assertThat(rowsCaptor.getValue()).hasSize(2);
		for (DocumentChunk row : rowsCaptor.getValue()) {
			assertThat(row.getEmbedding().getValues()).containsOnly(0.0f);
		}
		assertThat(docVectorCaptor.getValue().getValues()).containsOnly(0.0f);
	}

	@Test
	void s3FailureMarksErrorOnlyOnceOnRedelivery() {
		var request = new RabbitIngestRequest(1L, 2L, "key", "file.txt");
		var startedAt = new java.sql.Timestamp(1000);
		when(transactions.claim(request)).thenReturn(Optional.of(startedAt)).thenReturn(Optional.empty());
		when(storage.getFile("key")).thenThrow(new IllegalStateException("unavailable"));
		ingest.ingestFromRabbit(request);
		ingest.ingestFromRabbit(request);
		verify(transactions).fail(2L, startedAt);
		verify(storage).getFile("key");
	}

	@Test
	void errorPreservesExistingVector() {
		var repository = mock(DocumentRepository.class);
		var document = Document.create(1L);
		var vector = new Vector1536();
		document.setEmbedding(vector);
		when(repository.findById(1L)).thenReturn(Optional.of(document));
		new DocumentService(null, null, repository, null, null, null, null)
				.updateInternal(1L, new InternalUpdateDocumentRequestDto(Document.Status.ERROR, null));
		assertThat(document.getStatus()).isEqualTo(Document.Status.ERROR);
		assertThat(document.getEmbedding()).isSameAs(vector);
	}

	@Test
	void convertsBaseVectorAndRejectsInvalidValues() {
		var repository = mock(UserRepository.class);
		var user = User.create(1L);
		when(repository.findByUsername("student")).thenReturn(Optional.of(user));
		var service = new UserService(repository, null, null);
		float[] values = new float[1536];
		values[0] = 1;
		service.updateEmbedding("student", new BaseVector(values));
		values[0] = Float.NaN;
		assertThat(user.getEmbedding().getValues()[0]).isEqualTo(1);
		assertThatThrownBy(() -> service.updateEmbedding("student", new BaseVector(values)))
				.isInstanceOf(IllegalArgumentException.class);
		assertThatThrownBy(() -> service.updateEmbedding("student", new BaseVector(new float[3])))
				.isInstanceOf(IllegalArgumentException.class);
		verify(repository).save(user);
	}
}
