package com.mezon.classmanagement.backend.config;

import com.mezon.classmanagement.backend.common.constant.JwtConstant;
import com.mezon.classmanagement.backend.common.exception.entity.GlobalException;
import com.mezon.classmanagement.backend.domain.clazz.projection.ClassIdAndPrivacyProjection;
import com.mezon.classmanagement.backend.domain.clazz.entity.Class.Privacy;
import org.springframework.security.oauth2.jwt.JwtException;
import com.mezon.classmanagement.backend.common.security.ClassSecurity;
import com.mezon.classmanagement.backend.common.security.validator.AccessTokenValidator;
import com.mezon.classmanagement.backend.common.security.validator.RefreshTokenValidator;
import com.mezon.classmanagement.backend.domain.auth.controller.AuthController;
import com.mezon.classmanagement.backend.domain.auth.repository.RefreshTokenRepository;
import com.mezon.classmanagement.backend.domain.auth.service.*;
import com.mezon.classmanagement.backend.domain.classuser.projection.ClassUserAccessProjection;
import com.mezon.classmanagement.backend.domain.classuser.service.ClassUserService;
import com.mezon.classmanagement.backend.domain.clazz.service.ClassService;
import com.mezon.classmanagement.backend.domain.directory.repository.DirectoryRepository;
import com.mezon.classmanagement.backend.domain.document.repository.DocumentRepository;
import com.mezon.classmanagement.backend.domain.rag.service.*;
import com.mezon.classmanagement.backend.domain.search.service.SearchService;
import org.junit.jupiter.api.Test;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.jwt.Jwt;

