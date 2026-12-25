package com.mezon.classmanagement.backend.config;

import com.mezon.classmanagement.backend.domain.auth.entity.User;
import com.mezon.classmanagement.backend.domain.classuser.dto.UpdateClassUserRoleAndPermissionRequestDto;
import com.mezon.classmanagement.backend.domain.classuser.entity.ClassUser;
import com.mezon.classmanagement.backend.domain.classuser.mapper.ClassUserMapperImpl;
import com.mezon.classmanagement.backend.domain.classuser.projection.ClassUserAccessProjection;
import com.mezon.classmanagement.backend.domain.classuser.repository.ClassUserRepository;
import com.mezon.classmanagement.backend.domain.classuser.service.ClassUserService;
import com.mezon.classmanagement.backend.domain.clazz.entity.Class;
import com.mezon.classmanagement.backend.domain.clazz.repository.ClassRepository;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.transaction.support.TransactionSynchronizationManager;

import java.util.List;
import java.util.Optional;

import static com.mezon.classmanagement.backend.common.security.authority.ClassPermission.MANAGE_DOCUMENT;
import static com.mezon.classmanagement.backend.common.security.authority.ClassPermission.MANAGE_MEMBER;
import static com.mezon.classmanagement.backend.common.security.authority.ClassRole.*;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class AuthorityChangeTest {
	private final ClassUserRepository members = mock();
	private final ClassRepository classes = mock();
	private final ClassUserService service = new ClassUserService(members, classes, null, null, new ClassUserMapperImpl());
	private final ClassUserAccessProjection actor = mock();
	private final Class clazz = mock();
	private final ClassUser target = ClassUser.builder().user(User.create(8L)).clazz(clazz).role(CLASS_MEMBER).build();
	private final UpdateClassUserRoleAndPermissionRequestDto request =
			new UpdateClassUserRoleAndPermissionRequestDto(CLASS_ADMIN, List.of(MANAGE_DOCUMENT));

	@BeforeEach
	void setup() {
		var jwt = Jwt.withTokenValue("test").header("alg", "test").subject("7").build();
		SecurityContextHolder.getContext().setAuthentication(new JwtAuthenticationToken(jwt, List.of()));
		when(classes.findLockedById(3L)).thenReturn(Optional.of(clazz));
		when(clazz.getOwner()).thenReturn(User.create(1L));
		when(members.findAccessByClazz_IdAndUser_Id(3L, 7L)).thenReturn(Optional.of(actor));
		when(actor.getRole()).thenReturn(CLASS_ADMIN);
		when(members.findByClazz_IdAndUser_Id(3L, 8L)).thenReturn(Optional.of(target));
		TransactionSynchronizationManager.initSynchronization();
	}

	@AfterEach
	void cleanup() {
		TransactionSynchronizationManager.clearSynchronization();
		SecurityContextHolder.clearContext();
	}

	@Test
	void revokedAdminIsCheckedAfterLock() {
		when(actor.getRole()).thenReturn(CLASS_MEMBER);
		request.setRole(null);
		assertThrows(AccessDeniedException.class, () -> service.updateClassUserRoleAndPermission(3L, 8L, request));
		var order = inOrder(classes, members);
		order.verify(classes).findLockedById(3L);
		order.verify(members).findAccessByClazz_IdAndUser_Id(3L, 7L);
		verify(members, never()).save(any());
	}

	@Test
	void noSelfChangeOrPromotionByCoAdmin() {
		assertThrows(AccessDeniedException.class, () -> service.updateClassUserRoleAndPermission(3L, 7L, request));
		assertThrows(AccessDeniedException.class, () -> service.updateClassUserRoleAndPermission(3L, 8L, request));
		assertEquals(CLASS_MEMBER, target.getRole());
		verify(members, never()).save(any());
		assertTrue(TransactionSynchronizationManager.getSynchronizations().isEmpty());
	}

	@Test
	void removalRespectsTargetPrivilegesAtWriteTime() {
		when(actor.getRole()).thenReturn(CLASS_MEMBER);
		when(actor.getPermissions()).thenReturn(List.of(MANAGE_MEMBER));
		target.setPermissions(List.of(MANAGE_DOCUMENT));
		assertThrows(AccessDeniedException.class, () -> service.deleteClassUser(3L, 8L));
		verify(members, never()).delete(target);
		when(actor.getRole()).thenReturn(CLASS_ADMIN);
		service.deleteClassUser(3L, 8L);
		verify(members).delete(target);
	}

	@Test
	void ownerCannotRemoveLastAdmin() {
		when(clazz.getOwner()).thenReturn(User.create(7L));
		when(clazz.getId()).thenReturn(3L);
		target.setRole(CLASS_ADMIN);
		when(members.countByClazz_IdAndRole(3L, CLASS_ADMIN)).thenReturn(1L);
		assertThrows(com.mezon.classmanagement.backend.common.exception.entity.GlobalException.class,
				() -> service.deleteClassUser(3L, 8L));
		verify(members, never()).delete(target);
	}

	@Test
	void ownerCanPromoteAndAuditIsScheduledAtCommit() {
		when(clazz.getOwner()).thenReturn(User.create(7L));
		when(members.save(target)).thenReturn(target);
		service.updateClassUserRoleAndPermission(3L, 8L, request);
		assertEquals(CLASS_ADMIN, target.getRole());
		assertEquals(List.of(MANAGE_DOCUMENT), target.getPermissions());
		assertEquals(8L, target.getUser().getId());
		assertSame(clazz, target.getClazz());
		assertEquals(1, TransactionSynchronizationManager.getSynchronizations().size());
	}
}
