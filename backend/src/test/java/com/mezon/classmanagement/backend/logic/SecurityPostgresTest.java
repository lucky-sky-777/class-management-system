package com.mezon.classmanagement.backend.logic;

import com.mezon.classmanagement.backend.BackendApplication;
import com.mezon.classmanagement.backend.common.security.OpaqueToken;
import com.mezon.classmanagement.backend.common.security.RateLimits;
import com.mezon.classmanagement.backend.domain.auth.dto.signin.SignInRequestDto;
import com.mezon.classmanagement.backend.domain.auth.dto.signup.SignUpRequestDto;
import java.util.ArrayList;
import java.util.concurrent.Callable;
import org.springframework.boot.SpringApplication;
import org.springframework.security.oauth2.jwt.JwtException;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import com.mezon.classmanagement.backend.common.constant.ForgotPasswordConstant;
import com.mezon.classmanagement.backend.common.constant.JwtConstant;
import com.mezon.classmanagement.backend.common.exception.entity.GlobalException;
import com.mezon.classmanagement.backend.config.CorsConfig;
import com.mezon.classmanagement.backend.domain.auth.entity.User;
import com.mezon.classmanagement.backend.domain.auth.oauth2.dto.ExchangeOAuthAuthorizationCodeRequest;
import com.mezon.classmanagement.backend.domain.auth.oauth2.service.OAuthAuthorizationService;
import com.mezon.classmanagement.backend.domain.auth.oauth2.repository.OAuthAuthorizationRepository;
import com.mezon.classmanagement.backend.domain.auth.repository.*;
import com.mezon.classmanagement.backend.domain.auth.service.*;
import com.mezon.classmanagement.backend.domain.auth.oauth2.service.OAuthStateService;
import com.mezon.classmanagement.backend.domain.clazz.repository.ClassRepository;
import com.mezon.classmanagement.backend.domain.document.repository.DocumentRepository;
import com.mezon.classmanagement.backend.domain.search.repository.SearchRepository;
import com.mezon.classmanagement.backend.infrastructure.embedding.service.EmbeddingService;
import com.mezon.classmanagement.backend.infrastructure.ingest.service.AiIndexWorker;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.Executors;
import org.flywaydb.core.Flyway;
import org.junit.jupiter.api.*;
import org.junit.jupiter.api.condition.EnabledIfEnvironmentVariable;
import org.springframework.data.jpa.repository.support.JpaRepositoryFactory;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.datasource.DriverManagerDataSource;
import org.springframework.orm.jpa.*;
import org.springframework.orm.jpa.vendor.HibernateJpaVendorAdapter;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.transaction.support.TransactionTemplate;
import static org.assertj.core.api.Assertions.*;
import static org.mockito.Mockito.*;

@TestInstance(TestInstance.Lifecycle.PER_CLASS)
@EnabledIfEnvironmentVariable(named="LOCAL_SECURITY_SERVICES",matches="true")
class SecurityPostgresTest {
    private final String database = "security_" + UUID.randomUUID().toString().replace("-", "");
    private final LocalContainerEntityManagerFactoryBean factory = new LocalContainerEntityManagerFactoryBean();
    private JdbcTemplate admin;
    private JdbcTemplate jdbc;
    private JpaRepositoryFactory repos;
    private TransactionTemplate tx;
    private Long user;
    private AuthSessions sessions;

    private DriverManagerDataSource source(String name) {
        return new DriverManagerDataSource("jdbc:postgresql://127.0.0.1:55439/" + name,
                System.getenv("LOGIC_TEST_USER"), System.getenv("LOGIC_TEST_PASSWORD"));
    }

    @BeforeAll
    void migrate() {
        admin = new JdbcTemplate(source("postgres"));
        admin.execute("create database " + database);
        var ds = source(database);
        jdbc = new JdbcTemplate(ds);
        var flyway = Flyway.configure().dataSource(ds).cleanDisabled(true).load();
        assertThat(flyway.migrate().migrationsExecuted).isEqualTo(8);
        assertThat(flyway.migrate().migrationsExecuted).isZero();
        factory.setDataSource(ds);
        factory.setPackagesToScan("com.mezon.classmanagement.backend");
        factory.setJpaPropertyMap(Map.of("hibernate.hbm2ddl.auto","validate"));
        factory.setJpaVendorAdapter(new HibernateJpaVendorAdapter());
        factory.afterPropertiesSet();
        var emf = factory.getObject();
        repos = new JpaRepositoryFactory(SharedEntityManagerCreator.createSharedEntityManager(emf));
        tx = new TransactionTemplate(new JpaTransactionManager(emf));
        sessions = new AuthSessions(jdbc);
    }