import com.mezon.classmanagement.backend.common.security.authority.ClassPermission;
import com.mezon.classmanagement.backend.common.security.authority.ClassRole;
import com.mezon.classmanagement.backend.domain.rag.entity.RagChat;
import java.time.Instant;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class DomainSecurityRegressionTest {
	private final AuthService auth = mock(AuthService.class);
	private final JwtService tokens = mock(JwtService.class);
	private final ClassUserService members = mock(ClassUserService.class);
	private final ClassService classes = mock(ClassService.class);
	private final DocumentRepository documents = mock(DocumentRepository.class);
	private final ClassSecurity security = new ClassSecurity(auth, tokens, classes,
			mock(UserService.class), members, mock(DirectoryRepository.class), documents);

	private void signIn() {
		var principal = mock(Authentication.class);
		when(auth.getAuthentication()).thenReturn(principal);
		when(tokens.extractUserIdFromAuthentication(principal)).thenReturn(7L);
	}

	@Test
	void delegatedManagerCanAddMembersButCannotGrantOrRemoveAdmin() {
		signIn();
		var delegated = mock(ClassUserAccessProjection.class);
		when(delegated.getRole()).thenReturn(ClassRole.CLASS_MEMBER);
		when(delegated.getPermissions()).thenReturn(List.of(ClassPermission.MANAGE_MEMBER));
		when(members.findAccessByClassIdAndUserId(3L, 7L)).thenReturn(delegated);
		var target = mock(ClassUserAccessProjection.class);
		when(members.findAccessByClassIdAndUserId(3L, 8L)).thenReturn(target);
		when(members.isMember(target)).thenReturn(true, false);
		assertTrue(security.canAddMember(3L, 8L, ClassRole.CLASS_MEMBER));
		assertTrue(security.canRemoveMember(3L, 8L));
		assertThrows(AccessDeniedException.class, () -> security.canAddMember(3L, 8L, ClassRole.CLASS_ADMIN));
		assertThrows(AccessDeniedException.class, () -> security.canRemoveMember(3L, 8L));
		assertThrows(AccessDeniedException.class, () -> security.manageMember(4L));
	}

	@Test
	void directSelfJoinRequiresAPublicClass() {
		signIn();
		var classroom = mock(ClassIdAndPrivacyProjection.class);
		when(classes.findPrivacyByIdOrThrow(3L)).thenReturn(classroom);
		when(classroom.getPrivacy()).thenReturn(Privacy.PUBLIC, Privacy.PRIVATE);
		assertTrue(security.canAddMember(3L, 7L, ClassRole.CLASS_MEMBER));
		assertFalse(security.canAddMember(3L, 7L, ClassRole.CLASS_MEMBER));
	}

	@Test
	void chatAndSearchRespectSelectedScope() {
		signIn();
		assertTrue(security.canUseChat(RagChat.Scope.GLOBAL, null, null));
		assertFalse(security.canUseChat(RagChat.Scope.GLOBAL, 3L, null));
		assertFalse(security.canUseChat(RagChat.Scope.CLASS, 3L, 4L));
		assertFalse(security.canUseChat(RagChat.Scope.DOCUMENT, 3L, null));
		when(documents.isPublicOrInAnyClassJoinedByUser(42L, 7L)).thenReturn(true);
		assertTrue(security.canUseChat(RagChat.Scope.DOCUMENT, 0L, 42L));
		assertTrue(security.canSearch(null, null, 42L));
		assertThrows(AccessDeniedException.class, () -> security.canSearch(null, null, 43L));
	}

	@Test
	void onlyMembersCanLeave() {
		signIn();
		var member = mock(ClassUserAccessProjection.class);
		when(members.findAccessByClassIdAndUserIdOrThrow(3L, 7L)).thenReturn(member);
		when(members.isMember(member)).thenReturn(false, true);
		assertFalse(security.exceptAdmin(3L));
		assertTrue(security.exceptAdmin(3L));
	}

	@Test
	void documentViewerAlwaysChecksReadAccessEvenWithoutClassContext() {
		signIn();
		assertThrows(AccessDeniedException.class, () -> security.canViewDocumentInClass(0L, 42L));
		when(documents.isPublicOrInAnyClassJoinedByUser(42L, 7L)).thenReturn(true);
		assertTrue(security.canViewDocumentInClass(0L, 42L));
		assertFalse(security.canViewDocumentInClass(-1L, 42L));
	}

	@Test
	void documentsMustBelongToTheSelectedClass() {
		signIn();
		var classroom = mock(ClassIdAndPrivacyProjection.class);
		when(classes.findPrivacyByIdOrThrow(3L)).thenReturn(classroom);
		when(classroom.getPrivacy()).thenReturn(Privacy.PRIVATE);
		when(members.existsByClassIdAndUserId(3L, 7L)).thenReturn(true);
		when(documents.isPublicOrInAnyClassJoinedByUser(42L, 7L)).thenReturn(true);
		assertFalse(security.canViewDocumentInClass(3L, 42L));
		when(documents.belongsToClass(42L, 3L)).thenReturn(true);
		assertTrue(security.canViewDocumentInClass(3L, 42L));
		when(members.existsByClassIdAndUserId(3L, 7L)).thenReturn(false);
		assertThrows(AccessDeniedException.class, () -> security.canViewDocumentInClass(3L, 42L));
	}

	@Test
	void ragUsesAuthenticatedScopeAndAvoidsEmptyModelRequests() throws Exception {
		var search = mock(SearchService.class);
		var model = mock(GeminiRagService.class);
		var rag = new RagService(model, search, mock(HydeService.class), mock(RagChatService.class));
		rag.askGlobal(7L, "question", false);
		rag.askInClass(7L, 3L, "question", false);
		rag.askInDocument(7L, 0L, 42L, "question", false);
		rag.askInDocument(7L, 3L, 42L, "question", false);
		verify(search).searchVisibleChunks(7L, null, null, "question", 4);
		verify(search).searchVisibleChunks(7L, 3L, null, "question", 4);
		verify(search).searchVisibleChunks(7L, null, 42L, "question", 4);
		verify(search).searchVisibleChunks(7L, 3L, 42L, "question", 4);
		verifyNoMoreInteractions(search);
		verifyNoInteractions(model);
	}

	@Test
	void revokedTokensAndWrongTypesAreRejected() {
		var invalidated = mock(InvalidatedAccessTokenService.class);
		var validator = new AccessTokenValidator(invalidated);
		var jwt = Jwt.withTokenValue("sample").header("alg", "HS512").subject("7").claim("jti", "id")
				.expiresAt(Instant.now().plusSeconds(60)).claim("type", "access").build();
		assertFalse(validator.validate(jwt).hasErrors());
		when(invalidated.isInvalidated("id")).thenReturn(true);
		assertTrue(validator.validate(jwt).hasErrors());
		assertTrue(new RefreshTokenValidator().validate(jwt).hasErrors());
	}

	@Test
	void realDecodersSeparateAccessAndRefreshAndHonorRevocation() {
		var constants = new JwtConstant();
		constants.SIGNER_KEY = java.util.UUID.randomUUID().toString().repeat(2);
		var revoked = mock(InvalidatedAccessTokenService.class);
		var config = new JwtConfig(new AccessTokenValidator(revoked), new RefreshTokenValidator(), constants);
		var accessDecoder = config.accessTokenDecoder();
		var refreshDecoder = config.refreshTokenDecoder();
		var service = new JwtService(accessDecoder, refreshDecoder, constants);
		var access = service.generateAccessToken(7L, "user");
		var refresh = service.generateRefreshToken(7L, "user");
		var decoded = accessDecoder.decode(access);
		assertEquals("7", decoded.getSubject());
		assertEquals("7", refreshDecoder.decode(refresh).getSubject());
		assertThrows(JwtException.class, () -> refreshDecoder.decode(access));
		assertThrows(JwtException.class, () -> accessDecoder.decode(refresh));
		when(revoked.isInvalidated(decoded.getId())).thenReturn(true);
		assertThrows(JwtException.class, () -> accessDecoder.decode(access));
	}

	@Test
	void refreshRequiresOneSuccessfulAtomicUpdate() {
		var repository = mock(RefreshTokenRepository.class);
		var service = new RefreshTokenService(repository);
		when(repository.consume(eq("id"), any())).thenReturn(1, 0);
		service.consume("id");
		assertEquals(401, assertThrows(GlobalException.class, () -> service.consume("id")).getCode());
	}

	@Test
	void signOutReturnsNoCredentials() {
		signIn();
		var response = new AuthController(auth).signOut("sample-refresh");
		verify(auth).signOut(any(Authentication.class), eq("sample-refresh"));
		assertNull(response.getData());
	}
}
