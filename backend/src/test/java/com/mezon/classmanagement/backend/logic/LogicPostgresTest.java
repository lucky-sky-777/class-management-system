package com.mezon.classmanagement.backend.logic;

import com.mezon.classmanagement.backend.common.security.ClassSecurity;
import com.mezon.classmanagement.backend.domain.search.service.SearchService;
import java.sql.Timestamp;
import java.util.Set;
import java.util.concurrent.atomic.AtomicInteger;
import com.mezon.classmanagement.backend.TestActor;
import com.mezon.classmanagement.backend.domain.classuser.dto.UpdateClassUserRoleRequestDto;
import com.mezon.classmanagement.backend.domain.classuser.dto.UpdateClassUserPermissionsRequestDto;
import com.mezon.classmanagement.backend.common.security.authority.ClassPermission;
import org.springframework.security.access.AccessDeniedException;
import java.util.concurrent.TimeUnit;
import com.mezon.classmanagement.backend.domain.cmeans.repository.DocumentClusterMembershipRepository;
import com.mezon.classmanagement.backend.domain.cmeans.service.DocumentClusterMembershipService;
import com.mezon.classmanagement.backend.domain.documentaction.document_view.service.DocumentViewService;
import com.mezon.classmanagement.backend.domain.documentaction.document_download.service.DocumentDownloadService;
import com.mezon.classmanagement.backend.domain.documentaction.document_bookmark.service.DocumentBookmarkService;
import com.mezon.classmanagement.backend.domain.documentaction.projection.DocumentActionProjection;
import com.mezon.classmanagement.backend.infrastructure.user_vector.UserVectorService;
import com.mezon.classmanagement.backend.domain.documentaction.document_view.repository.DocumentViewRepository;
import com.mezon.classmanagement.backend.domain.documentaction.document_download.repository.DocumentDownloadRepository;
import com.mezon.classmanagement.backend.domain.documentaction.document_bookmark.repository.DocumentBookmarkRepository;
import org.hibernate.SessionFactory;
import java.util.Map;
import java.util.Collections;
import com.mezon.classmanagement.backend.domain.document.service.DocumentService;
import com.mezon.classmanagement.backend.domain.document.entity.Document;
import com.mezon.classmanagement.backend.infrastructure.ingest.service.UploadStagingService;
import com.mezon.classmanagement.backend.infrastructure.ingest.dto.IngestRequest;
import com.mezon.classmanagement.backend.infrastructure.document_chunk.service.DocumentChunkService;
import com.mezon.classmanagement.backend.infrastructure.document_tag.tag.service.TagService;
import org.springframework.mock.web.MockMultipartFile;
import java.io.InputStream;
import java.io.IOException;
import java.util.Arrays;
import com.mezon.classmanagement.backend.common.exception.entity.GlobalException;
import com.mezon.classmanagement.backend.common.security.authority.ClassRole;
import com.mezon.classmanagement.backend.domain.auth.entity.User;
import com.mezon.classmanagement.backend.domain.auth.repository.UserRepository;
import com.mezon.classmanagement.backend.domain.auth.service.UserService;
import com.mezon.classmanagement.backend.domain.classuser.classuser_request.repository.ClassUserRequestRepository;
import com.mezon.classmanagement.backend.domain.classuser.classuser_request.service.ClassUserRequestService;
import com.mezon.classmanagement.backend.domain.classuser.dto.CreateClassUserRequestDto;
import com.mezon.classmanagement.backend.domain.classuser.mapper.ClassUserMapperImpl;
import com.mezon.classmanagement.backend.domain.classuser.repository.ClassUserRepository;
import com.mezon.classmanagement.backend.domain.classuser.service.ClassUserService;
import com.mezon.classmanagement.backend.domain.clazz.dto.createandupdate.CreateAndUpdateClassRequestDto;
import com.mezon.classmanagement.backend.domain.clazz.mapper.ClassMapperImpl;
import com.mezon.classmanagement.backend.domain.clazz.repository.ClassRepository;
import com.mezon.classmanagement.backend.domain.clazz.service.ClassService;
import com.mezon.classmanagement.backend.domain.document.repository.DocumentRepository;
import com.mezon.classmanagement.backend.domain.friend.follower.repository.FollowerRepository;
import com.mezon.classmanagement.backend.domain.friend.following.repository.FollowingRepository;
import com.mezon.classmanagement.backend.domain.friend.following.service.FollowingService;
import com.mezon.classmanagement.backend.domain.friend.repository.FriendRepository;
import com.mezon.classmanagement.backend.domain.history.search_history.repository.SearchHistoryRepository;
import com.mezon.classmanagement.backend.domain.interest.repository.InterestRepository;
import com.mezon.classmanagement.backend.domain.interest.topic.repository.TopicRepository;
import com.mezon.classmanagement.backend.domain.interest.topic.service.TopicService;
import com.mezon.classmanagement.backend.domain.rag.entity.RagChat;
import com.mezon.classmanagement.backend.domain.rag.repository.RagChatRepository;
import com.mezon.classmanagement.backend.domain.rag.service.RagChatService;
import com.mezon.classmanagement.backend.domain.search.repository.SearchRepository;
import com.mezon.classmanagement.backend.infrastructure.ingest.dto.RabbitIngestRequest;
import com.mezon.classmanagement.backend.infrastructure.ingest.service.DocumentOutbox;
import com.mezon.classmanagement.backend.infrastructure.ingest.service.DocumentJobScheduler;
import com.mezon.classmanagement.backend.infrastructure.ingest.service.IngestTransactions;
import com.mezon.classmanagement.backend.infrastructure.rabbitmq.FileProducer;
import com.mezon.classmanagement.backend.infrastructure.s3.service.S3Service;
import org.junit.jupiter.api.*;
import org.junit.jupiter.api.condition.EnabledIfEnvironmentVariable;
import org.springframework.core.io.ClassPathResource;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.jpa.repository.support.JpaRepositoryFactory;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.datasource.DriverManagerDataSource;
import org.springframework.orm.jpa.JpaTransactionManager;
import org.springframework.orm.jpa.LocalContainerEntityManagerFactoryBean;
import org.springframework.orm.jpa.SharedEntityManagerCreator;
import org.springframework.orm.jpa.vendor.HibernateJpaVendorAdapter;
import org.springframework.transaction.support.TransactionTemplate;
import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.UUID;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.Executors;
import static org.assertj.core.api.Assertions.*;
import static org.mockito.Mockito.*;

