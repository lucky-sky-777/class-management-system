package com.mezon.classmanagement.backend.directory;

import com.mezon.classmanagement.backend.common.exception.entity.GlobalException;
import com.mezon.classmanagement.backend.common.security.authority.ClassPermission;
import com.mezon.classmanagement.backend.common.security.authority.ClassRole;
import com.mezon.classmanagement.backend.domain.auth.entity.User;
import com.mezon.classmanagement.backend.domain.classuser.entity.ClassUser;
import com.mezon.classmanagement.backend.domain.classuser.projection.ClassUserAccessProjection;
import com.mezon.classmanagement.backend.domain.classuser.repository.ClassUserRepository;
import com.mezon.classmanagement.backend.domain.clazz.entity.Class;
import com.mezon.classmanagement.backend.domain.clazz.repository.ClassRepository;
import com.mezon.classmanagement.backend.domain.directory.dto.DirectoryResponseDto;
import com.mezon.classmanagement.backend.domain.directory.dto.UpdateDirectoryRequestDto;
import com.mezon.classmanagement.backend.domain.directory.entity.Directory;
import com.mezon.classmanagement.backend.domain.directory.mapper.DirectoryMapper;
import com.mezon.classmanagement.backend.domain.directory.repository.DirectoryRepository;
import com.mezon.classmanagement.backend.domain.directory.service.DirectoryService;
import com.mezon.classmanagement.backend.domain.directory.document.service.DirectoryDocumentService;
import com.mezon.classmanagement.backend.domain.document.repository.DocumentRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.http.HttpStatus;

import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
public class DirectoryServiceTest {

	@Mock
	DirectoryRepository directoryRepository;

	@Mock
	DirectoryMapper directoryMapper;

	@Mock
	ApplicationEventPublisher applicationEventPublisher;

	@Mock
	DirectoryDocumentService directoryDocumentService;

	@Mock
	DocumentRepository documentRepository;

	@Mock
	ClassUserRepository classUserRepository;

	@Mock
	ClassRepository classRepository;

	@InjectMocks
	DirectoryService directoryService;

	static final Long CLASS_ID = 10L;
	static final Long DIRECTORY_ID = 20L;
	static final Long CREATOR_ID = 100L;
	static final Long ADMIN_ID = 200L;
	static final Long OTHER_USER_ID = 300L;

	Directory directory;

	@BeforeEach
	void setUp() {
		directory = Directory.builder()
				.id(DIRECTORY_ID)
				.clazz(Class.create(CLASS_ID))
				.name("Old Folder")
				.slug("old-folder")
				.creator(User.create(CREATOR_ID))
				.build();
	}

	@Test
	void update_byCreator_renamesDirectoryAndPublishesEvent() {
		givenCreatorIsMember();
		UpdateDirectoryRequestDto request = new UpdateDirectoryRequestDto("  New Folder  ");
		DirectoryResponseDto expectedDto = DirectoryResponseDto.builder()
				.id(DIRECTORY_ID)
				.classId(CLASS_ID)
				.name("New Folder")
				.slug("new-folder")
				.creatorUserId(CREATOR_ID)
				.build();

		when(directoryRepository.findByClazz_IdAndId(CLASS_ID, DIRECTORY_ID))
				.thenReturn(Optional.of(directory));
		when(directoryRepository.existsByClazz_IdAndSlugAndIdNot(CLASS_ID, "new-folder", DIRECTORY_ID))
				.thenReturn(false);
		when(directoryRepository.existsByClazz_IdAndNameAndIdNot(CLASS_ID, "New Folder", DIRECTORY_ID))
				.thenReturn(false);
		when(directoryRepository.save(directory)).thenReturn(directory);
		when(directoryMapper.toDirectoryResponseDto(directory)).thenReturn(expectedDto);

		DirectoryResponseDto result = directoryService.update(CLASS_ID, DIRECTORY_ID, CREATOR_ID, request);

		assertThat(result.getName()).isEqualTo("New Folder");
		assertThat(directory.getName()).isEqualTo("New Folder");
		assertThat(directory.getSlug()).isEqualTo("new-folder");
		verify(directoryRepository).lockClassIdAndSlug(CLASS_ID, "new-folder");

		ArgumentCaptor<DirectoryService.DirectoryRenamedEvent> eventCaptor =
				ArgumentCaptor.forClass(DirectoryService.DirectoryRenamedEvent.class);
		verify(applicationEventPublisher).publishEvent(eventCaptor.capture());
		assertThat(eventCaptor.getValue())
				.isEqualTo(new DirectoryService.DirectoryRenamedEvent(CLASS_ID, "old-folder", "new-folder"));
	}

