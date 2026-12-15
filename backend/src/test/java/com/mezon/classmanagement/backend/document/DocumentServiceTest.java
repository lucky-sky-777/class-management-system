package com.mezon.classmanagement.backend.document;

import com.mezon.classmanagement.backend.common.exeption.entity.GlobalException;
import com.mezon.classmanagement.backend.common.security.authority.ClassPermission;
import com.mezon.classmanagement.backend.common.security.authority.ClassRole;
import com.mezon.classmanagement.backend.domain.auth.entity.User;
import com.mezon.classmanagement.backend.domain.classuser.entity.ClassUser;
import com.mezon.classmanagement.backend.domain.classuser.repository.ClassUserRepository;
import com.mezon.classmanagement.backend.domain.clazz.entity.Class;
import com.mezon.classmanagement.backend.domain_document.component.embedding.service.EmbeddingService;
import com.mezon.classmanagement.backend.domain_document.component.s3.service.S3Service;
import com.mezon.classmanagement.backend.domain_document.main.directory.entity.Directory;
import com.mezon.classmanagement.backend.domain_document.main.directory.service.DirectoryService;
import com.mezon.classmanagement.backend.domain_document.main.directory_document.service.DirectoryDocumentService;
import com.mezon.classmanagement.backend.domain_document.main.document.dto.request.DeleteDocumentRequestDto;
import com.mezon.classmanagement.backend.domain_document.main.document.dto.request.UpdateDocumentRequestDto;
import com.mezon.classmanagement.backend.domain_document.main.document.dto.response.DocumentResponseDto;
import com.mezon.classmanagement.backend.domain_document.main.document.entity.Document;
import com.mezon.classmanagement.backend.domain_document.main.document.mapper.DocumentMapper;
import com.mezon.classmanagement.backend.domain_document.main.document.repository.DocumentRepository;
import com.mezon.classmanagement.backend.domain_document.main.document.service.DocumentService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InOrder;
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
import static org.mockito.Mockito.inOrder;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
public class DocumentServiceTest {

	@Mock
	ApplicationEventPublisher applicationEventPublisher;

	@Mock
	DirectoryService directoryService;

	@Mock
	EmbeddingService embeddingService;

	@Mock
	DocumentRepository documentRepository;

	@Mock
	DirectoryDocumentService directoryDocumentService;

	@Mock
	DocumentMapper documentMapper;

	@Mock
	S3Service s3Service;

	@Mock
	ClassUserRepository classUserRepository;

	@InjectMocks
	DocumentService documentService;

	static final Long CLASS_ID = 10L;
	static final Long DIRECTORY_ID = 20L;
	static final Long DOCUMENT_ID = 30L;
	static final Long CREATOR_ID = 100L;
	static final Long ADMIN_ID = 200L;
	static final Long OTHER_USER_ID = 300L;

	Document document;
	Class clazz;
	Directory directory;

	@BeforeEach
	void setUp() {
		clazz = Class.create(CLASS_ID);
		directory = Directory.builder()
				.id(DIRECTORY_ID)
				.clazz(clazz)
				.name("Lecture Notes")
				.slug("lecture-notes")
				.build();
		document = Document.builder()
				.id(DOCUMENT_ID)
				.key("doc-uuid")
				.title("Old Title")
				.fileName("slides.pdf")
				.fileExtension("pdf")
				.creator(User.create(CREATOR_ID))
				.status(Document.Status.UPLOADED)
				.build();
	}

	@Test
	void update_titleAndDescription_byCreator_succeeds() {
		UpdateDocumentRequestDto request = UpdateDocumentRequestDto.builder()
				.title("  New Title  ")
				.description("  New Description  ")
				.build();
		DocumentResponseDto expectedDto = DocumentResponseDto.builder()
				.id(DOCUMENT_ID)
				.title("New Title")
				.description("New Description")
				.build();

		when(documentRepository.findById(DOCUMENT_ID)).thenReturn(Optional.of(document));
		when(documentRepository.findClassByDocumentId(DOCUMENT_ID)).thenReturn(Optional.of(clazz));
		when(documentRepository.saveAndFlush(document)).thenReturn(document);
		when(documentRepository.getById(DOCUMENT_ID, CREATOR_ID)).thenReturn(Optional.of(expectedDto));

		DocumentResponseDto result = documentService.update(CREATOR_ID, DOCUMENT_ID, request);

		assertThat(result.getTitle()).isEqualTo("New Title");
		assertThat(result.getDescription()).isEqualTo("New Description");
		assertThat(document.getTitle()).isEqualTo("New Title");
		assertThat(document.getDescription()).isEqualTo("New Description");
		verify(documentRepository).saveAndFlush(document);
	}

