package com.mezon.classmanagement.backend.config;

import com.mezon.classmanagement.backend.domain.auth.projection.UserProfileProjection;
import com.mezon.classmanagement.backend.TestActor;
import com.mezon.classmanagement.backend.common.exception.entity.GlobalException;
import com.mezon.classmanagement.backend.common.security.RateLimits;
import com.mezon.classmanagement.backend.domain.auth.dto.signup.SignUpRequestDto;
import com.mezon.classmanagement.backend.domain.auth.service.UserProfileFacadeService;
import com.mezon.classmanagement.backend.domain.auth.service.UserService;
import com.mezon.classmanagement.backend.domain.bank.dto.request.GetBankQrCodeRequestDto;
import com.mezon.classmanagement.backend.domain.bank.util.BankQrCodeUrlGenerator;
import com.mezon.classmanagement.backend.domain.clazz.entity.Class;
import com.mezon.classmanagement.backend.domain.clazz.suggestion.dto.ClassSuggestionResponseDto;
import com.mezon.classmanagement.backend.domain.clazz.suggestion.service.ClassSuggestionService;
import com.mezon.classmanagement.backend.domain.clazz.suggestion.service.SuggestionAccess;
import com.mezon.classmanagement.backend.domain.document.projection.DocumentStorageProjection;
import com.mezon.classmanagement.backend.domain.document.service.DocumentService;
import com.mezon.classmanagement.backend.domain.history.search_history.service.SearchHistoryService;
import com.mezon.classmanagement.backend.domain.rag.entity.RagChat;
import com.mezon.classmanagement.backend.domain.rag.projection.RagChatDetailProjection;
import com.mezon.classmanagement.backend.domain.rag.service.*;
import com.mezon.classmanagement.backend.domain.search.repository.SearchRepository;
import com.mezon.classmanagement.backend.domain.search.service.SearchService;
import com.mezon.classmanagement.backend.infrastructure.embedding.service.EmbeddingService;
import com.mezon.classmanagement.backend.infrastructure.ingest.service.ClamScanner;
import com.mezon.classmanagement.backend.infrastructure.ingest.service.FileInspection;
import com.mezon.classmanagement.backend.infrastructure.s3.service.S3Service;
import com.mezon.classmanagement.backend.domain.auth.dto.user.UserResponseDto;
import com.mezon.classmanagement.backend.domain.auth.mapper.UserMapper;
import com.mezon.classmanagement.backend.domain.auth.repository.UserRepository;
import com.mezon.classmanagement.backend.domain.classuser.repository.ClassUserRepository;
import com.mezon.classmanagement.backend.domain.document.repository.DocumentRepository;
import com.mezon.classmanagement.backend.domain.friend.follower.repository.FollowerRepository;
import com.mezon.classmanagement.backend.domain.friend.following.repository.FollowingRepository;
import com.mezon.classmanagement.backend.domain.friend.repository.FriendRepository;
import com.mezon.classmanagement.backend.domain.friend.service.FriendRelationHelper;
import com.mezon.classmanagement.backend.domain.interest.repository.InterestRepository;
import com.mezon.classmanagement.backend.domain.interest.topic.repository.TopicRepository;
import jakarta.validation.Validation;
import java.io.ByteArrayInputStream;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import org.junit.jupiter.api.Test;
import org.springframework.mock.env.MockEnvironment;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.jdbc.core.JdbcTemplate;
import tools.jackson.databind.ObjectMapper;
import static org.assertj.core.api.Assertions.*;
import static org.mockito.Mockito.*;

class SecurityControlsTest {
    @Test
    void productionRequiresStrongKeysAndTrustedEndpoints() {
        var env = new MockEnvironment()
                .withProperty("app.allowed-origins", "https://class.test")
                .withProperty("spring.datasource.url", "jdbc:postgresql://db.test/classes?sslmode=verify-full");
        for (String property : List.of("s3.endpoint", "google.auth-url", "google.token-url", "google.user-info-url",
                "mezon.auth-url", "mezon.token-url", "mezon.user-info-url", "google.redirect-uri", "mezon.redirect-uri",
                "gemini.embedding-url", "gemini.batch-embedding-url", "dlpl.api-url")) {
            env.setProperty(property, "https://provider.test");
        }
        env.setProperty("jwt.signer-key", " ".repeat(64));
        assertThatThrownBy(() -> new ProductionSettings(env)).isInstanceOf(IllegalStateException.class);
        env.setProperty("jwt.signer-key", java.util.UUID.randomUUID().toString());
        assertThatThrownBy(() -> new ProductionSettings(env)).isInstanceOf(IllegalStateException.class);
        env.setProperty("jwt.signer-key", java.util.UUID.randomUUID().toString() + java.util.UUID.randomUUID());
        assertThatCode(() -> new ProductionSettings(env)).doesNotThrowAnyException();
        env.setProperty("app.allowed-origins", "https://localhost");
        assertThatThrownBy(() -> new ProductionSettings(env)).isInstanceOf(IllegalStateException.class);
        env.setProperty("app.allowed-origins", "https://class.test");
        env.setProperty("s3.endpoint", "http://storage.test");
        assertThatThrownBy(() -> new ProductionSettings(env)).isInstanceOf(IllegalStateException.class);
    }

