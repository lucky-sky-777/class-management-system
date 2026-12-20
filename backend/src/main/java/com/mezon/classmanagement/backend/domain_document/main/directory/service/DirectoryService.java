package com.mezon.classmanagement.backend.domain_document.main.directory.service;

import com.mezon.classmanagement.backend.common.exeption.entity.GlobalException;
import com.mezon.classmanagement.backend.common.security.authority.ClassPermission;
import com.mezon.classmanagement.backend.common.security.authority.ClassRole;
import com.mezon.classmanagement.backend.common.util.FileUtils;
import com.mezon.classmanagement.backend.common.util.SlugGenerator;
import com.mezon.classmanagement.backend.config.s3.S3Config;
import com.mezon.classmanagement.backend.domain.auth.entity.User;
import com.mezon.classmanagement.backend.domain.classuser.repository.ClassUserRepository;
import com.mezon.classmanagement.backend.domain.clazz.entity.Class;
import com.mezon.classmanagement.backend.domain_document.component.s3.service.S3Service;
import com.mezon.classmanagement.backend.domain_document.main.directory.dto.CreateDirectoryRequestDto;
import com.mezon.classmanagement.backend.domain_document.main.directory.dto.DirectoryResponseDto;
import com.mezon.classmanagement.backend.domain_document.main.directory.dto.UpdateDirectoryRequestDto;
import com.mezon.classmanagement.backend.domain_document.main.directory.entity.Directory;
import com.mezon.classmanagement.backend.domain_document.main.directory.mapper.DirectoryMapper;
import com.mezon.classmanagement.backend.domain_document.main.directory.projection.DirectoryAccessProjection;
import com.mezon.classmanagement.backend.domain_document.main.directory.projection.DirectoryDetailProjection;
import com.mezon.classmanagement.backend.domain_document.main.directory.projection.DirectorySlugProjection;
import com.mezon.classmanagement.backend.domain_document.main.directory.repository.DirectoryRepository;
import com.mezon.classmanagement.backend.domain_document.main.directory_document.service.DirectoryDocumentService;
import com.mezon.classmanagement.backend.domain_document.main.document.repository.DocumentRepository;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Component;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;

import java.util.List;

@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
@RequiredArgsConstructor
@Service
public class DirectoryService {

	DirectoryRepository directoryRepository;

	DirectoryMapper directoryMapper;

	ApplicationEventPublisher applicationEventPublisher;

	DirectoryDocumentService directoryDocumentService;

	DocumentRepository documentRepository;

	ClassUserRepository classUserRepository;

	public record DirectoryCreatedEvent(Long classId, String directorySlug) {
	}

	public record DirectoryRenamedEvent(Long classId, String oldDirectorySlug, String newDirectorySlug) {
	}

	public record DirectoryDeletedEvent(Long classId, String directorySlug) {
	}

	@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
	@RequiredArgsConstructor
	@Component
	public static class DirectoryEventListener {

		S3Service s3Service;

		@TransactionalEventListener(phase = TransactionPhase.BEFORE_COMMIT)
		public void handleDirectoryCreated(DirectoryCreatedEvent event) {
			s3Service.createDirectory(
					S3Config.Bucket.ROOT,
					FileUtils.buildPath(
							S3Config.Directory.UPLOAD_CLASS,
							Long.toString(event.classId),
							event.directorySlug
					)
			);
		}

		@TransactionalEventListener(phase = TransactionPhase.BEFORE_COMMIT)
		public void handleDirectoryRenamed(DirectoryRenamedEvent event) {
			s3Service.renameDirectory(
					S3Config.Bucket.ROOT,
					FileUtils.buildPath(
							S3Config.Directory.UPLOAD_CLASS,
							Long.toString(event.classId),
							event.oldDirectorySlug
					),
					FileUtils.buildPath(
							S3Config.Directory.UPLOAD_CLASS,
							Long.toString(event.classId),
							event.newDirectorySlug
					)
			);
		}