	@Test
	void update_onlyTitle_preservesExistingDescription() {
		document.setDescription("Existing Description");
		UpdateDocumentRequestDto request = UpdateDocumentRequestDto.builder()
				.title("  New Title  ")
				.build();
		DocumentResponseDto expectedDto = DocumentResponseDto.builder()
				.id(DOCUMENT_ID)
				.title("New Title")
				.description("Existing Description")
				.build();

		when(documentRepository.findById(DOCUMENT_ID)).thenReturn(Optional.of(document));
		when(documentRepository.findClassByDocumentId(DOCUMENT_ID)).thenReturn(Optional.of(clazz));
		when(documentRepository.saveAndFlush(document)).thenReturn(document);
		when(documentRepository.getById(DOCUMENT_ID, CREATOR_ID)).thenReturn(Optional.of(expectedDto));

		DocumentResponseDto result = documentService.update(CREATOR_ID, DOCUMENT_ID, request);

		assertThat(result.getTitle()).isEqualTo("New Title");
		assertThat(document.getTitle()).isEqualTo("New Title");
		assertThat(document.getDescription()).isEqualTo("Existing Description");
		verify(documentRepository).saveAndFlush(document);
	}

	@Test
	void update_onlyDescription_preservesExistingTitle() {
		UpdateDocumentRequestDto request = UpdateDocumentRequestDto.builder()
				.description("  New Description  ")
				.build();
		DocumentResponseDto expectedDto = DocumentResponseDto.builder()
				.id(DOCUMENT_ID)
				.title("Old Title")
				.description("New Description")
				.build();

		when(documentRepository.findById(DOCUMENT_ID)).thenReturn(Optional.of(document));
		when(documentRepository.findClassByDocumentId(DOCUMENT_ID)).thenReturn(Optional.of(clazz));
		when(documentRepository.saveAndFlush(document)).thenReturn(document);
		when(documentRepository.getById(DOCUMENT_ID, CREATOR_ID)).thenReturn(Optional.of(expectedDto));

		DocumentResponseDto result = documentService.update(CREATOR_ID, DOCUMENT_ID, request);

		assertThat(result.getDescription()).isEqualTo("New Description");
		assertThat(document.getTitle()).isEqualTo("Old Title");
		assertThat(document.getDescription()).isEqualTo("New Description");
		verify(documentRepository).saveAndFlush(document);
	}

	@Test
	void update_blankDescription_clearsToNull() {
		document.setDescription("Existing Description");
		UpdateDocumentRequestDto request = UpdateDocumentRequestDto.builder()
				.description("   ")
				.build();
		DocumentResponseDto expectedDto = DocumentResponseDto.builder()
				.id(DOCUMENT_ID)
				.title("Old Title")
				.build();

		when(documentRepository.findById(DOCUMENT_ID)).thenReturn(Optional.of(document));
		when(documentRepository.findClassByDocumentId(DOCUMENT_ID)).thenReturn(Optional.of(clazz));
		when(documentRepository.saveAndFlush(document)).thenReturn(document);
		when(documentRepository.getById(DOCUMENT_ID, CREATOR_ID)).thenReturn(Optional.of(expectedDto));

		documentService.update(CREATOR_ID, DOCUMENT_ID, request);

		assertThat(document.getTitle()).isEqualTo("Old Title");
		assertThat(document.getDescription()).isNull();
		verify(documentRepository).saveAndFlush(document);
	}

	@Test
	void update_byClassAdmin_succeeds() {
		UpdateDocumentRequestDto request = UpdateDocumentRequestDto.builder()
				.title("Admin Title")
				.description("Admin Description")
				.build();
		ClassUser adminMember = ClassUser.builder()
				.clazz(clazz)
				.user(User.create(ADMIN_ID))
				.role(ClassRole.CLASS_ADMIN)
				.build();
		DocumentResponseDto expectedDto = DocumentResponseDto.builder()
				.id(DOCUMENT_ID)
				.title("Admin Title")
				.description("Admin Description")
				.build();

		when(documentRepository.findById(DOCUMENT_ID)).thenReturn(Optional.of(document));
		when(documentRepository.findClassByDocumentId(DOCUMENT_ID)).thenReturn(Optional.of(clazz));
		when(classUserRepository.findByClazz_IdAndUser_Id(CLASS_ID, ADMIN_ID))
				.thenReturn(Optional.of(adminMember));
		when(documentRepository.saveAndFlush(document)).thenReturn(document);
		when(documentRepository.getById(DOCUMENT_ID, ADMIN_ID)).thenReturn(Optional.of(expectedDto));

		DocumentResponseDto result = documentService.update(ADMIN_ID, DOCUMENT_ID, request);

		assertThat(result.getTitle()).isEqualTo("Admin Title");
		assertThat(result.getDescription()).isEqualTo("Admin Description");
		verify(documentRepository).saveAndFlush(document);
	}