@TestInstance(TestInstance.Lifecycle.PER_CLASS)
@EnabledIfEnvironmentVariable(named = "LOGIC_TEST_JDBC_URL", matches = "jdbc:postgresql:.*")
class LogicPostgresTest {
	private final String schema = "logic_" + UUID.randomUUID().toString().replace("-", "");
	private final LocalContainerEntityManagerFactoryBean factory = new LocalContainerEntityManagerFactoryBean();
	private JdbcTemplate jdbc;
	private JpaRepositoryFactory repositories;
	private TransactionTemplate tx;

	@BeforeAll
	void setup() throws Exception {
		var source = new DriverManagerDataSource(System.getenv("LOGIC_TEST_JDBC_URL"),
				System.getenv("LOGIC_TEST_USER"), System.getenv("LOGIC_TEST_PASSWORD"));
		jdbc = new JdbcTemplate(source);
		jdbc.execute("CREATE SCHEMA " + schema);
		source.setSchema(schema);
		jdbc.execute(new ClassPathResource("logic_fixture.sql").getContentAsString(StandardCharsets.UTF_8));
		factory.setDataSource(source);
		factory.setJpaPropertyMap(Map.of("hibernate.generate_statistics", true));
		factory.setPackagesToScan("com.mezon.classmanagement.backend");
		factory.setJpaVendorAdapter(new HibernateJpaVendorAdapter());
		factory.afterPropertiesSet();
		var emf = factory.getObject();
		tx = new TransactionTemplate(new JpaTransactionManager(emf));
		repositories = new JpaRepositoryFactory(SharedEntityManagerCreator.createSharedEntityManager(emf));
	}

	@AfterAll
	void cleanup() {
		factory.destroy();
		jdbc.execute("DROP SCHEMA IF EXISTS " + schema + " CASCADE");
	}

	private int count(String sql) {
		return jdbc.queryForObject("SELECT count(*) FROM " + sql, Integer.class);
	}

	private void run(Runnable operation) {
		tx.executeWithoutResult(status -> operation.run());
	}

	private int concurrent(Runnable first, Runnable second) throws Exception {
		var start = new CountDownLatch(1);
		try (var pool = Executors.newFixedThreadPool(2)) {
			var tasks = List.of(first, second).stream().map(operation -> pool.submit(() -> {
				start.await();
				try {
					run(operation);
					return 1;
				} catch (GlobalException rejected) {
					return 0;
				}
			})).toList();
			start.countDown();
			return tasks.getFirst().get() + tasks.getLast().get();
		}
	}