	private void givenCreatorIsMember() {
		var access = mock(ClassUserAccessProjection.class);
		when(access.getRole()).thenReturn(ClassRole.CLASS_MEMBER);
		when(classUserRepository.findAccessByClazz_IdAndUser_Id(CLASS_ID, CREATOR_ID))
				.thenReturn(Optional.of(access));
	}

	private ClassUserAccessProjection mockAccess(ClassRole role, List<ClassPermission> permissions) {
		ClassUserAccessProjection projection = mock(ClassUserAccessProjection.class);
		when(projection.getRole()).thenReturn(role);
		if (role != ClassRole.CLASS_ADMIN) {
			when(projection.getPermissions()).thenReturn(permissions);
		}
		return projection;
	}

	@Test
	void update_byClassAdmin_succeeds() {
		UpdateDirectoryRequestDto request = new UpdateDirectoryRequestDto("Admin Renamed");
		ClassUserAccessProjection adminMember = mockAccess(ClassRole.CLASS_ADMIN, List.of());
		DirectoryResponseDto expectedDto = DirectoryResponseDto.builder()
				.id(DIRECTORY_ID)
				.classId(CLASS_ID)
				.name("Admin Renamed")
				.slug("admin-renamed")
				.creatorUserId(CREATOR_ID)
				.build();

		when(directoryRepository.findByClazz_IdAndId(CLASS_ID, DIRECTORY_ID))
				.thenReturn(Optional.of(directory));
		when(classUserRepository.findAccessByClazz_IdAndUser_Id(CLASS_ID, ADMIN_ID))
				.thenReturn(Optional.of(adminMember));
		when(directoryRepository.existsByClazz_IdAndSlugAndIdNot(CLASS_ID, "admin-renamed", DIRECTORY_ID))
				.thenReturn(false);
		when(directoryRepository.existsByClazz_IdAndNameAndIdNot(CLASS_ID, "Admin Renamed", DIRECTORY_ID))
				.thenReturn(false);
		when(directoryRepository.save(directory)).thenReturn(directory);
		when(directoryMapper.toDirectoryResponseDto(directory)).thenReturn(expectedDto);

		DirectoryResponseDto result = directoryService.update(CLASS_ID, DIRECTORY_ID, ADMIN_ID, request);

		assertThat(result.getName()).isEqualTo("Admin Renamed");
		verify(applicationEventPublisher).publishEvent(
				new DirectoryService.DirectoryRenamedEvent(CLASS_ID, "old-folder", "admin-renamed")
		);
	}

	@Test
	void update_blankName_throwsInvalidRequest() {
		UpdateDirectoryRequestDto request = new UpdateDirectoryRequestDto("   ");

		assertThatThrownBy(() -> directoryService.update(CLASS_ID, DIRECTORY_ID, CREATOR_ID, request))
				.isInstanceOf(GlobalException.class)
				.satisfies(ex -> assertThat(((GlobalException) ex).getCode())
						.isEqualTo(HttpStatus.BAD_REQUEST.value()));
	}

	@Test
	void update_duplicateSlug_throwsAlreadyExists() {
		givenCreatorIsMember();
		UpdateDirectoryRequestDto request = new UpdateDirectoryRequestDto("Existing Folder");

		when(directoryRepository.findByClazz_IdAndId(CLASS_ID, DIRECTORY_ID))
				.thenReturn(Optional.of(directory));
		when(directoryRepository.existsByClazz_IdAndSlugAndIdNot(CLASS_ID, "existing-folder", DIRECTORY_ID))
				.thenReturn(true);

		assertThatThrownBy(() -> directoryService.update(CLASS_ID, DIRECTORY_ID, CREATOR_ID, request))
				.isInstanceOf(GlobalException.class)
				.satisfies(ex -> assertThat(((GlobalException) ex).getCode())
						.isEqualTo(HttpStatus.CONFLICT.value()));

		verify(directoryRepository, never()).save(any());
	}