    @BeforeEach
    void account() {
        user = jdbc.queryForObject("""
            insert into users(username,password_hash,embedding) values (?,'old',array_fill(0::real,array[1536])::vector)
            returning id
            """, Long.class, UUID.randomUUID().toString());
    }

    @AfterAll
    void cleanup() {
        factory.destroy();
        if (admin != null) admin.execute("drop database if exists " + database);
    }

    @Test
    void otpCommitsEveryMissAndResetsPasswordAndSessionsAtomically() {
        var policy = new ForgotPasswordConstant();
        policy.MAX_ATTEMPTS=5;
        policy.OTP_LENGTH=6;
        policy.OTP_EXPIRY_MINUTES=10;
        policy.RESEND_COOLDOWN_SECONDS=60;
        var encoder = new BCryptPasswordEncoder(4);
        var otp = new PasswordResetTokenService(repos.getRepository(PasswordResetTokenRepository.class),
                encoder,policy,repos.getRepository(UserRepository.class));
        UUID session = sessions.open(user);
        String code = tx.execute(s -> otp.createOtp(user));
        for (int i=1; i<=5; i++) {
            boolean valid = tx.execute(s -> otp.verifyAndConsume(user,"wrong","new"));
            assertThat(valid).isFalse();
            assertThat(jdbc.queryForObject("select attempts from password_reset_token where user_id=?",Integer.class,user)).isEqualTo(i);
        }
        assertThat(jdbc.queryForObject("select used from password_reset_token where user_id=?",Boolean.class,user)).isTrue();
        boolean reused = tx.execute(s -> otp.verifyAndConsume(user,code,"new"));
        assertThat(reused).isFalse();
        String cooldown = tx.execute(s -> otp.createOtp(user));
        assertThat(cooldown).isNull();
        jdbc.update("update password_reset_token set created_at=now()-interval '61 seconds' where user_id=?",user);
        String replacement = tx.execute(s -> otp.createOtp(user));
        boolean accepted = tx.execute(s -> otp.verifyAndConsume(user,replacement,"new-password-123"));
        assertThat(accepted).isTrue();
        assertThat(encoder.matches("new-password-123",jdbc.queryForObject("select password_hash from users where id=?",String.class,user))).isTrue();
        assertThatThrownBy(() -> sessions.extend(session)).isInstanceOf(GlobalException.class);
    }

    @Test
    void oauthStateIsShortLivedAndBoundToProviderOriginAndBrowser() {
        String origin = "https://class.test";
        var state = new OAuthStateService(jdbc,new CorsConfig(List.of(origin)));
        assertThatThrownBy(() -> state.begin("google","https://other.test")).isInstanceOf(GlobalException.class);
        var login = state.begin("google",origin);
        assertThatThrownBy(() -> state.consume("google",login.state(),"other")).isInstanceOf(GlobalException.class);
        assertThatThrownBy(() -> state.consume("mezon",login.state(),login.browser())).isInstanceOf(GlobalException.class);
        var verified = state.consume("google",login.state(),login.browser());
        assertThat(verified.origin()).isEqualTo(origin);
        assertThat(OpaqueToken.hash(verified.verifier())).isEqualTo(login.challenge());
        assertThatThrownBy(() -> state.consume("google",login.state(),login.browser())).isInstanceOf(GlobalException.class);
        var expired = state.begin("google",origin);
        jdbc.update("update oauth_states set expires_at=now()-interval '1 second'");
        assertThatThrownBy(() -> state.consume("google",expired.state(),expired.browser())).isInstanceOf(GlobalException.class);
    }