	@Test
	void classAndApprovalRollBackWhenMembershipInsertFails() {
		var classes = repositories.getRepository(ClassRepository.class);
		var requests = repositories.getRepository(ClassUserRequestRepository.class);
		var members = new ClassUserService(repositories.getRepository(ClassUserRepository.class),
				classes, requests, repositories.getRepository(UserRepository.class), new ClassUserMapperImpl());
		var joins = new ClassUserRequestService(requests, null, members);
		var service = new ClassService(classes, jdbc, new ClassMapperImpl(), mock(UserService.class), members, joins);
		assertThatThrownBy(() -> run(() -> service.createClass(99L,
				CreateAndUpdateClassRequestDto.builder().name("rollback").build())))
				.hasStackTraceContaining("class_users_user_id_check");
		assertThat(count("classes WHERE name='rollback'")).isZero();
		jdbc.update("INSERT INTO classuser_requests(id,class_id,creator_user_id) VALUES (99,1,99)");
		assertThatThrownBy(() -> TestActor.as(1, () -> run(() -> joins.approve(1L, 1L, 99L))))
				.hasStackTraceContaining("class_users_user_id_check");
		assertThat(count("classuser_requests WHERE id=99 AND status='PENDING'")).isOne();
	}

	@Test
	void serializesMembershipTransitionsAndFiltersPendingRequests() throws Exception {
		var classes = repositories.getRepository(ClassRepository.class);
		var requests = repositories.getRepository(ClassUserRequestRepository.class);
		var members = new ClassUserService(repositories.getRepository(ClassUserRepository.class),
				classes, requests, repositories.getRepository(UserRepository.class), new ClassUserMapperImpl());
		var joins = new ClassUserRequestService(requests, null, members);
		jdbc.update("INSERT INTO classuser_requests(id,class_id,creator_user_id) VALUES (10,1,2),(11,2,2),(12,1,3),(13,1,4)");
		assertThat(joins.getListByCreator(2L, 1L)).singleElement().satisfies(r -> assertThat(r.getId()).isEqualTo(10L));
		assertThat(joins.getListByCreator(2L)).hasSize(2);
		TestActor.as(1, () -> run(() -> members.createClassUser(1L, new CreateClassUserRequestDto(2L), ClassRole.CLASS_MEMBER)));
		TestActor.as(2, () -> run(() -> members.leave(1L, 2L)));
		assertThat(count("classuser_requests WHERE creator_user_id=2 AND status='PENDING'")).isOne();
		assertThat(count("classuser_requests WHERE id=10 AND status='APPROVED'")).isOne();
		assertThat(classes.getJoinedClasses(1L)).allMatch(c -> c.getMyRole() == ClassRole.CLASS_ADMIN);
		assertThat(classes.getJoinedClasses(2L)).singleElement().satisfies(c -> assertThat(c.getId()).isEqualTo(2L));
		assertThatThrownBy(() -> TestActor.as(1, () -> run(() -> members.deleteClassUser(1L, 1L)))).isInstanceOf(GlobalException.class);
		Runnable approve = () -> TestActor.as(1, () -> joins.approve(1L, 1L, 12L));
		assertThat(concurrent(approve, approve)).isOne();
		assertThat(count("class_users WHERE class_id=1 AND user_id=3")).isOne();
		TestActor.as(3, () -> run(() -> members.leave(1L, 3L)));
		assertThat(classes.getJoinedClasses(3L)).isEmpty();
		assertThat(concurrent(() -> TestActor.as(1, () -> joins.approve(1L, 1L, 13L)),
				() -> TestActor.as(4, () -> joins.cancel(1L, 4L, 13L)))).isOne();
		assertThat(count("class_users WHERE class_id=1 AND user_id=4"))
				.isEqualTo(count("classuser_requests WHERE id=13 AND status='APPROVED'"));
		jdbc.update("INSERT INTO classes(id,owner_user_id) VALUES (50,1)");
		jdbc.update("INSERT INTO class_users(user_id,class_id,role) VALUES (1,50,'CLASS_ADMIN'),(6,50,'CLASS_ADMIN')");
		assertThat(concurrent(() -> TestActor.as(1, () -> members.deleteClassUser(50L, 1L)),
				() -> TestActor.as(1, () -> members.deleteClassUser(50L, 6L)))).isOne();
		assertThat(count("class_users WHERE class_id=50")).isOne();
	}