		@TransactionalEventListener(phase = TransactionPhase.BEFORE_COMMIT)
		public void handleDirectoryDeleted(DirectoryDeletedEvent event) {
			s3Service.deleteDirectory(
					S3Config.Bucket.ROOT,
					FileUtils.buildPath(
							S3Config.Directory.UPLOAD_CLASS,
							Long.toString(event.classId),
							event.directorySlug
					)
			);
		}

	}

	@Transactional
	public DirectoryResponseDto create(
			Long classId,
			Long creatorUserId,
			CreateDirectoryRequestDto request
	) {
		String slug = SlugGenerator.generate(request.getName());

		lockClassIdSlug(classId, slug);

		throwIfExistsByClassIdAndSlug(classId, slug);

		Directory newDirectory = directoryMapper.toDirectory(request);

		Class clazz = Class.create(classId);
		User creator = User.create(creatorUserId);

		newDirectory.setClazz(clazz);
		newDirectory.setCreator(creator);

		Directory responseDirectory = save(newDirectory);

		applicationEventPublisher.publishEvent(
				new DirectoryCreatedEvent(
						responseDirectory.getClazz().getId(),
						responseDirectory.getSlug()
				)
		);

		return directoryMapper.toDirectoryResponseDto(responseDirectory);
	}

	@Transactional
	public DirectoryResponseDto update(
			Long classId,
			Long directoryId,
			Long clientUserId,
			UpdateDirectoryRequestDto request
	) {
		if (request == null || request.getName() == null || request.getName().isBlank()) {
			throw new GlobalException(
					GlobalException.Type.INVALID_REQUEST,
					"Tên thư mục không được để trống"
			);
		}

		String newName = request.getName().trim();
		Directory directory = findByClassIdAndIdOrThrow(classId, directoryId);
		ensureCanManageDirectory(classId, clientUserId, directory);

		String oldSlug = directory.getSlug();
		String newSlug = SlugGenerator.generate(newName);

		if (!newSlug.equals(oldSlug)) {
			lockClassIdSlug(classId, newSlug);
			if (directoryRepository.existsByClazz_IdAndSlugAndIdNot(classId, newSlug, directoryId)) {
				throw new GlobalException(
						GlobalException.Type.ALREADY_EXISTS,
						"Directory already exists"
				);
			}
		}

		if (!newName.equals(directory.getName())
				&& directoryRepository.existsByClazz_IdAndNameAndIdNot(classId, newName, directoryId)) {
			throw new GlobalException(
					GlobalException.Type.ALREADY_EXISTS,
					"Directory already exists"
			);
		}

		directory.setName(newName);
		directory.setSlug(newSlug);

		Directory saved = save(directory);

		if (!newSlug.equals(oldSlug)) {
			applicationEventPublisher.publishEvent(
					new DirectoryRenamedEvent(classId, oldSlug, newSlug)
			);
		}

		return directoryMapper.toDirectoryResponseDto(saved);
	}

	@Transactional
	public void delete(
			Long classId,
			Long directoryId,
			Long clientUserId
	) {
		Directory directory = findByClassIdAndIdOrThrow(classId, directoryId);
		ensureCanManageDirectory(classId, clientUserId, directory);

		List<Long> documentIdList = directoryDocumentService.getDocumentIdListByDirectoryId(directoryId);
		if (!documentIdList.isEmpty()) {
			documentRepository.deleteAllByIdInBatch(documentIdList);
		}

		directoryRepository.delete(directory);

		applicationEventPublisher.publishEvent(
				new DirectoryDeletedEvent(classId, directory.getSlug())
		);
	}