	@Test
	void update_blankTitle_throwsInvalidRequest() {
		UpdateDocumentRequestDto request = UpdateDocumentRequestDto.builder()
				.title("   ")
				.build();

		assertThatThrownBy(() -> documentService.update(CREATOR_ID, DOCUMENT_ID, request))
				.isInstanceOf(GlobalException.class)
				.satisfies(ex -> assertThat(((GlobalException) ex).getCode())
						.isEqualTo(HttpStatus.BAD_REQUEST.value()));
	}

	@Test
	void update_nullOrEmptyRequest_throwsInvalidRequest() {
		assertThatThrownBy(() -> documentService.update(CREATOR_ID, DOCUMENT_ID, null))
				.isInstanceOf(GlobalException.class)
				.satisfies(ex -> assertThat(((GlobalException) ex).getCode())
						.isEqualTo(HttpStatus.BAD_REQUEST.value()));

		UpdateDocumentRequestDto emptyRequest = new UpdateDocumentRequestDto();
		assertThatThrownBy(() -> documentService.update(CREATOR_ID, DOCUMENT_ID, emptyRequest))
				.isInstanceOf(GlobalException.class)
				.satisfies(ex -> assertThat(((GlobalException) ex).getCode())
						.isEqualTo(HttpStatus.BAD_REQUEST.value()));
	}

	@Test
	void update_unauthorizedUser_throwsPermissionDenied() {
		UpdateDocumentRequestDto request = UpdateDocumentRequestDto.builder()
				.title("Updated")
				.description("Updated Description")
				.build();
		ClassUser regularMember = ClassUser.builder()
				.clazz(clazz)
				.user(User.create(OTHER_USER_ID))
				.role(ClassRole.CLASS_MEMBER)
				.build();

		when(documentRepository.findById(DOCUMENT_ID)).thenReturn(Optional.of(document));
		when(documentRepository.findClassByDocumentId(DOCUMENT_ID)).thenReturn(Optional.of(clazz));
		when(classUserRepository.findByClazz_IdAndUser_Id(CLASS_ID, OTHER_USER_ID))
				.thenReturn(Optional.of(regularMember));

		assertThatThrownBy(() -> documentService.update(OTHER_USER_ID, DOCUMENT_ID, request))
				.isInstanceOf(GlobalException.class)
				.satisfies(ex -> assertThat(((GlobalException) ex).getCode())
						.isEqualTo(HttpStatus.FORBIDDEN.value()));

		verify(documentRepository, never()).saveAndFlush(any());
	}

	@Test
	void deleteById_byCreator_deletesS3FileAndDatabaseRow() {
		when(documentRepository.findById(DOCUMENT_ID)).thenReturn(Optional.of(document));
		when(documentRepository.findClassByDocumentId(DOCUMENT_ID)).thenReturn(Optional.of(clazz));
		when(documentRepository.findDirectoryByDocumentId(DOCUMENT_ID)).thenReturn(Optional.of(directory));

		documentService.deleteById(CREATOR_ID, DOCUMENT_ID);

		verify(s3Service).deleteClassFile(CLASS_ID, "lecture-notes", "doc-uuid.pdf");
		verify(documentRepository).delete(document);
	}

	@Test
	void delete_byCreator_deletesDatabaseRowsThenS3Files() {
		DeleteDocumentRequestDto request = DeleteDocumentRequestDto.builder()
				.documentIdList(List.of(DOCUMENT_ID, DOCUMENT_ID))
				.build();
		ClassUser regularMember = ClassUser.builder()
				.clazz(clazz)
				.user(User.create(CREATOR_ID))
				.role(ClassRole.CLASS_MEMBER)
				.build();

		when(directoryService.findByClassIdAndIdOrThrow(CLASS_ID, DIRECTORY_ID)).thenReturn(directory);
		when(classUserRepository.findByClazz_IdAndUser_Id(CLASS_ID, CREATOR_ID))
				.thenReturn(Optional.of(regularMember));
		when(documentRepository.getDocumentIdListByCreatorAndClassAndDirectory(CREATOR_ID, CLASS_ID, DIRECTORY_ID))
				.thenReturn(List.of(DOCUMENT_ID));
		when(documentRepository.findAllById(List.of(DOCUMENT_ID))).thenReturn(List.of(document));

		documentService.delete(CREATOR_ID, CLASS_ID, DIRECTORY_ID, request);

		InOrder order = inOrder(documentRepository, s3Service);
		order.verify(documentRepository).deleteAllByIdInBatch(List.of(DOCUMENT_ID));
		order.verify(s3Service).deleteClassFile(CLASS_ID, "lecture-notes", "doc-uuid.pdf");
	}