	@Test
	void revokingMemberManagementLeavesPendingRequestsUntouched() {
		var requests = repositories.getRepository(ClassUserRequestRepository.class);
		var members = new ClassUserService(repositories.getRepository(ClassUserRepository.class),
				repositories.getRepository(ClassRepository.class), requests,
				repositories.getRepository(UserRepository.class), new ClassUserMapperImpl());
		var joins = new ClassUserRequestService(requests, null, members);
		jdbc.update("INSERT INTO classes(id,owner_user_id) VALUES (52,1)");
		jdbc.update("INSERT INTO class_users(user_id,class_id,role) VALUES (1,52,'CLASS_ADMIN'),(5,52,'CLASS_MEMBER')");
		jdbc.update("INSERT INTO classuser_requests(id,class_id,creator_user_id) VALUES (52,52,3),(53,52,4)");
		TestActor.as(1, () -> run(() -> members.updateClassUserPermissions(52L, 5L,
				new UpdateClassUserPermissionsRequestDto(List.of(ClassPermission.MANAGE_MEMBER)))));
		TestActor.as(5, () -> run(() -> joins.reject(52L, 5L, 52L)));
		TestActor.as(1, () -> run(() -> members.updateClassUserPermissions(52L, 5L,
				new UpdateClassUserPermissionsRequestDto(List.of()))));
		TestActor.as(5, () -> {
			assertThatThrownBy(() -> run(() -> joins.reject(52L, 5L, 53L))).isInstanceOf(AccessDeniedException.class);
			assertThatThrownBy(() -> run(() -> joins.approve(52L, 5L, 53L))).isInstanceOf(AccessDeniedException.class);
		});
		assertThat(count("classuser_requests WHERE id=52 AND status='REJECTED' AND actor_user_id=5")).isOne();
		assertThat(count("classuser_requests WHERE id=53 AND status='PENDING' AND actor_user_id IS NULL")).isOne();
		assertThat(count("class_users WHERE class_id=52 AND user_id=4")).isZero();
	}

	@Test
	void managerWaitingForClassLockUsesCommittedRole() throws Exception {
		var members = new ClassUserService(repositories.getRepository(ClassUserRepository.class),
				repositories.getRepository(ClassRepository.class), repositories.getRepository(ClassUserRequestRepository.class),
				repositories.getRepository(UserRepository.class), new ClassUserMapperImpl());
		jdbc.update("INSERT INTO classes(id,owner_user_id) VALUES (51,1)");
		jdbc.update("INSERT INTO class_users(user_id,class_id,role) VALUES (1,51,'CLASS_ADMIN'),(5,51,'CLASS_ADMIN'),(6,51,'CLASS_MEMBER')");
		var ready = new CountDownLatch(1);
		try (var pool = Executors.newSingleThreadExecutor()) {
			var result = tx.execute(status -> {
				TestActor.as(1, () -> members.updateClassUserRole(51L, 5L, new UpdateClassUserRoleRequestDto(ClassRole.CLASS_MEMBER)));
				var pending = pool.submit(() -> TestActor.as(5, () -> run(() -> {
					assertThat(members.findAccessByClassIdAndUserId(51L, 5L).getRole()).isEqualTo(ClassRole.CLASS_ADMIN);
					ready.countDown();
					members.deleteClassUser(51L, 6L);
				})));
				try {
					assertThat(ready.await(10, TimeUnit.SECONDS)).isTrue();
				} catch (InterruptedException e) {
					Thread.currentThread().interrupt();
					throw new AssertionError(e);
				}
				return pending;
			});
			assertThatThrownBy(() -> result.get(10, TimeUnit.SECONDS)).hasCauseInstanceOf(AccessDeniedException.class);
		}
		assertThat(count("class_users WHERE class_id=51 AND role='CLASS_MEMBER'")).isEqualTo(2);
	}

	@Test
	void mutualFollowsAreSerializedByPair() throws Exception {
		var users = mock(UserService.class);
		when(users.findByIdOrThrow(anyLong())).thenAnswer(i -> User.create(i.getArgument(0)));
		var service = new FollowingService(repositories.getRepository(FollowingRepository.class),
				repositories.getRepository(FollowerRepository.class), repositories.getRepository(FriendRepository.class),
				users, null, null);
		assertThat(concurrent(() -> service.follow(1L, 2L), () -> service.follow(2L, 1L))).isEqualTo(2);
		assertThat(count("friends")).isOne();
		run(() -> service.unfollow(2L, 1L));
		assertThat(count("friends")).isZero();
		assertThat(count("followings")).isOne();
	}