    @Test
    void exchangeLocksTheHashAndIssuesOneSession() throws Exception {
        var auth = mock(AuthService.class);
        var service = new OAuthAuthorizationService(repos.getRepository(OAuthAuthorizationRepository.class), auth);
        String origin = "https://class.test";
        String raw = tx.execute(s -> service.create(origin, "google", user));
        assertThat(jdbc.queryForObject("select code from oauth_authorizations where user_id=?", String.class, user))
                .isNotEqualTo(raw);
        var request = new ExchangeOAuthAuthorizationCodeRequest(raw);
        assertThatThrownBy(() -> tx.execute(s -> service.exchange(origin, "mezon", request)))
                .isInstanceOf(GlobalException.class);
        assertThatThrownBy(() -> tx.execute(s -> service.exchange("https://other.test", "google", request)))
                .isInstanceOf(GlobalException.class);
        try (var executor = Executors.newFixedThreadPool(2)) {
            Callable<Boolean> redeem = () -> {
                try {
                    tx.execute(s -> service.exchange(origin, "google", request));
                    return true;
                } catch (GlobalException denied) {
                    return false;
                }
            };
            var first = executor.submit(redeem);
            var second = executor.submit(redeem);
            assertThat(List.of(first.get(), second.get())).containsExactlyInAnyOrder(true, false);
        }
        verify(auth).signInOAuth(user, User.Provider.GOOGLE);
    }

    private Jwt token(UUID id) {
        return Jwt.withTokenValue("local").header("alg","HS512").issuer(JwtConstant.ISSUER)
                .audience(List.of(JwtConstant.AUDIENCE)).subject(user.toString()).issuedAt(Instant.now())
                .expiresAt(Instant.now().plusSeconds(60)).claim("session_id",id.toString())
                .claim("username",jdbc.queryForObject("select username from users where id=?",String.class,user)).build();
    }

    @Test
    void logoutIsPerDeviceAndBanRemainsRevokedOnUnban() {
        Jwt one=token(sessions.open(user)), two=token(sessions.open(user));
        assertThat(sessions.active(one)).isTrue();
        sessions.revoke(one);
        assertThat(sessions.active(one)).isFalse();
        assertThat(sessions.active(two)).isTrue();
        jdbc.update("update users set status='BANNED' where id=?",user);
        assertThat(sessions.active(two)).isFalse();
        jdbc.update("update users set status='NORMAL' where id=?",user);
        assertThat(sessions.active(two)).isFalse();
    }

    @Test
    void concurrentRefreshConsumesExactlyOnce() throws Exception {
        var repo = repos.getRepository(RefreshTokenRepository.class);
        jdbc.update("insert into refresh_tokens(session_id,jti,expiry_date) values(?,'rotation',now()+interval '1 day')",sessions.open(user));
        try (var executor = Executors.newFixedThreadPool(2)) {
            Callable<Integer> use = () -> tx.execute(s -> repo.consume("rotation",Instant.now()));
            var a = executor.submit(use);
            var b = executor.submit(use);
            assertThat(a.get()+b.get()).isOne();
        }
    }