	private void ensureCanManageDirectory(
			Long classId,
			Long clientUserId,
			Directory directory
	) {
		boolean isCreator = directory.getCreator() != null
				&& directory.getCreator().getId().equals(clientUserId);
		if (isCreator) {
			return;
		}

		boolean hasManagePermission = classUserRepository.findAccessByClazz_IdAndUser_Id(classId, clientUserId)
				.map(cu -> ClassRole.CLASS_ADMIN == cu.getRole()
						|| (cu.getPermissions() != null && cu.getPermissions().contains(ClassPermission.MANAGE_DIRECTORY)))
				.orElse(false);
		if (!hasManagePermission) {
			throw new GlobalException(
					GlobalException.Type.PERMISSION_DENIED,
					"Bạn không có quyền thao tác với thư mục này"
			);
		}
	}

	@Transactional
	public void lockSlug(String slug) {
		directoryRepository.lockSlug(slug);
	}

	@Transactional
	public void lockClassIdSlug(Long classId, String slug) {
		directoryRepository.lockClassIdAndSlug(classId, slug);
	}

	@Transactional(readOnly = true)
	public List<DirectoryDetailProjection> getList(Long classId) {
		return getByClassId(classId);
	}

	@Transactional(readOnly = true)
	public boolean existsById(Long id) {
		return directoryRepository.existsById(id);
	}

	@Transactional(readOnly = true)
	public boolean existsByClassIdAndId(Long classId, Long id) {
		return directoryRepository.existsByClazz_IdAndId(classId, id);
	}

	@Transactional
	public void throwIfNotExistsByClassIdAndId(Long classId, Long id) {
		if (!existsByClassIdAndId(classId, id)) {
			throw new GlobalException(
					GlobalException.Type.NOT_EXISTS,
					"Directory not exists in class"
			);
		}
	}

	@Transactional
	public Directory findByClassIdAndIdOrThrow(Long classId, Long id) {
		return directoryRepository
				.findByClazz_IdAndId(classId, id)
				.orElseThrow(() ->
						new GlobalException(
								GlobalException.Type.NOT_EXISTS,
								"Directory not exists"
						)
				);
	}

	@Transactional(readOnly = true)
	public DirectoryAccessProjection findAccessByClassIdAndIdOrThrow(Long classId, Long id) {
		return directoryRepository
				.findAccessByClazz_IdAndId(classId, id)
				.orElseThrow(() ->
						new GlobalException(
								GlobalException.Type.NOT_EXISTS,
								"Directory not exists"
						)
				);
	}

	@Transactional(readOnly = true)
	public DirectorySlugProjection findSlugByIdOrThrow(Long id) {
		return directoryRepository
				.findSlugById(id)
				.orElseThrow(() ->
						new GlobalException(
								GlobalException.Type.NOT_EXISTS,
								"Directory not exists"
						)
				);
	}

	@Transactional(readOnly = true)
	public Directory findByIdOrThrow(Long id) {
		return directoryRepository
				.findById(id)
				.orElseThrow(() ->
						new GlobalException(
								GlobalException.Type.NOT_EXISTS,
								"Directory not exists"
						)
				);
	}

	@Transactional(readOnly = true)
	public void throwIfNotExistsById(Long id) {
		if (!existsById(id)) {
			throw new GlobalException(
					GlobalException.Type.NOT_EXISTS,
					"Directory not exists"
			);
		}
	}

	@Transactional(readOnly = true)
	public List<DirectoryDetailProjection> getByClassId(Long classId) {
		return directoryRepository.getByClazz_Id(classId);
	}

	@Transactional(readOnly = true)
	public boolean existsBySlug(String slug) {
		return directoryRepository.existsBySlug(slug);
	}

	@Transactional(readOnly = true)
	public boolean existsByClassIdAndSlug(Long classId, String slug) {
		return directoryRepository.existsByClazz_IdAndSlug(classId, slug);
	}

	@Transactional(readOnly = true)
	public void throwIfExistsByClassIdAndSlug(Long classId, String slug) {
		if (existsByClassIdAndSlug(classId, slug)) {
			throw new GlobalException(
					GlobalException.Type.NOT_EXISTS,
					"Directory already exists"
			);
		}
	}

	@Transactional
	public Directory save(Directory directory) {
		return directoryRepository.save(directory);
	}

}