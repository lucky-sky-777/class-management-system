package com.mezon.classmanagement.backend.domain.classuser.classuser_request.service;

import com.mezon.classmanagement.backend.common.exception.entity.GlobalException;
import com.mezon.classmanagement.backend.common.security.annotation.RequireClassSecurity;
import com.mezon.classmanagement.backend.common.security.authority.ClassRole;
import com.mezon.classmanagement.backend.domain.auth.entity.User;
import com.mezon.classmanagement.backend.domain.classuser.classuser_request.dto.ClassUserRequestIdResponseDto;
import com.mezon.classmanagement.backend.domain.classuser.classuser_request.dto.CreateClassUserRequestRequestDto;
import com.mezon.classmanagement.backend.domain.classuser.classuser_request.entity.ClassUserRequest;
import com.mezon.classmanagement.backend.domain.classuser.classuser_request.mapper.ClassUserRequestMapper;
import com.mezon.classmanagement.backend.domain.classuser.classuser_request.projection.ClassUserRequestDetailProjection;
import com.mezon.classmanagement.backend.domain.classuser.classuser_request.repository.ClassUserRequestRepository;
import com.mezon.classmanagement.backend.domain.classuser.dto.CreateClassUserRequestDto;
import com.mezon.classmanagement.backend.domain.classuser.service.ClassUserService;
import com.mezon.classmanagement.backend.domain.clazz.entity.Class;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;

@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
@RequiredArgsConstructor
@Service
public class ClassUserRequestService {

	/**
	 * Repository
	 */

	ClassUserRequestRepository classUserRequestRepository;

	/**
	 * Mapper
	 */

	ClassUserRequestMapper classUserRequestMapper;

	/**
	 * Service
	 */

	ClassUserService classUserService;

	@Transactional
	public void create(
			Long classId,
			Long creatorUserId,
			CreateClassUserRequestRequestDto request
	) {
		classUserService.lockClass(classId);
		classUserService.throwIfExistsByClassIdAndUserId(classId, creatorUserId);
		throwIfExistsByClassIdAndCreatorUserIdAndStatus(classId, creatorUserId, ClassUserRequest.Status.PENDING);

		Class clazz = Class.create(classId);
		User creator = User.create(creatorUserId);

		ClassUserRequest newClassUserRequest = classUserRequestMapper.toClassUserRequest(request);
		newClassUserRequest.setClazz(clazz);
		newClassUserRequest.setCreator(creator);

		save(newClassUserRequest);
	}

	@RequireClassSecurity
	@Transactional
	public ClassUserRequestIdResponseDto approve(
			Long classId,
			Long actorUserId,
			Long classUserRequestId
	) {
		classUserService.lockClass(classId);
		ClassUserRequest currentClassUserRequest = findByClassIdAndClassUserRequestIdOrThrow(classId, classUserRequestId);

		User actor = User.create(actorUserId);

		currentClassUserRequest.setStatus(ClassUserRequest.Status.APPROVED);
		currentClassUserRequest.setActor(actor);
		currentClassUserRequest.setActedAt(Instant.now());

		ClassUserRequest responseClassUserRequest = save(currentClassUserRequest);

		classUserService.createClassUser(classId, CreateClassUserRequestDto.builder()
				.userId(currentClassUserRequest.getCreator().getId()).build(), ClassRole.CLASS_MEMBER);

		return new ClassUserRequestIdResponseDto(
				responseClassUserRequest.getId()
		);
	}

	@RequireClassSecurity
	@Transactional
	public ClassUserRequestIdResponseDto reject(
			Long classId,
			Long actorUserId,
			Long classUserRequestId
	) {
		classUserService.lockClass(classId);
		ClassUserRequest currentClassUserRequest = findByClassIdAndClassUserRequestIdOrThrow(classId, classUserRequestId);

		User actor = User.create(actorUserId);

		currentClassUserRequest.setStatus(ClassUserRequest.Status.REJECTED);
		currentClassUserRequest.setActor(actor);
		currentClassUserRequest.setActedAt(Instant.now());

		ClassUserRequest responseClassUserRequest = save(currentClassUserRequest);

		return new ClassUserRequestIdResponseDto(
				responseClassUserRequest.getId()
		);
	}