    @Test
    void registrationChecksCharactersBytesAndAvatarScheme() {
        try (var factory = Validation.buildDefaultValidatorFactory()) {
            var validator = factory.getValidator();
            var signUp = SignUpRequestDto.builder().username("student").email("user@example.invalid")
                    .displayName("Student").password("a".repeat(15)).build();
            assertThat(validator.validate(signUp)).isEmpty();
            for (String invalid : List.of("a".repeat(14), "a".repeat(65), "ệ".repeat(25))) {
                signUp.setPassword(invalid);
                assertThat(validator.validate(signUp)).isNotEmpty();
            }
            signUp.setPassword("ệ".repeat(24));
            assertThat(validator.validate(signUp)).isEmpty();
            signUp.setAvatarUrl("data:text/plain,test");
            assertThat(validator.validate(signUp)).isNotEmpty();
        }
    }

    @Test
    void qrRejectsInvalidCodesAmountsAndControlCharacters() {
        try (var factory = Validation.buildDefaultValidatorFactory()) {
            var validator = factory.getValidator();
            var qr = GetBankQrCodeRequestDto.builder().bankCode("ABC").bankAccountNumber("1234567")
                    .transferAmount(100L).transferNote("Monthly fees").build();
            assertThat(validator.validate(qr)).isEmpty();
            qr.setBankCode("AB/C");
            qr.setTransferNote("Fees\nExtra line");
            qr.setTransferAmount(-1L);
            qr.setBankAccountNumber("123x");
            assertThat(validator.validate(qr)).hasSize(4);
        }
    }

    @Test
    void qrKeepsQueryDataInsideOneEncodedValue() {
        var uri = java.net.URI.create(BankQrCodeUrlGenerator.generate(
                BankQrCodeUrlGenerator.ImageType.BASIC_INFO, "ABC", "1234567", "A + B", 20L, "A&B=value#part"));
        assertThat(uri.getScheme()).isEqualTo("https");
        assertThat(uri.getHost()).isEqualTo("img.vietqr.io");
        assertThat(uri.getFragment()).isNull();
        assertThat(uri.getRawQuery().split("&")).containsExactlyInAnyOrder(
                "accountName=A%20%2B%20B", "amount=20", "addInfo=A%26B%3Dvalue%23part");
    }

    @Test
    void privateSuggestionsOnlyExposeThreeProperties() {
        var ranked = mock(ClassSuggestionService.class);
        var item = ClassSuggestionResponseDto.builder().id(91L).name("Study").description("Notes")
                .ownerUserId(5L).privacy(Class.Privacy.PRIVATE).code("hidden").memberCount(4L).score(0.97).build();
        when(ranked.getSuggestions(4L, 1)).thenReturn(List.of(item));
        var access = new SuggestionAccess(ranked, null, mock(JdbcTemplate.class), null);
        TestActor.as(4L, () -> {
            var result = access.visible(4L, 1).getFirst();
            var json = new ObjectMapper().valueToTree(result);
            assertThat(json.propertyNames()).containsExactlyInAnyOrder("name", "description", "request_token");
            assertThat(json.get("request_token").asString()).hasSize(43);
        });
    }

    @Test
    void profileDoesNotQueryOtherPeoplesInterestsOrUnfilteredCounts() {
        var mapper = mock(UserMapper.class);
        var interests = mock(InterestRepository.class);
        var docs = mock(DocumentRepository.class);
        var classes = mock(ClassUserRepository.class);
        var service = new UserProfileFacadeService(mock(UserService.class), mock(UserRepository.class), mapper,
                mock(FriendRelationHelper.class), mock(FriendRepository.class), mock(FollowerRepository.class),
                mock(FollowingRepository.class), docs, classes, interests, mock(TopicRepository.class));
        when(mapper.toUserResponseDto((UserProfileProjection) null))
                .thenReturn(UserResponseDto.builder().email("user@example.invalid").phone("12345").build());
        var profile = service.getUserProfile(1L, 2L);
        assertThat(profile.getTopics()).isNull();
        assertThat(profile.getUser().getEmail()).isNull();
        assertThat(profile.getUser().getPhone()).isNull();
        verifyNoInteractions(interests);
        verify(classes).countVisible(2L, 1L);
        verify(docs).findVisibleDocumentsByCreator(2L, 1L);
        assertThat(service.getUserProfile(2L, 2L).getTopics()).isEmpty();
        verify(interests).findProjectedByUserId(2L);
    }