    @Test
    void privateFilesNeedMembershipAndInspectionAndNeverCallAiByDefault() {
        var classes = repos.getRepository(ClassRepository.class);
        var documents = repos.getRepository(DocumentRepository.class);
        var search = repos.getRepository(SearchRepository.class);
        Long group = jdbc.queryForObject("""
            insert into classes(owner_user_id,name,code,embedding) select id,'sample','sample',embedding from users where id=? returning id
            """,Long.class,user);
        Long dir = jdbc.queryForObject("insert into directories(class_id,name,slug) values(?,'dir','dir') returning id",Long.class,group);
        Long doc = jdbc.queryForObject("""
            insert into documents(title,file_name,file_extension,creator_user_id,status) values ('Test','sample.txt','txt',?,'UPLOADING') returning id
            """,Long.class,user);
        jdbc.update("insert into directory_documents(directory_id,document_id) values(?,?)",dir,doc);
        jdbc.update("insert into class_users(class_id,user_id) values(?,?)",group,user);
        assertThat(classes.getJoinedClasses(user).getFirst().getExternalAiEnabled()).isFalse();
        assertThat(documents.findStorageById(doc)).isEmpty();
        var pending = documents.pending(dir, user);
        assertThat(pending).hasSize(1);
        assertThat(pending.getFirst().getFileName()).isEqualTo("sample.txt");
        assertThat(pending.getFirst().getCreatorUserId()).isNull();
        assertThat(documents.pending(dir, -1L)).isEmpty();
        jdbc.update("update documents set status='UPLOADED' where id=?",doc);
        assertThat(documents.isPublicOrInAnyClassJoinedByUser(doc,user)).isFalse();
        jdbc.update("update documents set scan_status='PASSED',moderation_status='PASSED',file_mime='text/plain',file_size=6 where id=?",doc);
        assertThat(documents.isPublicOrInAnyClassJoinedByUser(doc,user)).isTrue();
        assertThat(search.canUseAi(user,group,null,null)).isFalse();
        assertThat(search.findDocumentDetailsByIds(user,List.of(doc))).hasSize(1);
        jdbc.update("insert into ai_jobs(document_id) values(?)",doc);
        var embedding = mock(EmbeddingService.class);
        new AiIndexWorker(jdbc, tx, embedding, mock(RateLimits.class)).runNext();
        verifyNoInteractions(embedding);
        assertThat(jdbc.queryForObject("select count(*) from ai_jobs",Long.class)).isZero();
        jdbc.update("delete from class_users where class_id=?",group);
        assertThat(documents.findVisibleDocumentsByCreator(user,user)).isEmpty();
        assertThat(search.findDocumentDetailsByIds(user,List.of(doc))).isEmpty();
    }
    @Test
    void startsWithRealSecurityBeansAndRevokesSignedToken() {
        var args = new ArrayList<>(List.of(
                "--server.address=127.0.0.1","--server.port=0","--spring.main.banner-mode=off",
                "--spring.datasource.url=jdbc:postgresql://127.0.0.1:55439/" + database,
                "--spring.datasource.password=" + System.getenv("LOGIC_TEST_PASSWORD"),
                "--spring.datasource.username=" + System.getenv("LOGIC_TEST_USER"),
                "--app.workers.enabled=false","--spring.rabbitmq.listener.simple.auto-startup=false",
                "--spring.rabbitmq.host=127.0.0.1","--spring.rabbitmq.port=55672",
                "--spring.rabbitmq.username=guest","--spring.rabbitmq.password=guest",
                "--spring.data.redis.host=127.0.0.1","--spring.data.redis.port=56381",
                "--jwt.signer-key=" + UUID.randomUUID()+UUID.randomUUID(),
                "--s3.endpoint=http://127.0.0.1:59001","--s3.region=us-east-1",
                "--spring.mail.host=127.0.0.1"));
        for (String key : List.of("s3.access-key","s3.secret-key","gemini.api-key","gemini.api-hyde-key",
                "gemini.api-key-list","spring.mail.username","spring.mail.password","mezon.client-id",
                "mezon.client-secret","google.client-id","google.client-secret")) args.add("--"+key+"="+UUID.randomUUID());
        for (String key : List.of("mezon.redirect-uri","mezon.auth-url","mezon.token-url","mezon.user-info-url",
                "google.redirect-uri","google.auth-url","google.token-url","google.user-info-url",
                "gemini.embedding-url","gemini.batch-embedding-url")) args.add("--"+key+"=https://example.invalid");
        try (var ctx = SpringApplication.run(BackendApplication.class,args.toArray(String[]::new))) {
            var auth = ctx.getBean(AuthService.class);
            var jwt = ctx.getBean(JwtService.class);
            String login = UUID.randomUUID().toString();
            String password = UUID.randomUUID().toString();
            auth.signUpInternal(SignUpRequestDto.builder()
                    .username(login).email("test@example.invalid").displayName("User").password(password).build());
            var pair = auth.signInInternal(SignInRequestDto.builder()
                    .username(login).password(password).build());
            var access = jwt.extractJwtFromAccessToken(pair.getAccessToken());
            var next = auth.refresh(pair.getRefreshToken());
            assertThatThrownBy(() -> auth.refresh(pair.getRefreshToken())).isInstanceOf(GlobalException.class);
            auth.signOut(new JwtAuthenticationToken(access));
            assertThatThrownBy(() -> jwt.extractJwtFromAccessToken(next.getAccessToken()))
                    .isInstanceOf(JwtException.class);
        }
    }
}