	@Test
	void update_unauthorizedUser_throwsPermissionDenied() {
		UpdateDirectoryRequestDto request = new UpdateDirectoryRequestDto("New Name");
		ClassUserAccessProjection regularMember = mockAccess(ClassRole.CLASS_MEMBER, List.of());

		when(directoryRepository.findByClazz_IdAndId(CLASS_ID, DIRECTORY_ID))
				.thenReturn(Optional.of(directory));
		when(classUserRepository.findAccessByClazz_IdAndUser_Id(CLASS_ID, OTHER_USER_ID))
				.thenReturn(Optional.of(regularMember));

		assertThatThrownBy(() -> directoryService.update(CLASS_ID, DIRECTORY_ID, OTHER_USER_ID, request))
				.isInstanceOf(GlobalException.class)
				.satisfies(ex -> assertThat(((GlobalException) ex).getCode())
						.isEqualTo(HttpStatus.FORBIDDEN.value()));

		verify(directoryRepository, never()).save(any());
	}

	@Test
	void delete_byCreator_deletesDocumentsDirectoryAndPublishesEvent() {
		givenCreatorIsMember();
		List<Long> docIds = List.of(1L, 2L);
		when(documentRepository.getDocumentIdListByCreatorAndClassAndDirectory(CREATOR_ID, CLASS_ID, DIRECTORY_ID))
				.thenReturn(docIds);

		when(directoryRepository.findByClazz_IdAndId(CLASS_ID, DIRECTORY_ID))
				.thenReturn(Optional.of(directory));
		when(directoryDocumentService.getDocumentIdListByDirectoryId(DIRECTORY_ID))
				.thenReturn(docIds);

		directoryService.delete(CLASS_ID, DIRECTORY_ID, CREATOR_ID);

		verify(documentRepository).deleteAllByIdInBatch(docIds);
		verify(directoryRepository).delete(directory);
		verify(applicationEventPublisher).publishEvent(
				new DirectoryService.DirectoryDeletedEvent(CLASS_ID, "old-folder")
		);
	}

	@Test
	void delete_unauthorizedUser_throwsPermissionDenied() {
		when(directoryRepository.findByClazz_IdAndId(CLASS_ID, DIRECTORY_ID))
				.thenReturn(Optional.of(directory));
		when(classUserRepository.findAccessByClazz_IdAndUser_Id(CLASS_ID, OTHER_USER_ID))
				.thenReturn(Optional.empty());

		assertThatThrownBy(() -> directoryService.delete(CLASS_ID, DIRECTORY_ID, OTHER_USER_ID))
				.isInstanceOf(GlobalException.class)
				.satisfies(ex -> assertThat(((GlobalException) ex).getCode())
						.isEqualTo(HttpStatus.FORBIDDEN.value()));

		verify(directoryRepository, never()).delete(any());
		verify(applicationEventPublisher, never()).publishEvent(any());
	}

	@Test
	void update_byMemberWithManageDirectoryPermission_succeeds() {
		UpdateDirectoryRequestDto request = new UpdateDirectoryRequestDto("Member Renamed");
		ClassUserAccessProjection memberWithPermission = mockAccess(ClassRole.CLASS_MEMBER, List.of(ClassPermission.MANAGE_DIRECTORY));
		DirectoryResponseDto expectedDto = DirectoryResponseDto.builder()
				.id(DIRECTORY_ID)
				.classId(CLASS_ID)
				.name("Member Renamed")
				.slug("member-renamed")
				.creatorUserId(CREATOR_ID)
				.build();

		when(directoryRepository.findByClazz_IdAndId(CLASS_ID, DIRECTORY_ID))
				.thenReturn(Optional.of(directory));
		when(classUserRepository.findAccessByClazz_IdAndUser_Id(CLASS_ID, OTHER_USER_ID))
				.thenReturn(Optional.of(memberWithPermission));
		when(directoryRepository.existsByClazz_IdAndSlugAndIdNot(CLASS_ID, "member-renamed", DIRECTORY_ID))
				.thenReturn(false);
		when(directoryRepository.existsByClazz_IdAndNameAndIdNot(CLASS_ID, "Member Renamed", DIRECTORY_ID))
				.thenReturn(false);
		when(directoryRepository.save(directory)).thenReturn(directory);
		when(directoryMapper.toDirectoryResponseDto(directory)).thenReturn(expectedDto);

		DirectoryResponseDto result = directoryService.update(CLASS_ID, DIRECTORY_ID, OTHER_USER_ID, request);

		assertThat(result.getName()).isEqualTo("Member Renamed");
		verify(applicationEventPublisher).publishEvent(
				new DirectoryService.DirectoryRenamedEvent(CLASS_ID, "old-folder", "member-renamed")
		);
	}

}