	@Test
	void delete_byClassAdmin_deletesOtherUsersDocuments() {
		DeleteDocumentRequestDto request = DeleteDocumentRequestDto.builder()
				.documentIdList(List.of(DOCUMENT_ID))
				.build();
		ClassUser adminMember = ClassUser.builder()
				.clazz(clazz)
				.user(User.create(ADMIN_ID))
				.role(ClassRole.CLASS_ADMIN)
				.build();

		when(directoryService.findByClassIdAndIdOrThrow(CLASS_ID, DIRECTORY_ID)).thenReturn(directory);
		when(classUserRepository.findByClazz_IdAndUser_Id(CLASS_ID, ADMIN_ID))
				.thenReturn(Optional.of(adminMember));
		when(directoryDocumentService.getDocumentIdListByDirectoryId(DIRECTORY_ID))
				.thenReturn(List.of(DOCUMENT_ID));
		when(documentRepository.findAllById(List.of(DOCUMENT_ID))).thenReturn(List.of(document));

		documentService.delete(ADMIN_ID, CLASS_ID, DIRECTORY_ID, request);

		verify(documentRepository).deleteAllByIdInBatch(List.of(DOCUMENT_ID));
		verify(s3Service).deleteClassFile(CLASS_ID, "lecture-notes", "doc-uuid.pdf");
	}

	@Test
	void delete_byMemberWithManageDocumentPermission_deletesOtherUsersDocuments() {
		DeleteDocumentRequestDto request = DeleteDocumentRequestDto.builder()
				.documentIdList(List.of(DOCUMENT_ID))
				.build();
		ClassUser memberWithPermission = ClassUser.builder()
				.clazz(clazz)
				.user(User.create(OTHER_USER_ID))
				.role(ClassRole.CLASS_MEMBER)
				.permissions(List.of(ClassPermission.MANAGE_DOCUMENT))
				.build();

		when(directoryService.findByClassIdAndIdOrThrow(CLASS_ID, DIRECTORY_ID)).thenReturn(directory);
		when(classUserRepository.findByClazz_IdAndUser_Id(CLASS_ID, OTHER_USER_ID))
				.thenReturn(Optional.of(memberWithPermission));
		when(directoryDocumentService.getDocumentIdListByDirectoryId(DIRECTORY_ID))
				.thenReturn(List.of(DOCUMENT_ID));
		when(documentRepository.findAllById(List.of(DOCUMENT_ID))).thenReturn(List.of(document));

		documentService.delete(OTHER_USER_ID, CLASS_ID, DIRECTORY_ID, request);

		verify(documentRepository).deleteAllByIdInBatch(List.of(DOCUMENT_ID));
		verify(s3Service).deleteClassFile(CLASS_ID, "lecture-notes", "doc-uuid.pdf");
	}

	@Test
	void delete_nullOrEmptyRequest_throwsInvalidRequest() {
		assertThatThrownBy(() -> documentService.delete(CREATOR_ID, CLASS_ID, DIRECTORY_ID, null))
				.isInstanceOf(GlobalException.class)
				.satisfies(ex -> assertThat(((GlobalException) ex).getCode())
						.isEqualTo(HttpStatus.BAD_REQUEST.value()));

		DeleteDocumentRequestDto emptyRequest = new DeleteDocumentRequestDto(List.of());
		assertThatThrownBy(() -> documentService.delete(CREATOR_ID, CLASS_ID, DIRECTORY_ID, emptyRequest))
				.isInstanceOf(GlobalException.class)
				.satisfies(ex -> assertThat(((GlobalException) ex).getCode())
						.isEqualTo(HttpStatus.BAD_REQUEST.value()));
	}

