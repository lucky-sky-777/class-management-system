package com.mezon.classmanagement.backend.domain.directory.service;

import com.mezon.classmanagement.backend.common.exception.entity.GlobalException;
import com.mezon.classmanagement.backend.common.exception.message.DirectoryExceptionMessage;
import com.mezon.classmanagement.backend.common.security.authority.ClassPermission;
import com.mezon.classmanagement.backend.common.security.ClassAccessPolicy;
import com.mezon.classmanagement.backend.domain.classuser.projection.ClassUserAccessProjection;
import java.util.HashSet;
import com.mezon.classmanagement.backend.common.util.SlugGenerator;
import com.mezon.classmanagement.backend.domain.auth.entity.User;
import com.mezon.classmanagement.backend.domain.classuser.repository.ClassUserRepository;
import com.mezon.classmanagement.backend.domain.clazz.entity.Class;
import com.mezon.classmanagement.backend.domain.clazz.repository.ClassRepository;
import com.mezon.classmanagement.backend.domain.directory.document.service.DirectoryDocumentService;
import com.mezon.classmanagement.backend.domain.directory.dto.CreateDirectoryRequestDto;
import com.mezon.classmanagement.backend.domain.directory.dto.DirectoryResponseDto;
import com.mezon.classmanagement.backend.domain.directory.dto.UpdateDirectoryRequestDto;
import com.mezon.classmanagement.backend.domain.directory.entity.Directory;
import com.mezon.classmanagement.backend.domain.directory.mapper.DirectoryMapper;
import com.mezon.classmanagement.backend.domain.directory.projection.DirectoryAccessProjection;
import com.mezon.classmanagement.backend.domain.directory.projection.DirectoryDetailProjection;
import com.mezon.classmanagement.backend.domain.directory.projection.DirectorySlugProjection;
import com.mezon.classmanagement.backend.domain.directory.repository.DirectoryRepository;
import com.mezon.classmanagement.backend.domain.document.projection.DocumentCreatorProjection;
import com.mezon.classmanagement.backend.domain.document.repository.DocumentRepository;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.security.access.prepost.PreAuthorize;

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

	ClassRepository classRepository;

	public record DirectoryCreatedEvent(Long classId, String directorySlug) {
	}

	public record DirectoryRenamedEvent(Long classId, String oldDirectorySlug, String newDirectorySlug) {
	}

	public record DirectoryDeletedEvent(Long classId, String directorySlug) {
	}

	@Transactional
	@PreAuthorize("@TokenSecurity.isSelf(#creatorUserId) and @ClassSecurity.manageDirectory(#classId)")
	public DirectoryResponseDto create(
			Long classId,
			Long creatorUserId,
			CreateDirectoryRequestDto createDirectoryRequestDto
	) {
		classRepository.findLockedById(classId);
		var access = classUserRepository.findAccessByClazz_IdAndUser_Id(classId, creatorUserId).orElse(null);
		if (!ClassAccessPolicy.grants(access, ClassPermission.MANAGE_DIRECTORY)) {
			throw new GlobalException(GlobalException.Type.PERMISSION_DENIED, DirectoryExceptionMessage.ACCESS_DENIED);
		}
		String slug = SlugGenerator.generate(createDirectoryRequestDto.getName());

		lockClassIdSlug(classId, slug);

		throwIfExistsByClassIdAndSlug(classId, slug);

		Directory directory = directoryMapper.toDirectory(createDirectoryRequestDto);

		Class clazz = Class.create(classId);
		User user = User.create(creatorUserId);

		directory.setClazz(clazz);
		directory.setCreator(user);

		Directory responseDirectory = save(directory);

		applicationEventPublisher.publishEvent(
				new DirectoryCreatedEvent(
						responseDirectory.getClazz().getId(),
						responseDirectory.getSlug()
				)
		);

		return directoryMapper.toDirectoryResponseDto(responseDirectory);
	}

	@Transactional
	@PreAuthorize("@TokenSecurity.isSelf(#clientUserId)")
	public DirectoryResponseDto update(
			Long classId,
			Long directoryId,
			Long clientUserId,
			UpdateDirectoryRequestDto updateDirectoryRequestDto
	) {
		if (updateDirectoryRequestDto == null || updateDirectoryRequestDto.getName() == null || updateDirectoryRequestDto.getName().isBlank()) {
			throw new GlobalException(
					GlobalException.Type.INVALID_REQUEST,
					DirectoryExceptionMessage.BLANK_NAME
			);
		}

		String newName = updateDirectoryRequestDto.getName().trim();
		classRepository.findLockedById(classId);
		Directory directory = findByClassIdAndIdOrThrow(classId, directoryId);
		ensureCanManageDirectory(classId, clientUserId, directory);

		String oldSlug = directory.getSlug();
		String newSlug = SlugGenerator.generate(newName);

		if (!newSlug.equals(oldSlug)) {
			lockClassIdSlug(classId, newSlug);
			if (directoryRepository.existsByClazz_IdAndSlugAndIdNot(classId, newSlug, directoryId)) {
				throw new GlobalException(
						GlobalException.Type.ALREADY_EXISTS,
						DirectoryExceptionMessage.ALREADY_EXISTS
				);
			}
		}

		if (!newName.equals(directory.getName())
				&& directoryRepository.existsByClazz_IdAndNameAndIdNot(classId, newName, directoryId)) {
			throw new GlobalException(
					GlobalException.Type.ALREADY_EXISTS,
					DirectoryExceptionMessage.ALREADY_EXISTS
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
	@PreAuthorize("@TokenSecurity.isSelf(#clientUserId)")
	public void delete(
			Long classId,
			Long directoryId,
			Long clientUserId
	) {
		classRepository.findLockedById(classId);
		Directory directory = findByClassIdAndIdOrThrow(classId, directoryId);
		var access = ensureCanManageDirectory(classId, clientUserId, directory);

		List<Long> documentIdList = directoryDocumentService.getDocumentIdListByDirectoryId(directoryId);
		if (!documentIdList.isEmpty()) {
			if (!ClassAccessPolicy.isAdmin(access)) {
				if (!ClassAccessPolicy.grants(access, ClassPermission.MANAGE_DOCUMENT)) {
					if (!new HashSet<>(documentRepository.getDocumentIdListByCreatorAndClassAndDirectory(
							clientUserId, classId, directoryId)).containsAll(documentIdList)) {
						throw new GlobalException(GlobalException.Type.PERMISSION_DENIED, DirectoryExceptionMessage.ACCESS_DENIED);
					}
				} else {
					Long ownerId = classRepository.findOwnerIdById(classId).orElse(null);
					var adminIds = new HashSet<>(classUserRepository.findAdminUserIdsByClazz_Id(classId));
					List<DocumentCreatorProjection> creators = documentRepository.findCreatorsByClassAndDirectoryAndIdIn(
							classId, directoryId, documentIdList);
					var allowedIds = new HashSet<Long>();
					for (DocumentCreatorProjection item : creators) {
						Long docCreatorId = item.getCreatorUserId();
						boolean creatorElevated = (ownerId != null && ownerId.equals(docCreatorId))
								|| (docCreatorId != null && adminIds.contains(docCreatorId));
						if (ClassAccessPolicy.canManageItem(access, clientUserId, docCreatorId, creatorElevated, ClassPermission.MANAGE_DOCUMENT)) {
							allowedIds.add(item.getId());
						}
					}
					if (!allowedIds.containsAll(documentIdList)) {
						throw new GlobalException(GlobalException.Type.PERMISSION_DENIED, DirectoryExceptionMessage.ACCESS_DENIED);
					}
				}
			}
			documentRepository.deleteAllByIdInBatch(documentIdList);
		}

		directoryRepository.delete(directory);

		applicationEventPublisher.publishEvent(
				new DirectoryDeletedEvent(classId, directory.getSlug())
		);
	}

	private ClassUserAccessProjection ensureCanManageDirectory(
			Long classId,
			Long clientUserId,
			Directory directory
	) {
		var access = classUserRepository.findAccessByClazz_IdAndUser_Id(classId, clientUserId).orElse(null);
		Long creator = directory.getCreator() == null ? null : directory.getCreator().getId();
		boolean allowed;
		if (ClassAccessPolicy.isAdmin(access) || (clientUserId != null && clientUserId.equals(creator))) {
			allowed = ClassAccessPolicy.canManageItem(access, clientUserId, creator, false, ClassPermission.MANAGE_DIRECTORY);
		} else {
			var creatorAccess = creator == null ? null
					: classUserRepository.findAccessByClazz_IdAndUser_Id(classId, creator).orElse(null);
			Long ownerId = classRepository.findOwnerIdById(classId).orElse(null);
			allowed = ClassAccessPolicy.canManageItem(access, clientUserId, creator, creatorAccess, ownerId, ClassPermission.MANAGE_DIRECTORY);
		}
		if (!allowed) {
			throw new GlobalException(GlobalException.Type.PERMISSION_DENIED, DirectoryExceptionMessage.ACCESS_DENIED);
		}
		return access;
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
	@PreAuthorize("@ClassSecurity.canViewClass(#classId)")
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
					DirectoryExceptionMessage.MISSING_IN_CLASS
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
								DirectoryExceptionMessage.DIRECTORY_NOT_EXISTS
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
								DirectoryExceptionMessage.DIRECTORY_NOT_EXISTS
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
								DirectoryExceptionMessage.DIRECTORY_NOT_EXISTS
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
								DirectoryExceptionMessage.DIRECTORY_NOT_EXISTS
						)
				);
	}

	@Transactional(readOnly = true)
	public void throwIfNotExistsById(Long id) {
		if (!existsById(id)) {
			throw new GlobalException(
					GlobalException.Type.NOT_EXISTS,
					DirectoryExceptionMessage.DIRECTORY_NOT_EXISTS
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
					DirectoryExceptionMessage.ALREADY_EXISTS
			);
		}
	}

	@Transactional
	public Directory save(Directory directory) {
		return directoryRepository.save(directory);
	}

}
