package com.mezon.classmanagement.backend.config;

import com.mezon.classmanagement.backend.common.exception.entity.GlobalException;
import com.mezon.classmanagement.backend.common.security.ClassAccessPolicy;
import com.mezon.classmanagement.backend.common.security.authority.ClassPermission;
import com.mezon.classmanagement.backend.common.security.authority.ClassRole;
import com.mezon.classmanagement.backend.domain.auth.entity.User;
import com.mezon.classmanagement.backend.domain.classuser.projection.ClassUserAccessProjection;
import com.mezon.classmanagement.backend.domain.classuser.repository.ClassUserRepository;
import com.mezon.classmanagement.backend.domain.directory.document.service.DirectoryDocumentService;
import com.mezon.classmanagement.backend.domain.directory.entity.Directory;
import com.mezon.classmanagement.backend.domain.directory.repository.DirectoryRepository;
import com.mezon.classmanagement.backend.domain.directory.service.DirectoryService;
import com.mezon.classmanagement.backend.domain.document.dto.request.DeleteDocumentRequestDto;
import com.mezon.classmanagement.backend.domain.document.dto.request.UpdateDocumentRequestDto;
import com.mezon.classmanagement.backend.domain.document.entity.Document;
import com.mezon.classmanagement.backend.domain.document.repository.DocumentRepository;
import com.mezon.classmanagement.backend.domain.document.service.DocumentService;
import com.mezon.classmanagement.backend.common.security.ClassResourceAccess;
import com.mezon.classmanagement.backend.domain.auth.service.AuthService;
import com.mezon.classmanagement.backend.domain.auth.service.JwtService;
import com.mezon.classmanagement.backend.domain.deprecated.group.repository.GroupRepository;
import com.mezon.classmanagement.backend.domain.deprecated.groupuser.repository.GroupUserRepository;
import com.mezon.classmanagement.backend.domain.deprecated.groupuser.entity.GroupUser;
import org.springframework.security.core.Authentication;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.EnumSource;

import java.util.List;
import java.util.Optional;