	@Test
	void delete_unauthorizedDocument_throwsPermissionDenied() {
		DeleteDocumentRequestDto request = DeleteDocumentRequestDto.builder()
				.documentIdList(List.of(DOCUMENT_ID))
				.build();
		ClassUser regularMember = ClassUser.builder()
				.clazz(clazz)
				.user(User.create(OTHER_USER_ID))
				.role(ClassRole.CLASS_MEMBER)
				.build();

		when(directoryService.findByClassIdAndIdOrThrow(CLASS_ID, DIRECTORY_ID)).thenReturn(directory);
		when(classUserRepository.findByClazz_IdAndUser_Id(CLASS_ID, OTHER_USER_ID))
				.thenReturn(Optional.of(regularMember));
		when(documentRepository.getDocumentIdListByCreatorAndClassAndDirectory(OTHER_USER_ID, CLASS_ID, DIRECTORY_ID))
				.thenReturn(List.of());

		assertThatThrownBy(() -> documentService.delete(OTHER_USER_ID, CLASS_ID, DIRECTORY_ID, request))
				.isInstanceOf(GlobalException.class)
				.satisfies(ex -> assertThat(((GlobalException) ex).getCode())
						.isEqualTo(HttpStatus.FORBIDDEN.value()));

		verify(s3Service, never()).deleteClassFile(any(), any(), any());
		verify(documentRepository, never()).deleteAllByIdInBatch(any());
	}

	@Test
	void deleteById_unauthorizedUser_throwsPermissionDenied() {
		when(documentRepository.findById(DOCUMENT_ID)).thenReturn(Optional.of(document));
		when(documentRepository.findClassByDocumentId(DOCUMENT_ID)).thenReturn(Optional.of(clazz));
		when(documentRepository.findDirectoryByDocumentId(DOCUMENT_ID)).thenReturn(Optional.of(directory));
		when(classUserRepository.findByClazz_IdAndUser_Id(CLASS_ID, OTHER_USER_ID))
				.thenReturn(Optional.empty());

		assertThatThrownBy(() -> documentService.deleteById(OTHER_USER_ID, DOCUMENT_ID))
				.isInstanceOf(GlobalException.class)
				.satisfies(ex -> assertThat(((GlobalException) ex).getCode())
						.isEqualTo(HttpStatus.FORBIDDEN.value()));

		verify(s3Service, never()).deleteClassFile(any(), any(), any());
		verify(documentRepository, never()).delete(any());
	}

	@Test
	void update_byMemberWithManageDocumentPermission_succeeds() {
		UpdateDocumentRequestDto request = UpdateDocumentRequestDto.builder()
				.title("Member Managed Title")
				.description("Member Managed Description")
				.build();
		ClassUser memberWithPermission = ClassUser.builder()
				.clazz(clazz)
				.user(User.create(OTHER_USER_ID))
				.role(ClassRole.CLASS_MEMBER)
				.permissions(List.of(ClassPermission.MANAGE_DOCUMENT))
				.build();
		DocumentResponseDto expectedDto = DocumentResponseDto.builder()
				.id(DOCUMENT_ID)
				.title("Member Managed Title")
				.description("Member Managed Description")
				.build();

		when(documentRepository.findById(DOCUMENT_ID)).thenReturn(Optional.of(document));
		when(documentRepository.findClassByDocumentId(DOCUMENT_ID)).thenReturn(Optional.of(clazz));
		when(classUserRepository.findByClazz_IdAndUser_Id(CLASS_ID, OTHER_USER_ID))
				.thenReturn(Optional.of(memberWithPermission));
		when(documentRepository.saveAndFlush(document)).thenReturn(document);
		when(documentRepository.getById(DOCUMENT_ID, OTHER_USER_ID)).thenReturn(Optional.of(expectedDto));

		DocumentResponseDto result = documentService.update(OTHER_USER_ID, DOCUMENT_ID, request);

		assertThat(result.getTitle()).isEqualTo("Member Managed Title");
		assertThat(result.getDescription()).isEqualTo("Member Managed Description");
		verify(documentRepository).saveAndFlush(document);
	}

	@Test
	void deleteById_byMemberWithManageDocumentPermission_succeeds() {
		ClassUser memberWithPermission = ClassUser.builder()
				.clazz(clazz)
				.user(User.create(OTHER_USER_ID))
				.role(ClassRole.CLASS_MEMBER)
				.permissions(List.of(ClassPermission.MANAGE_DOCUMENT))
				.build();

		when(documentRepository.findById(DOCUMENT_ID)).thenReturn(Optional.of(document));
		when(documentRepository.findClassByDocumentId(DOCUMENT_ID)).thenReturn(Optional.of(clazz));
		when(documentRepository.findDirectoryByDocumentId(DOCUMENT_ID)).thenReturn(Optional.of(directory));
		when(classUserRepository.findByClazz_IdAndUser_Id(CLASS_ID, OTHER_USER_ID))
				.thenReturn(Optional.of(memberWithPermission));

		documentService.deleteById(OTHER_USER_ID, DOCUMENT_ID);

		verify(s3Service).deleteClassFile(CLASS_ID, "lecture-notes", "doc-uuid.pdf");
		verify(documentRepository).delete(document);
	}

}