	@Test
	void isolatesChatByUserAndClass() {
		var chat = new RagChatService(repositories.getRepository(RagChatRepository.class), jdbc, mock(SearchService.class));
		var scope = RagChat.Scope.DOCUMENT;
		run(() -> {
			chat.saveTurn(1L, scope, 0L, 1L, "direct", "a", Set.of(1L));
			chat.saveTurn(1L, scope, 1L, 1L, "class", "b", Set.of(1L));
			chat.saveTurn(2L, scope, null, 1L, "other", "c", Set.of(1L));
		});
		assertThat(chat.getRecentHistory(1L, scope, 0L, 1L, 10)).hasSize(1);
		run(() -> chat.clearHistory(1L, scope, 0L, 1L));
		assertThat(chat.getRecentHistory(1L, scope, null, 1L, 10)).isEmpty();
		assertThat(chat.getRecentHistory(1L, scope, 1L, 1L, 10)).hasSize(1);
		assertThat(chat.getRecentHistory(2L, scope, 0L, 1L, 10)).hasSize(1);
	}

	@Test
	void removesWholeKeywordAndDeletedTopics() {
		var history = repositories.getRepository(SearchHistoryRepository.class);
		jdbc.update("INSERT INTO search_histories(user_id,search_query) VALUES (1,'Toan'),(1,' toan '),(2,'toan')");
		assertThat(history.findRecentByUserId(1L, 5).getFirst().getId()).isEqualTo(2L);
		run(() -> assertThat(history.deleteKeyword(2L, 1L)).isEqualTo(2));
		assertThat(count("search_histories WHERE user_id=2")).isOne();
		jdbc.update("INSERT INTO topics VALUES (2,'Topic','topic')");
		jdbc.update("INSERT INTO interests(user_id,topic_ids) VALUES (1,'[1,2,3]'),(2,'[2]')");
		var topics = new TopicService(repositories.getRepository(TopicRepository.class), repositories.getRepository(InterestRepository.class));
		run(() -> topics.deleteTopic(2L));
		assertThat(count("interests WHERE topic_ids::jsonb IN ('[1,3]'::jsonb, '[]'::jsonb)")).isEqualTo(2);
	}

	@Test
	void exactSearchAndRecommendationsRespectClassVisibility() {
		var search = repositories.getRepository(SearchRepository.class);
		for (String q : List.of("Bai tap", "Toan roi rac", "Muc 1.2")) {
			assertThat(search.exactSearchForUser(1L, q, null, null, null, 10)).hasSize(1);
		}
		var documents = repositories.getRepository(DocumentRepository.class);
		var page = PageRequest.of(0, 20);
		jdbc.update("INSERT INTO document_views(id,document_id) VALUES (1,1),(2,1)");
		jdbc.update("INSERT INTO document_downloads(id,document_id) VALUES (1,1),(2,1),(3,1)");
		jdbc.update("INSERT INTO document_bookmarks(id,document_id,creator_user_id) VALUES (1,1,1)");
		var ranked = documents.recommendInClass(1L, 1L, page);
		assertThat(ranked).hasSize(2);
		assertThat(ranked.getFirst().getViewCount()).isEqualTo(2);
		assertThat(ranked.getFirst().getDownloadCount()).isEqualTo(3);
		assertThat(ranked.getFirst().getIsBookmarked()).isTrue();
		assertThat(documents.recommendInClass(1L, 2L, page)).hasSize(1);
		assertThat(documents.recommendInClass(6L, 2L, page)).isEmpty();
		assertThatThrownBy(() -> jdbc.update("INSERT INTO directory_documents(directory_id,document_id) VALUES(2,1)"))
				.hasStackTraceContaining("uq_directory_documents_document");
	}

