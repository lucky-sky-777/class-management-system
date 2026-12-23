package com.mezon.classmanagement.backend.config;

import com.mezon.classmanagement.backend.common.exception.entity.GlobalException;
import com.mezon.classmanagement.backend.common.security.ClassAccessPolicy;
import com.mezon.classmanagement.backend.common.security.authority.ClassPermission;
import com.mezon.classmanagement.backend.common.security.authority.ClassRole;
import com.mezon.classmanagement.backend.domain.auth.entity.User;
import com.mezon.classmanagement.backend.domain.classuser.projection.ClassUserAccessProjection;
import com.mezon.classmanagement.backend.domain.classuser.repository.ClassUserRepository;
import com.mezon.classmanagement.backend.domain.clazz.repository.ClassRepository;
import com.mezon.classmanagement.backend.domain.directory.document.service.DirectoryDocumentService;
import com.mezon.classmanagement.backend.domain.directory.entity.Directory;
import com.mezon.classmanagement.backend.domain.directory.repository.DirectoryRepository;
import com.mezon.classmanagement.backend.domain.directory.service.DirectoryService;
import com.mezon.classmanagement.backend.domain.document.dto.request.DeleteDocumentRequestDto;
import com.mezon.classmanagement.backend.domain.document.dto.request.UpdateDocumentRequestDto;
import com.mezon.classmanagement.backend.domain.document.entity.Document;
import com.mezon.classmanagement.backend.domain.document.repository.DocumentRepository;
import com.mezon.classmanagement.backend.domain.document.service.DocumentService;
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
	private final ClassRepository classes = mock(ClassRepository.class);
	private final DocumentRepository documents = mock(DocumentRepository.class);
	private final DirectoryService folders = mock(DirectoryService.class);
	private final DocumentService service = new DocumentService(null, folders, documents, null, null, members, classes);

	private ClassUserAccessProjection admin() {
		return new ClassUserAccessProjection() {
			public ClassRole getRole() { return ClassRole.CLASS_ADMIN; }
			public List<ClassPermission> getPermissions() { return List.of(); }
		};
	}

	private ClassUserAccessProjection member(ClassPermission... permissions) {
		return new ClassUserAccessProjection() {
			public ClassRole getRole() { return ClassRole.CLASS_MEMBER; }
			public List<ClassPermission> getPermissions() { return List.of(permissions); }
		};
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
		assertFalse(ClassAccessPolicy.canManageItem(admin(), 1L, null, false, MANAGE_DOCUMENT));
		assertFalse(ClassAccessPolicy.canManageItem(member(MANAGE_DIRECTORY), 1L, null, false, MANAGE_DIRECTORY));
		assertTrue(ClassAccessPolicy.canManageItem(member(), 1L, 1L, null, 99L, MANAGE_DOCUMENT));
		assertTrue(ClassAccessPolicy.canManageItem(member(), 1L, 1L, null, 99L, MANAGE_DIRECTORY));
		assertFalse(ClassAccessPolicy.canManageItem(member(), 1L, 1L, null, 99L, MANAGE_MEMBER));
		assertFalse(ClassAccessPolicy.canManageItem(null, 1L, 1L, null, 99L, MANAGE_DOCUMENT));
		assertFalse(ClassAccessPolicy.canManageItem(member(), null, null, null, 99L, MANAGE_DOCUMENT));
	}

	@Test
	void delegatedMemberCannotManageAdminOrOwnerItems() {
		assertTrue(ClassAccessPolicy.canManageItem(member(MANAGE_DOCUMENT), 2L, 3L, member(), 99L, MANAGE_DOCUMENT));
		assertFalse(ClassAccessPolicy.canManageItem(member(MANAGE_DOCUMENT), 2L, 3L, admin(), 99L, MANAGE_DOCUMENT));
		assertFalse(ClassAccessPolicy.canManageItem(member(MANAGE_DOCUMENT), 2L, 99L, member(), 99L, MANAGE_DOCUMENT));
		assertFalse(ClassAccessPolicy.canManageItem(member(MANAGE_DIRECTORY), 2L, 3L, admin(), 99L, MANAGE_DIRECTORY));
		assertFalse(ClassAccessPolicy.canManageItem(member(MANAGE_DIRECTORY), 2L, 99L, null, 99L, MANAGE_DIRECTORY));
		assertTrue(ClassAccessPolicy.canManageItem(admin(), 4L, 99L, admin(), 99L, MANAGE_DOCUMENT));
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
		var directories = new DirectoryService(repository, null, null, links, documents, members, classes);
		assertThrows(GlobalException.class, () -> directories.delete(3L, 6L, 1L));
		verify(documents, never()).deleteAllByIdInBatch(any());
		verify(repository, never()).delete(directory);
	}

	@Test
	void delegatedManageDocumentCannotBatchDeleteAdminOrOwnerDocuments() {
		when(members.findAccessByClazz_IdAndUser_Id(3L, 2L)).thenReturn(Optional.of(member(MANAGE_DOCUMENT)));
		when(classes.findOwnerIdById(3L)).thenReturn(Optional.of(99L));
		when(members.findAdminUserIdsByClazz_Id(3L)).thenReturn(List.of(88L));
		com.mezon.classmanagement.backend.domain.document.projection.DocumentCreatorProjection regularDoc = mock();
		when(regularDoc.getId()).thenReturn(9L);
		when(regularDoc.getCreatorUserId()).thenReturn(5L);
		com.mezon.classmanagement.backend.domain.document.projection.DocumentCreatorProjection adminDoc = mock();
		when(adminDoc.getId()).thenReturn(10L);
		when(adminDoc.getCreatorUserId()).thenReturn(88L);
		when(documents.findCreatorsByClassAndDirectoryAndIdIn(3L, 6L, List.of(9L, 10L)))
				.thenReturn(List.of(regularDoc, adminDoc));
		var request = new DeleteDocumentRequestDto(List.of(9L, 10L));
		assertThrows(GlobalException.class, () -> service.delete(2L, 3L, 6L, request));
		verify(documents, never()).deleteAllByIdInBatch(any());
	}

	@Test
	void delegatedManageDirectoryCannotDeleteDirectoryCreatedByAdminOrContainingAdminDocument() {
		var repository = mock(DirectoryRepository.class);
		var links = mock(DirectoryDocumentService.class);
		var directory = mock(Directory.class);
		when(directory.getCreator()).thenReturn(User.create(88L));
		when(repository.findByClazz_IdAndId(3L, 6L)).thenReturn(Optional.of(directory));
		when(members.findAccessByClazz_IdAndUser_Id(3L, 2L)).thenReturn(Optional.of(member(MANAGE_DIRECTORY, MANAGE_DOCUMENT)));
		when(members.findAccessByClazz_IdAndUser_Id(3L, 88L)).thenReturn(Optional.of(admin()));
		when(classes.findOwnerIdById(3L)).thenReturn(Optional.of(99L));
		var directories = new DirectoryService(repository, null, null, links, documents, members, classes);
		assertThrows(GlobalException.class, () -> directories.delete(3L, 6L, 2L));
		verify(repository, never()).delete(directory);

		when(directory.getCreator()).thenReturn(User.create(5L));
		when(members.findAccessByClazz_IdAndUser_Id(3L, 5L)).thenReturn(Optional.of(member()));
		when(links.getDocumentIdListByDirectoryId(6L)).thenReturn(List.of(10L));
		when(members.findAdminUserIdsByClazz_Id(3L)).thenReturn(List.of(88L));
		com.mezon.classmanagement.backend.domain.document.projection.DocumentCreatorProjection adminDoc = mock();
		when(adminDoc.getId()).thenReturn(10L);
		when(adminDoc.getCreatorUserId()).thenReturn(88L);
		when(documents.findCreatorsByClassAndDirectoryAndIdIn(3L, 6L, List.of(10L)))
				.thenReturn(List.of(adminDoc));
		assertThrows(GlobalException.class, () -> directories.delete(3L, 6L, 2L));
		verify(documents, never()).deleteAllByIdInBatch(any());
		verify(repository, never()).delete(directory);
	}
}