    @Test
    void deniedOrUnverifiedObjectsNeverReachStorage() {
        var repo = mock(DocumentRepository.class);
        var storage = mock(S3Service.class);
        var service = new DocumentService(null, null, repo, null, storage, null, null);
        var projection = mock(DocumentStorageProjection.class);
        when(projection.getId()).thenReturn(7L);
        when(repo.findStorageById(7L)).thenReturn(Optional.of(projection));
        assertThatThrownBy(() -> service.openStream(5L, projection)).isInstanceOf(GlobalException.class);
        assertThatThrownBy(() -> service.getPreviewUrl(5L, 7L)).isInstanceOf(GlobalException.class);
        when(repo.isPublicOrInAnyClassJoinedByUser(7L, 5L)).thenReturn(true);
        when(repo.findStorageById(7L)).thenReturn(Optional.empty());
        assertThatThrownBy(() -> service.openStream(5L, projection)).isInstanceOf(GlobalException.class);
        assertThatThrownBy(() -> service.getPreviewUrl(5L, 7L)).isInstanceOf(GlobalException.class);
        verifyNoInteractions(storage);
    }

    @Test
    void fileLimitsApplyBeforeScanningAndScannerRejectionsStopParsing() {
        var scanner = mock(ClamScanner.class);
        var inspection = new FileInspection(scanner, null, null, null);
        assertThatThrownBy(() -> inspection.inspect(new ByteArrayInputStream(new byte[11]), "file.pdf", 10))
                .isInstanceOf(FileInspection.Rejected.class);
        verifyNoInteractions(scanner);
        assertThatThrownBy(() -> inspection.inspect(new ByteArrayInputStream(new byte[10]), "file.pdf", 10))
                .isInstanceOf(FileInspection.Rejected.class);
    }

    @Test
    void disabledClassUsesKeywordSearchAndBlocksHydeAndRag() {
        var repo = mock(SearchRepository.class);
        var embed = mock(EmbeddingService.class);
        var search = new SearchService(embed, null, mock(SearchHistoryService.class), repo, null);
        var gemini = mock(GeminiRagService.class);
        var hyde = mock(HydeService.class);
        var rag = new RagService(gemini, search, hyde, null);
        assertThat(search.searchForUser(1L, "test", 2L, null, null, "semantic", 5, 0.1)).isEmpty();
        verify(repo).keywordSearchForUser(1L, "%test%", 2L, null, null, 15);
        assertThatThrownBy(() -> rag.askInClass(1L, 2L, "question", true)).isInstanceOf(GlobalException.class);
        verifyNoInteractions(gemini, hyde, embed);
    }

    @Test
    void globalChatExcludesLegacyTurnsAndTurnsWithRevokedSources() throws Exception {
        var chat = mock(RagChatService.class);
        var legacy = mock(RagChatDetailProjection.class);
        var revoked = mock(RagChatDetailProjection.class);
        when(legacy.getId()).thenReturn(1L);
        when(revoked.getId()).thenReturn(2L);
        when(chat.getRecentHistory(1L, RagChat.Scope.GLOBAL, null, null, 6)).thenReturn(List.of(legacy, revoked));
        when(chat.sources(1L, 2L)).thenReturn(List.of(8L));
        doThrow(new GlobalException(GlobalException.Type.PERMISSION_DENIED)).when(chat).requireSources(1L, Set.of(8L));
        var gemini = mock(GeminiRagService.class);
        var rag = new RagService(gemini, mock(SearchService.class), null, chat);
        assertThat(rag.askGlobal(1L, "question", false).getSources()).isEmpty();
        verifyNoInteractions(gemini);
    }

    @Test
    void missingRedisResultFailsClosed() {
        var limits = new RateLimits(mock(StringRedisTemplate.class));
        assertThatThrownBy(() -> limits.take("rag", "1", 10, 60)).isInstanceOfSatisfying(GlobalException.class,
                failure -> assertThat(failure.getCode()).isEqualTo(503));
    }
}