	@Test
	void deletionRollsBackOrRetriesWithoutLosingKeys() {
		var storage = mock(S3Service.class);
		var outbox = new DocumentOutbox(mock(ClassSecurity.class), jdbc, storage, mock(FileProducer.class));
		jdbc.update("INSERT INTO documents(id,storage_path) VALUES (90,'key90'), (91,'key91')");
		tx.executeWithoutResult(status -> {
			jdbc.update("DELETE FROM documents WHERE id=90");
			status.setRollbackOnly();
		});
		assertThat(count("document_outbox")).isZero();
		jdbc.update("DELETE FROM documents WHERE id IN (90,91)");
		doThrow(new RuntimeException("temporary")).doNothing().when(storage).deleteDocumentObject("key90");
		run(outbox::processNext);
		run(outbox::processNext);
		assertThat(count("document_outbox WHERE storage_path='key90'")).isOne();
		jdbc.update("UPDATE document_outbox SET next_attempt=now()");
		run(outbox::processNext);
		verify(storage, times(2)).deleteDocumentObject("key90");
		assertThat(count("document_outbox")).isZero();
	}

	private RabbitIngestRequest message(Long classId, Long id, String path, String name) {
		var generation = jdbc.queryForObject("select ingest_generation from documents where id=?", UUID.class, id);
		return new RabbitIngestRequest(classId, id, path, name, generation);
	}

	@Test
	void duplicateMessageCanClaimOnlyOnce() throws Exception {
		jdbc.update("INSERT INTO documents(id,status,storage_path,embedding,file_name) VALUES (42,'UPLOADING','key42','unchanged','x')");
		jdbc.update("INSERT INTO directory_documents(directory_id,document_id) VALUES(1,42)");
		var ingest = new IngestTransactions(jdbc, null, null, null);
		assertThat(ingest.claim(message(2L, 42L, "key42", "x"))).isEmpty();
		assertThat(ingest.claim(message(1L, 42L, "key42", "y"))).isEmpty();
		var message = message(1L, 42L, "key42", "x");
		var claimed = new AtomicInteger();
		Runnable claim = () -> { if (ingest.claim(message).isPresent()) claimed.incrementAndGet(); };
		concurrent(claim, claim);
		assertThat(claimed.get()).isOne();
		var startedAt = jdbc.queryForObject("SELECT ingest_started_at FROM documents WHERE id=42", Timestamp.class);
		run(() -> ingest.fail(42L, startedAt));
		assertThat(ingest.claim(message)).isEmpty();
		assertThat(count("documents WHERE id=42 AND status='ERROR' AND embedding='unchanged'")).isOne();
	}

	@Test
	void concurrentRetriesRepublishOnceAndIgnoreTheExpiredWorker() throws Exception {
		var storage = mock(S3Service.class);
		var producer = mock(FileProducer.class);
		var outbox = new DocumentOutbox(mock(ClassSecurity.class), jdbc, storage, producer);
		var ingest = new IngestTransactions(jdbc, null, null, null);
		jdbc.update("""
				INSERT INTO documents(id,status,storage_path,file_name,created_at)
				VALUES (61,'UPLOADING','key61','x.txt',now() - interval '1 day')
				""");
		jdbc.update("INSERT INTO directory_documents(directory_id,document_id) VALUES(1,61)");
		var message = message(1L, 61L, "key61", "x.txt");
		var expired = ingest.claim(message).orElseThrow();
		run(() -> ingest.fail(61L, expired));
		when(storage.documentExists("key61")).thenReturn(true);
		Runnable retry = () -> outbox.retry(61L);
		assertThat(concurrent(retry, retry)).isOne();
		assertThat(count("document_outbox WHERE document_id=61 AND operation='PUBLISH'")).isOne();
		new DocumentJobScheduler(outbox, jdbc, Runnable::run).expireAbandonedUploads();
		run(outbox::processNext);
		assertThat(ingest.claim(message)).isEmpty();
		var retryMessage = message(1L, 61L, "key61", "x.txt");
		verify(producer).send(retryMessage);
		var current = ingest.claim(retryMessage).orElseThrow();
		ingest.fail(61L, expired);
		ingest.complete(61L, expired, List.of(), List.of(), "text/plain", 8L);
		assertThat(count("documents WHERE id=61 AND status='UPLOADING'")).isOne();
		ingest.fail(61L, current);
		assertThat(count("documents WHERE id=61 AND status='ERROR'")).isOne();
		assertThatThrownBy(() -> run(() -> outbox.retry(1L))).isInstanceOf(GlobalException.class);
	}