import static com.mezon.classmanagement.backend.common.security.authority.ClassPermission.*;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class ClassAccessPolicyTest {
	private final ClassUserRepository members = mock(ClassUserRepository.class);
	private final DocumentRepository documents = mock(DocumentRepository.class);
	private final DirectoryService folders = mock(DirectoryService.class);
	private final DocumentService service = new DocumentService(null, folders, documents, null, null, members);

	private ClassUserAccessProjection member(ClassPermission... permissions) {
		return new ClassUserAccessProjection() {
			public ClassRole getRole() { return ClassRole.CLASS_MEMBER; }
			public List<ClassPermission> getPermissions() { return List.of(permissions); }
		};
	}

	@Test
	void groupLeadershipRequiresActiveMembershipInThatClass() {
		var auth = mock(AuthService.class);
		var tokens = mock(JwtService.class);
		var principal = mock(Authentication.class);
		when(auth.getAuthentication()).thenReturn(principal);
		when(tokens.extractUserIdFromAuthentication(principal)).thenReturn(7L);
		var groups = mock(GroupRepository.class);
		var groupMembers = mock(GroupUserRepository.class);
		var access = new ClassResourceAccess(auth, tokens, members, groups, groupMembers, null, null);
		when(members.findAccessByClazz_IdAndUser_Id(3L, 7L)).thenReturn(Optional.of(member()));
		when(groups.existsByClazz_IdAndId(3L, 1L)).thenReturn(true);
		when(groups.existsByClazz_IdAndId(3L, 2L)).thenReturn(true);
		when(groupMembers.findByClazz_IdAndGroup_IdAndUser_Id(3L, 1L, 7L))
				.thenReturn(Optional.of(GroupUser.builder().role(GroupUser.Role.GROUP_LEADER).build()));
		assertTrue(access.manageGroup(3L, 1L));
		assertFalse(access.manageGroup(3L, 2L));
		assertFalse(access.manageGroup(4L, 1L));
		when(members.findAccessByClazz_IdAndUser_Id(3L, 7L)).thenReturn(Optional.empty());
		assertFalse(access.manageGroup(3L, 1L));
	}

	@ParameterizedTest
	@EnumSource(ClassPermission.class)
	void grantsRemainIndependent(ClassPermission permission) {
		var admin = mock(ClassUserAccessProjection.class);
		when(admin.getRole()).thenReturn(ClassRole.CLASS_ADMIN);
		assertTrue(ClassAccessPolicy.grants(admin, permission));
		assertFalse(ClassAccessPolicy.grants(null, permission));
		for (var candidate : ClassPermission.values()) {
			assertEquals(candidate == permission, ClassAccessPolicy.grants(member(candidate), permission));
		}
	}

	@Test
	void ownershipRequiresCurrentMembershipAndCannotGrantMemberManagement() {
		assertTrue(ClassAccessPolicy.canManageItem(member(), 1L, 1L, MANAGE_DOCUMENT));
		assertTrue(ClassAccessPolicy.canManageItem(member(), 1L, 1L, MANAGE_DIRECTORY));
		assertFalse(ClassAccessPolicy.canManageItem(member(), 1L, 1L, MANAGE_MEMBER));
		assertFalse(ClassAccessPolicy.canManageItem(null, 1L, 1L, MANAGE_DOCUMENT));
		assertFalse(ClassAccessPolicy.canManageItem(member(), null, null, MANAGE_DOCUMENT));
	}

	private Document setupDocument() {
		var document = Document.create(9L);
		document.setCreator(User.create(1L));
		when(documents.findById(9L)).thenReturn(Optional.of(document));
		when(documents.findClassByDocumentId(9L)).thenReturn(Optional.of(() -> 3L));
		return document;
	}

	@Test
	void membershipInOtherClassDoesNotAuthorizeFormerCreator() {
		var document = setupDocument();
		when(members.findAccessByClazz_IdAndUser_Id(4L, 1L)).thenReturn(Optional.of(member(MANAGE_DOCUMENT)));
		assertThrows(GlobalException.class, () -> service.update(1L, 9L, new UpdateDocumentRequestDto("new", null)));
		assertThrows(GlobalException.class, () -> service.deleteById(1L, 9L));
		verify(documents, never()).delete(document);
		verify(documents, never()).saveAndFlush(any());
	}

	@Test
	void revocationTakesEffectOnNextOperation() {
		var document = setupDocument();
		when(members.findAccessByClazz_IdAndUser_Id(3L, 2L))
				.thenReturn(Optional.of(member(MANAGE_DOCUMENT))).thenReturn(Optional.of(member()));
		service.deleteById(2L, 9L);
		assertThrows(GlobalException.class, () -> service.deleteById(2L, 9L));
		verify(documents).delete(document);
	}

	@Test
	void creatorAndManagerMayDelete() {
		var document = setupDocument();
		when(members.findAccessByClazz_IdAndUser_Id(3L, 1L)).thenReturn(Optional.of(member()));
		when(members.findAccessByClazz_IdAndUser_Id(3L, 2L)).thenReturn(Optional.of(member(MANAGE_DOCUMENT)));
		service.deleteById(1L, 9L);
		service.deleteById(2L, 9L);
		verify(documents, times(2)).delete(document);
	}

	@Test
	void mixedBatchIsRejectedBeforeDeletion() {
		when(members.findAccessByClazz_IdAndUser_Id(3L, 1L)).thenReturn(Optional.of(member()));
		when(documents.getDocumentIdListByCreatorAndClassAndDirectory(1L, 3L, 6L)).thenReturn(List.of(9L));
		var request = new DeleteDocumentRequestDto(List.of(9L, 10L));
		assertThrows(GlobalException.class, () -> service.delete(1L, 3L, 6L, request));
		verify(documents, never()).deleteAllByIdInBatch(any());
	}

	@Test
	void directoryPermissionDoesNotOverrideDocumentOwnership() {
		var repository = mock(DirectoryRepository.class);
		var links = mock(DirectoryDocumentService.class);
		var directory = mock(Directory.class);
		when(repository.findByClazz_IdAndId(3L, 6L)).thenReturn(Optional.of(directory));
		when(links.getDocumentIdListByDirectoryId(6L)).thenReturn(List.of(9L, 10L));
		when(members.findAccessByClazz_IdAndUser_Id(3L, 1L)).thenReturn(Optional.of(member(MANAGE_DIRECTORY)));
		when(documents.getDocumentIdListByCreatorAndClassAndDirectory(1L, 3L, 6L)).thenReturn(List.of(9L));
		var directories = new DirectoryService(repository, null, null, links, documents, members);
		assertThrows(GlobalException.class, () -> directories.delete(3L, 6L, 1L));
		verify(documents, never()).deleteAllByIdInBatch(any());
		verify(repository, never()).delete(directory);
	}
}
