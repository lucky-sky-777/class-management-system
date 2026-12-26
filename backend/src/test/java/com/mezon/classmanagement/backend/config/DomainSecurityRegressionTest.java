package com.mezon.classmanagement.backend.config;

import java.util.UUID;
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
	void delegatedMemberManagerCannotRemoveSelfOrPeerWithDelegatedPermission() {
		signIn();
		var delegated = mock(ClassUserAccessProjection.class);
		when(delegated.getRole()).thenReturn(ClassRole.CLASS_MEMBER);
		when(delegated.getPermissions()).thenReturn(List.of(ClassPermission.MANAGE_MEMBER));
		when(members.findAccessByClassIdAndUserId(3L, 7L)).thenReturn(delegated);
		when(members.isMember(delegated)).thenReturn(true);

		var peerDelegated = mock(ClassUserAccessProjection.class);
		when(peerDelegated.getRole()).thenReturn(ClassRole.CLASS_MEMBER);
		when(peerDelegated.getPermissions()).thenReturn(List.of(ClassPermission.MANAGE_DOCUMENT));
		when(members.findAccessByClassIdAndUserId(3L, 8L)).thenReturn(peerDelegated);
		when(members.isMember(peerDelegated)).thenReturn(true);

		var plainMember = mock(ClassUserAccessProjection.class);
		when(plainMember.getRole()).thenReturn(ClassRole.CLASS_MEMBER);
		when(plainMember.getPermissions()).thenReturn(List.of());
		when(members.findAccessByClassIdAndUserId(3L, 9L)).thenReturn(plainMember);
		when(members.isMember(plainMember)).thenReturn(true);

		assertTrue(security.canRemoveMember(3L, 9L));
		assertThrows(AccessDeniedException.class, () -> security.canRemoveMember(3L, 7L));
		assertThrows(AccessDeniedException.class, () -> security.canRemoveMember(3L, 8L));

		// Class admin may still remove a delegated CLASS_MEMBER.
		var admin = mock(ClassUserAccessProjection.class);
		when(admin.getRole()).thenReturn(ClassRole.CLASS_ADMIN);
		when(members.findAccessByClassIdAndUserId(3L, 7L)).thenReturn(admin);
		when(members.isAdmin(admin)).thenReturn(true);
		assertTrue(security.canRemoveMember(3L, 8L));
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
		verify(search, times(2)).requireAi(7L, null, null);
		verify(search, times(2)).requireAi(7L, 3L, null);
		verify(search, times(2)).requireAi(7L, null, 42L);
		verify(search, times(2)).requireAi(7L, 3L, 42L);
		verifyNoMoreInteractions(search);
		verifyNoInteractions(model);
	}

	@Test
	void revokedTokensAndWrongTypesAreRejected() {
		var invalidated = mock(InvalidatedAccessTokenService.class);
		var sessions = mock(AuthSessions.class);
		when(sessions.active(any())).thenReturn(true);
		var validator = new AccessTokenValidator(invalidated, sessions);
		var jwt = Jwt.withTokenValue("sample").header("alg", "HS512").subject("7").claim("jti", "id")
				.expiresAt(Instant.now().plusSeconds(60)).claim("type", "access").build();
		assertFalse(validator.validate(jwt).hasErrors());
		when(invalidated.isInvalidated("id")).thenReturn(true);
		assertTrue(validator.validate(jwt).hasErrors());
		assertTrue(new RefreshTokenValidator(sessions).validate(jwt).hasErrors());
	}

	@Test
	void realDecodersSeparateAccessAndRefreshAndHonorRevocation() {
		var constants = new JwtConstant();
		constants.SIGNER_KEY = UUID.randomUUID().toString().repeat(2);
		var revoked = mock(InvalidatedAccessTokenService.class);
		var sessions = mock(AuthSessions.class);
		when(sessions.active(any())).thenReturn(true);
		var config = new JwtConfig(new AccessTokenValidator(revoked, sessions), new RefreshTokenValidator(sessions), constants);
		var accessDecoder = config.accessTokenDecoder();
		var refreshDecoder = config.refreshTokenDecoder();
		var service = new JwtService(accessDecoder, refreshDecoder, constants);
		var access = service.generateAccessToken(7L, "user", UUID.randomUUID());
		var refresh = service.generateRefreshToken(7L, "user", UUID.randomUUID());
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
		var response = new AuthController(auth).signOut();
		verify(auth).signOut(any(Authentication.class));
		assertNull(response.getData());
	}

	@Test
	void coAdminCannotPerformOwnerOnlyOperations() {
		signIn();
		var coAdmin = mock(ClassUserAccessProjection.class);
		when(coAdmin.getRole()).thenReturn(ClassRole.CLASS_ADMIN);
		var memberTarget = mock(ClassUserAccessProjection.class);
		when(memberTarget.getRole()).thenReturn(ClassRole.CLASS_MEMBER);
		var otherAdminTarget = mock(ClassUserAccessProjection.class);
		when(otherAdminTarget.getRole()).thenReturn(ClassRole.CLASS_ADMIN);

		when(members.findAccessByClassIdAndUserId(3L, 7L)).thenReturn(coAdmin);
		when(members.findAccessByClassIdAndUserId(3L, 8L)).thenReturn(memberTarget);
		when(members.findAccessByClassIdAndUserId(3L, 9L)).thenReturn(otherAdminTarget);
		when(members.isAdmin(coAdmin)).thenReturn(true);
		when(members.isAdmin(memberTarget)).thenReturn(false);
		when(members.isAdmin(otherAdminTarget)).thenReturn(true);
		when(members.isMember(memberTarget)).thenReturn(true);
		when(members.isMember(otherAdminTarget)).thenReturn(false);

		var classroom = mock(ClassIdAndPrivacyProjection.class);
		when(classroom.getPrivacy()).thenReturn(Privacy.PRIVATE);
		when(classes.findPrivacyByIdOrThrow(3L)).thenReturn(classroom);
		when(classes.findOwnerIdById(3L)).thenReturn(99L);

		// Co-admin can edit non-privacy metadata (or resend unchanged privacy) and delegate member permissions.
		assertTrue(security.canUpdateClass(3L, null));
		assertTrue(security.canUpdateClass(3L, Privacy.PRIVATE));
		assertTrue(security.canManageAuthority(3L, 8L, ClassRole.CLASS_MEMBER));
		assertTrue(security.canManageAuthority(3L, 8L, null));
		assertFalse(security.canManageAuthority(3L, 7L, ClassRole.CLASS_ADMIN));
		assertFalse(security.canManageAuthority(3L, 777L, ClassRole.CLASS_MEMBER));
		assertTrue(security.canRemoveMember(3L, 8L));

		// Co-admin cannot delete class, change privacy, grant/add admin, or modify/remove another admin.
		assertThrows(AccessDeniedException.class, () -> security.ownerOnly(3L));
		assertThrows(AccessDeniedException.class, () -> security.canUpdateClass(3L, Privacy.PUBLIC));
		assertThrows(AccessDeniedException.class, () -> security.canManageAuthority(3L, 8L, ClassRole.CLASS_ADMIN));
		assertThrows(AccessDeniedException.class, () -> security.canManageAuthority(3L, 9L, ClassRole.CLASS_MEMBER));
		assertThrows(AccessDeniedException.class, () -> security.canManageAuthority(3L, 9L, null));
		assertThrows(AccessDeniedException.class, () -> security.canAddMember(3L, 8L, ClassRole.CLASS_ADMIN));
		assertThrows(AccessDeniedException.class, () -> security.canRemoveMember(3L, 9L));

		// Owner can perform all owner-only actions.
		when(classes.findOwnerIdById(3L)).thenReturn(7L);
		assertTrue(security.ownerOnly(3L));
		assertTrue(security.canUpdateClass(3L, Privacy.PUBLIC));
		assertTrue(security.canManageAuthority(3L, 8L, ClassRole.CLASS_ADMIN));
		assertTrue(security.canManageAuthority(3L, 9L, ClassRole.CLASS_MEMBER));
		assertTrue(security.canAddMember(3L, 8L, ClassRole.CLASS_ADMIN));
		assertTrue(security.canRemoveMember(3L, 9L));
	}
}