	@Test
	void failedStorageUploadRetainsBytesUntilManualRetryOrExpiry() throws Exception {
		var storage = mock(S3Service.class);
		var producer = mock(FileProducer.class);
		var outbox = new DocumentOutbox(mock(ClassSecurity.class), jdbc, storage, producer);
		for (long id : List.of(62L, 63L)) {
			String path = "key" + id;
			jdbc.update("INSERT INTO documents(id,status,storage_path,file_name) VALUES (?,'UPLOADING',?,'x.txt')", id, path);
			jdbc.update("INSERT INTO directory_documents(directory_id,document_id) VALUES(1,?)", id);
			var job = jdbc.queryForObject("""
					INSERT INTO document_outbox(document_id,storage_path,operation,class_id,file_name,mime_type,file_size,attempts)
					VALUES (?,?,'UPLOAD',1,'x.txt','text/plain',1,2) RETURNING id
					""", Long.class, id, path);
			jdbc.update("INSERT INTO document_upload_parts VALUES (?,0,?)", job, new byte[] {42});
			doThrow(new IOException("S3")).doAnswer(invocation -> {
				InputStream input = invocation.getArgument(2);
				assertThat(input.readAllBytes()).containsExactly(42);
				return null;
			}).when(storage).createFile(anyString(), eq(path), any(), any());
			run(outbox::processNext);
			assertThat(count("document_upload_parts WHERE job_id=" + job)).isOne();
			assertThat(count("documents WHERE status='ERROR' AND id=" + id)).isOne();
			assertThat(outbox.processNext()).isFalse();
			if (id == 62L) {
				run(() -> outbox.retry(id));
				run(outbox::processNext);
				run(outbox::processNext);
				verify(producer).send(message(1L, id, path, "x.txt"));
			} else {
				jdbc.update("UPDATE document_outbox SET next_attempt=now() WHERE id=?", job);
				run(outbox::processNext);
				assertThatThrownBy(() -> run(() -> outbox.retry(id))).isInstanceOf(GlobalException.class);
				assertThat(count("documents WHERE id=63 AND status='ERROR'")).isOne();
			}
			assertThat(count("document_upload_parts WHERE job_id=" + job)).isZero();
		}
	}

	@Test
	void stagedBytesSurviveS3RetryAndPublisherFailureIsTerminal() throws Exception {
		var storage = mock(S3Service.class);
		var producer = mock(FileProducer.class);
		var docs = mock(DocumentService.class);
		var outbox = new DocumentOutbox(mock(ClassSecurity.class), jdbc, storage, producer);
		var staging = new UploadStagingService(docs, jdbc);
		jdbc.update("INSERT INTO documents(id,status,storage_path) VALUES (51,'UPLOADING','key51')");
		when(docs.create(eq(1L), eq(1L), eq(1L), any())).thenReturn(Document.builder()
				.id(51L).fileName("a.txt").storagePath("key51").build());
		byte[] bytes = new byte[1024 * 1024 + 42];
		Arrays.fill(bytes, (byte) 'a');
		var request = new IngestRequest(1L, 1L, 1L, new MockMultipartFile("files", "a.txt", "text/plain", bytes));
		run(() -> {
			try {
				assertThat(staging.stage(request)).isEqualTo(51L);
			} catch (Exception e) {
				throw new AssertionError(e);
			}
		});
		verifyNoInteractions(storage, producer);
		doThrow(new IOException("temporary")).doAnswer(invocation -> {
			InputStream input = invocation.getArgument(2);
			assertThat(input.readAllBytes()).isEqualTo(bytes);
			return null;
		}).when(storage).createFile(anyString(), eq("key51"), any(), any());
		run(outbox::processNext);
		assertThat(count("document_upload_parts")).isEqualTo(2);
		jdbc.update("UPDATE document_outbox SET next_attempt=now()");
		run(outbox::processNext);
		assertThat(count("document_upload_parts")).isZero();
		assertThat(count("document_outbox WHERE operation='PUBLISH'")).isOne();
		doThrow(new IOException("publish failed")).when(producer).send(any());
		for (int i = 0; i < 3; i++) {
			jdbc.update("UPDATE document_outbox SET next_attempt=now()");
			run(outbox::processNext);
		}
		verify(producer, times(3)).send(message(1L, 51L, "key51", "a.txt"));
		assertThat(count("document_outbox")).isZero();
		assertThat(count("documents WHERE id=51 AND status='ERROR'")).isOne();
	}