	@Transactional
	public ClassUserRequestIdResponseDto cancel(
			Long classId,
			Long actorUserId,
			Long classUserRequestId
	) {
		classUserService.lockClass(classId);
		ClassUserRequest currentClassUserRequest = findByClassIdAndCreatorUserIdAndClassUserRequestIdOrThrow(classId, actorUserId, classUserRequestId);

		User actor = User.create(actorUserId);

		currentClassUserRequest.setStatus(ClassUserRequest.Status.CANCELLED);
		currentClassUserRequest.setActor(actor);
		currentClassUserRequest.setActedAt(Instant.now());

		ClassUserRequest responseClassUserRequest = save(currentClassUserRequest);

		return new ClassUserRequestIdResponseDto(
				responseClassUserRequest.getId()
		);
	}

	@RequireClassSecurity
	@Transactional(readOnly = true)
	public List<ClassUserRequestDetailProjection> getListByClass(Long classId) {
		return getListByClassId(classId);
	}

	@Transactional(readOnly = true)
	public List<ClassUserRequestDetailProjection> getListByCreator(Long creatorUserId) {
		return getListByCreatorUserId(creatorUserId);
	}

	/**
	 * Action
	 */

	@Transactional
	public ClassUserRequest save(ClassUserRequest classUserRequest) {
		return classUserRequestRepository.save(classUserRequest);
	}

	/**
	 * Find
	 */

	@Transactional(readOnly = true)
	public List<ClassUserRequestDetailProjection> getListByClassId(Long classId) {
		return classUserRequestRepository
				.getByClazz_IdOrderByCreatedAtDesc(classId);
	}

	@Transactional(readOnly = true)
	public List<ClassUserRequestDetailProjection> getListByCreatorUserId(Long creatorUserId) {
		return classUserRequestRepository
				.findByCreator(creatorUserId, null);
	}

	@Transactional(readOnly = true)
	public List<ClassUserRequestDetailProjection> getListByCreator(Long creatorUserId, Long classId) {
		return classUserRequestRepository.findByCreator(creatorUserId, classId);
	}

	@Transactional(readOnly = true)
	public ClassUserRequest findByClassIdAndClassUserRequestIdOrThrow(
			Long classId,
			Long classUserRequestId
	) {
		List<ClassUserRequest> classUserRequestList = classUserRequestRepository
				.findByClazz_IdAndId(classId, classUserRequestId);
		throwIfEmptyList(classUserRequestList);

		ClassUserRequest classUserRequest = classUserRequestList.getFirst();
		throwIfNotPending(classUserRequest);

		return classUserRequest;
	}

	@Transactional(readOnly = true)
	public ClassUserRequest findByClassIdAndCreatorUserIdAndClassUserRequestIdOrThrow(
			Long classId,
			Long creatorUserId,
			Long classUserRequestId
	) {
		List<ClassUserRequest> classUserRequestList = classUserRequestRepository
				.findByClazz_IdAndCreator_IdAndId(classId, creatorUserId, classUserRequestId);
		throwIfEmptyList(classUserRequestList);

		ClassUserRequest classUserRequest = classUserRequestList.getFirst();
		throwIfNotPending(classUserRequest);

		return classUserRequest;
	}

	private void throwIfEmptyList(List<ClassUserRequest> classUserRequestList) {
		if (classUserRequestList.isEmpty()) {
			throw new GlobalException(GlobalException.Type.NOT_EXISTS, "Join class request not found");
		}
	}

	private void throwIfNotPending(ClassUserRequest classUserRequest) {
		if (!isPending(classUserRequest.getStatus())) {
			throw new GlobalException(GlobalException.Type.INVALID_REQUEST, "Not a pending request");
		}
	}

	/**
	 * Exists
	 */

	@Transactional(readOnly = true)
	public boolean existsByClassIdAndCreatorUserIdAndStatus(
			Long classId,
			Long creatorUserId,
			ClassUserRequest.Status status
	) {
		return classUserRequestRepository.existsByClazz_IdAndCreator_IdAndStatus(classId, creatorUserId, status);
	}

	@Transactional(readOnly = true)
	public void throwIfExistsByClassIdAndCreatorUserIdAndStatus(
			Long classId,
			Long creatorUserId,
			ClassUserRequest.Status status
	) {
		if (existsByClassIdAndCreatorUserIdAndStatus(classId, creatorUserId, status)) {
			throw new GlobalException(GlobalException.Type.ALREADY_EXISTS, "Join class request exists");
		}
	}

	/**
	 * Validate
	 */

	public boolean isPending(ClassUserRequest.Status status) {
		return ClassUserRequest.Status.PENDING == status;
	}

}
