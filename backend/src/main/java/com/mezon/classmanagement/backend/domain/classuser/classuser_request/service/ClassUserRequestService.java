package com.mezon.classmanagement.backend.domain.classuser.classuser_request.service;

import com.mezon.classmanagement.backend.common.security.AdministrationAudit;
import com.mezon.classmanagement.backend.common.security.TokenSecurity;

import org.springframework.security.access.prepost.PreAuthorize;
import com.mezon.classmanagement.backend.common.exception.entity.GlobalException;
import com.mezon.classmanagement.backend.common.exception.message.ClassExceptionMessage;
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
	@PreAuthorize("@TokenSecurity.isSelf(#creatorUserId)")
	public void create(
			Long classId,
			Long creatorUserId,
			CreateClassUserRequestRequestDto createClassUserRequestRequestDto
	) {
		TokenSecurity.requireSelf(creatorUserId);
		classUserService.lockClass(classId);
		classUserService.throwIfExistsByClassIdAndUserId(classId, creatorUserId);
		throwIfExistsByClassIdAndCreatorUserIdAndStatus(classId, creatorUserId, ClassUserRequest.Status.PENDING);

		Class clazz = Class.create(classId);
		User user = User.create(creatorUserId);

		ClassUserRequest classUserRequest = classUserRequestMapper.toClassUserRequest(createClassUserRequestRequestDto);
		classUserRequest.setClazz(clazz);
		classUserRequest.setCreator(user);

		save(classUserRequest);
	}

	@RequireClassSecurity
	@Transactional
	@PreAuthorize("@TokenSecurity.isSelf(#actorUserId) and @ClassSecurity.manageMember(#classId)")
	public ClassUserRequestIdResponseDto approve(
			Long classId,
			Long actorUserId,
			Long classUserRequestId
	) {
		classUserService.lockClass(classId);
		classUserService.requireMemberManager(classId, actorUserId);
		ClassUserRequest classUserRequest = findByClassIdAndClassUserRequestIdOrThrow(classId, classUserRequestId);
		if (classUserRequest.getCreator() == null || classUserRequest.getCreator().getId() == null) {
			throw new GlobalException(GlobalException.Type.INVALID_REQUEST, ClassExceptionMessage.USER_NOT_FOUND);
		}

		classUserService.createClassUser(
				classId,
				CreateClassUserRequestDto.builder()
						.userId(classUserRequest.getCreator().getId())
						.build(),
				ClassRole.CLASS_MEMBER,
				actorUserId
		);

		return new ClassUserRequestIdResponseDto(
				classUserRequest.getId()
		);
	}

	@RequireClassSecurity
	@Transactional
	@PreAuthorize("@TokenSecurity.isSelf(#actorUserId) and @ClassSecurity.manageMember(#classId)")
	public ClassUserRequestIdResponseDto reject(
			Long classId,
			Long actorUserId,
			Long classUserRequestId
	) {
		classUserService.lockClass(classId);
		classUserService.requireMemberManager(classId, actorUserId);
		ClassUserRequest classUserRequest = findByClassIdAndClassUserRequestIdOrThrow(classId, classUserRequestId);

		User user = User.create(actorUserId);

		classUserRequest.setStatus(ClassUserRequest.Status.REJECTED);
		AdministrationAudit.record("request.reject", classId, classUserRequestId);
		classUserRequest.setActor(user);
		classUserRequest.setActedAt(Instant.now());

		ClassUserRequest responseClassUserRequest = save(classUserRequest);

		return new ClassUserRequestIdResponseDto(
				responseClassUserRequest.getId()
		);
	}

	@Transactional
	@PreAuthorize("@TokenSecurity.isSelf(#actorUserId)")
	public ClassUserRequestIdResponseDto cancel(
			Long classId,
			Long actorUserId,
			Long classUserRequestId
	) {
		TokenSecurity.requireSelf(actorUserId);
		classUserService.lockClass(classId);
		ClassUserRequest classUserRequest = findByClassIdAndCreatorUserIdAndClassUserRequestIdOrThrow(classId, actorUserId, classUserRequestId);

		User user = User.create(actorUserId);

		classUserRequest.setStatus(ClassUserRequest.Status.CANCELLED);
		classUserRequest.setActor(user);
		classUserRequest.setActedAt(Instant.now());

		ClassUserRequest responseClassUserRequest = save(classUserRequest);

		return new ClassUserRequestIdResponseDto(
				responseClassUserRequest.getId()
		);
	}

	@RequireClassSecurity
	@Transactional(readOnly = true)
	@PreAuthorize("@ClassSecurity.manageMember(#classId)")
	public List<ClassUserRequestDetailProjection> getListByClass(Long classId) {
		return classUserRequestRepository.getByClazz_IdOrderByCreatedAtDesc(classId);
	}

	@Transactional(readOnly = true)
	@PreAuthorize("@TokenSecurity.isSelf(#creatorUserId)")
	public List<ClassUserRequestDetailProjection> getListByCreator(Long creatorUserId) {
		return classUserRequestRepository.findByCreator(creatorUserId, null);
	}

	@Transactional(readOnly = true)
	@PreAuthorize("@TokenSecurity.isSelf(#creatorUserId)")
	public List<ClassUserRequestDetailProjection> getListByCreator(Long creatorUserId, Long classId) {
		return classUserRequestRepository.findByCreator(creatorUserId, classId);
	}

	private ClassUserRequest save(ClassUserRequest classUserRequest) {
		return classUserRequestRepository.save(classUserRequest);
	}

	private ClassUserRequest findByClassIdAndClassUserRequestIdOrThrow(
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

	private ClassUserRequest findByClassIdAndCreatorUserIdAndClassUserRequestIdOrThrow(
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
			throw new GlobalException(GlobalException.Type.NOT_EXISTS, ClassExceptionMessage.JOIN_REQUEST_NOT_FOUND);
		}
	}

	private void throwIfNotPending(ClassUserRequest classUserRequest) {
		if (classUserRequest.getStatus() != ClassUserRequest.Status.PENDING) {
			throw new GlobalException(GlobalException.Type.INVALID_REQUEST, ClassExceptionMessage.REQUEST_NOT_PENDING);
		}
	}

	private void throwIfExistsByClassIdAndCreatorUserIdAndStatus(
			Long classId,
			Long creatorUserId,
			ClassUserRequest.Status status
	) {
		if (classUserRequestRepository.existsByClazz_IdAndCreator_IdAndStatus(classId, creatorUserId, status)) {
			throw new GlobalException(GlobalException.Type.ALREADY_EXISTS, ClassExceptionMessage.JOIN_REQUEST_EXISTS);
		}
	}

}