	@Test
	void tagFailureRollsBackChunksAndCompletionIsIdempotent() throws Exception {
		var docs = mock(DocumentService.class);
		var chunks = mock(DocumentChunkService.class);
		var tags = mock(TagService.class);
		var ingest = new IngestTransactions(jdbc, docs, chunks, tags);
		jdbc.update("INSERT INTO documents(id,status,storage_path,file_name) VALUES (52,'UPLOADING','key52','x')");
		jdbc.update("INSERT INTO directory_documents(directory_id,document_id) VALUES(1,52)");
		var message = message(1L, 52L, "key52", "x");
		var startedAt = ingest.claim(message).orElseThrow();
		doAnswer(i -> jdbc.update("INSERT INTO document_chunks(document_id,index) VALUES (52,0),(52,1)"))
				.when(chunks).insertBatch(any());
		doThrow(new IOException("tag failure")).doNothing().when(tags).autoTag(any(), any());
		doAnswer(i -> jdbc.update("UPDATE documents SET status='UPLOADED' WHERE id=52"))
				.when(docs).updateInternal(eq(52L), any());
		Runnable finish = () -> {
			try {
				ingest.complete(52L, startedAt, List.of(), List.of("one", "two"), "text/plain", 8L);
			} catch (Exception e) {
				throw new IllegalStateException(e);
			}
		};
		assertThatThrownBy(() -> run(finish)).hasRootCauseMessage("tag failure");
		assertThat(count("document_chunks WHERE document_id=52")).isZero();
		run(finish);
		run(finish);
		assertThat(ingest.claim(message)).isEmpty();
		run(() -> ingest.fail(52L, startedAt));
		assertThat(count("documents WHERE id=52 AND status='UPLOADED'")).isOne();
		assertThat(count("document_chunks WHERE document_id=52")).isEqualTo(2);
	}

	@Test
	void repeatedInteractionsUseOneMembershipQuery() {
		var action = mock(DocumentActionProjection.class);
		when(action.getDocumentId()).thenReturn(1L);
		var views = mock(DocumentViewService.class);
		var downloads = mock(DocumentDownloadService.class);
		var bookmarks = mock(DocumentBookmarkService.class);
		when(views.getRawListByUser(1L)).thenReturn(Collections.nCopies(1000, action));
		when(downloads.getRawListByUser(1L)).thenReturn(List.of(action));
		var memberships = new DocumentClusterMembershipService(repositories.getRepository(DocumentClusterMembershipRepository.class));
		var service = new UserVectorService(views, downloads, bookmarks, memberships, null);
		var stats = factory.getObject().unwrap(SessionFactory.class).getStatistics();
		long before = stats.getPrepareStatementCount();
		var history = service.getClusterInteractionList(1L, 1L);
		assertThat(stats.getPrepareStatementCount() - before).isOne();
		assertThat(history).hasSize(1001);
		assertThat(history.getFirst().membership().getFirst().membership()).isEqualTo(0.75);
		assertThat(history.getLast().behaviorWeight()).isEqualTo(2);
	}

	@Test
	void actionsFollowMembershipAndDocumentVisibility() {
		var views = repositories.getRepository(DocumentViewRepository.class);
		var downloads = repositories.getRepository(DocumentDownloadRepository.class);
		var bookmarks = repositories.getRepository(DocumentBookmarkRepository.class);
		tx.executeWithoutResult(status -> {
			status.setRollbackOnly();
			jdbc.update("INSERT INTO class_users(user_id,class_id,role) VALUES (6,2,'CLASS_MEMBER')");
			for (String table : List.of("document_views", "document_downloads", "document_bookmarks")) {
				jdbc.update("INSERT INTO " + table + "(id, document_id, creator_user_id) VALUES (61,3,6),(62,2,6),(63,2,5)");
			}
			assertThat(views.findAllByCreator_IdOrderByCreatedAtDesc(6L))
					.extracting(DocumentActionProjection::getDocumentId).containsExactlyInAnyOrder(2L, 3L);
			jdbc.update("DELETE FROM class_users WHERE user_id=6 AND class_id=2");
			for (var actions : List.of(views.findAllByCreator_IdOrderByCreatedAtDesc(6L),
					downloads.findAllByCreator_IdOrderByCreatedAtDesc(6L),
					bookmarks.findAllByCreator_IdOrderByCreatedAtDesc(6L))) {
				assertThat(actions).extracting(DocumentActionProjection::getDocumentId).containsExactly(2L);
			}
			assertThat(bookmarks.findAllWithEmbeddingByCreator_IdOrderByCreatedAtDesc(6L)).hasSize(1);
		});
	}
}
