package com.mezon.classmanagement.backend.domain.clazz.service;

import com.mezon.classmanagement.backend.common.constant.WarningConstant;
import com.mezon.classmanagement.backend.common.exception.entity.GlobalException;
import com.mezon.classmanagement.backend.common.security.annotation.RequireClassSecurity;
import com.mezon.classmanagement.backend.common.security.authority.ClassRole;
import com.mezon.classmanagement.backend.domain.auth.entity.User;
import com.mezon.classmanagement.backend.domain.auth.service.UserService;
import com.mezon.classmanagement.backend.domain.classuser.classuser_request.dto.CreateClassUserRequestRequestDto;
import com.mezon.classmanagement.backend.domain.classuser.classuser_request.service.ClassUserRequestService;
import com.mezon.classmanagement.backend.domain.classuser.dto.ClassUserResponseDto;
import com.mezon.classmanagement.backend.domain.classuser.dto.CreateClassUserRequestDto;
import com.mezon.classmanagement.backend.domain.classuser.dto.response.CreateClassUserResponseDto;
import com.mezon.classmanagement.backend.domain.classuser.entity.ClassUser;
import com.mezon.classmanagement.backend.domain.classuser.service.ClassUserService;
import com.mezon.classmanagement.backend.domain.clazz.dto.ClassResponseDto;
import com.mezon.classmanagement.backend.domain.clazz.dto.class_privacy.ClassPrivacyResponseDto;
import com.mezon.classmanagement.backend.domain.clazz.dto.classid.ClassIdResponseDto;
import com.mezon.classmanagement.backend.domain.clazz.dto.createandupdate.CreateAndUpdateClassRequestDto;
import com.mezon.classmanagement.backend.domain.clazz.dto.join.JoinClassRequestDto;
import com.mezon.classmanagement.backend.domain.clazz.entity.Class;
import com.mezon.classmanagement.backend.domain.clazz.mapper.ClassMapper;
import com.mezon.classmanagement.backend.domain.clazz.projection.ClassBaseProjection;
import com.mezon.classmanagement.backend.domain.clazz.projection.ClassDetailProjection;
import com.mezon.classmanagement.backend.domain.clazz.projection.ClassIdAndPrivacyProjection;
import com.mezon.classmanagement.backend.domain.clazz.repository.ClassRepository;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Component;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;

import java.util.List;

@SuppressWarnings({WarningConstant.BOOLEAN_METHOD_IS_ALWAYS_INVERTED, WarningConstant.UNUSED})
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
@RequiredArgsConstructor
@Service
public class ClassService {

    /**
     * Repository
     */

    ClassRepository classRepository;

    /**
     * Mapper
     */

    ClassMapper classMapper;

    /**
     * Other services
     */

    UserService userService;
    ClassUserService classUserService;
    ClassUserRequestService classUserRequestService;

    ApplicationEventPublisher applicationEventPublisher;

    public record ClassCreatedEvent(Long classId, Long userId) {}

    @FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
    @RequiredArgsConstructor
    @Component
    public class ClassEventListener {

        @Transactional(propagation = Propagation.REQUIRES_NEW)
        @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
        public void handleClassCreated(ClassCreatedEvent event) {
            createClassUser(
                    event.classId(),
                    CreateClassUserRequestDto.builder()
                            .userId(event.userId())
                            .build(),
                    ClassRole.CLASS_ADMIN
            );
        }
    }

    @Transactional
    public ClassResponseDto createClass(Long clientUserId, CreateAndUpdateClassRequestDto request) {
        userService.throwIfNotExistsById(clientUserId);

        User owner = User.builder()
                .id(clientUserId)
                .build();

        Class newClass = classMapper.toClass(request);
        newClass.setOwner(owner);

        Class responseClass = save(newClass);

        applicationEventPublisher.publishEvent(
                new ClassCreatedEvent(
                        responseClass.getId(),
                        responseClass.getOwner().getId()
                )
        );

        return classMapper.toClassResponseDto(responseClass);
    }

    @RequireClassSecurity
    @Transactional
    public ClassResponseDto updateClass(Long classId, CreateAndUpdateClassRequestDto request) {
        Class currentClass = findByIdOrThrow(classId);

        classMapper.updateClassFromRequestDto(request, currentClass);

        Class responseClass = save(currentClass);

        return classMapper.toClassResponseDto(responseClass);
    }

    @RequireClassSecurity
    @Transactional
    public ClassIdResponseDto deleteClass(Long classId) {
        Class currentClass = findByIdOrThrow(classId);

        delete(currentClass);

        return ClassIdResponseDto.builder()
                .classId(currentClass.getId())
                .build();
    }

    @RequireClassSecurity
    @Transactional
    public ClassUserResponseDto createClassUser(
            Long classId,
            CreateClassUserRequestDto request,
            ClassRole role
    ) {
        Class currentClass = findByIdOrThrow(classId);

        return classUserService.createClassUser(classId, request, role);
    }

    @Transactional
    public CreateClassUserResponseDto joinClass(Long clientUserId, JoinClassRequestDto request) {
        ClassIdAndPrivacyProjection currentClass = findByCodeOrThrow(request.getClassCode());

        classUserService.throwIfExistsByClassIdAndUserId(currentClass.getId(), clientUserId);

        if (isPrivate(currentClass.getPrivacy())) {
            classUserRequestService.create(
                    currentClass.getId(),
                    clientUserId,
                    CreateClassUserRequestRequestDto.builder()
                            .message(request.getMessage())
                            .build()
            );

            return CreateClassUserResponseDto.builder()
                    .type(CreateClassUserResponseDto.Type.REQUESTED)
                    .build();
        }
        if (isPublic(currentClass.getPrivacy())) {
            ClassUserResponseDto response = createClassUser(
                    currentClass.getId(),
                    CreateClassUserRequestDto.builder()
                            .userId(clientUserId)
                            .build(),
                    ClassRole.CLASS_MEMBER
            );

            return CreateClassUserResponseDto.builder()
                    .type(CreateClassUserResponseDto.Type.JOINED)
                    .classId(response.getClassId())
                    .build();
        }

        throw new GlobalException(GlobalException.Type.INTERNAL_SERVER_ERROR, "Internal server error");
    }

    @RequireClassSecurity
    @Transactional
    public ClassIdResponseDto leaveClass(Long clientUserId, Long classId) {
        ClassUser currentClassUser = classUserService.findByClassIdAndUserIdOrThrow(classId, clientUserId);

        classUserService.delete(currentClassUser);

        return ClassIdResponseDto.builder()
                .classId(currentClassUser.getClazz().getId())
                .build();
    }

    @Transactional(readOnly = true)
    public List<ClassDetailProjection> getJoinedClasses(Long clientUserId) {
        userService.throwIfNotExistsById(clientUserId);

        return classRepository.getJoinedClasses(clientUserId);
    }

    @RequireClassSecurity
    @Transactional(readOnly = true)
    public ClassBaseProjection getClassData(Long classId) {
        return findDetailByIdOrThrow(classId);
    }

    @Transactional(readOnly = true)
    public ClassPrivacyResponseDto getPrivacy(Long classId) {
        ClassIdAndPrivacyProjection currentClass = findPrivacyByIdOrThrow(classId);

        return ClassPrivacyResponseDto.builder()
                .classId(currentClass.getId())
                .classPrivacy(currentClass.getPrivacy())
                .build();
    }

    /**
     * Action
     */

    @Transactional
    public Class save(Class clazz) {
        return classRepository.save(clazz);
    }

    @Transactional
    public void delete(Class clazz) {
        classRepository.delete(clazz);
    }

    /**
     * Find
     */

    @Transactional(readOnly = true)
    public Class findByIdOrThrow(Long id) {
		return classRepository
				.findById(id)
				.orElseThrow(() ->
                        new GlobalException(GlobalException.Type.NOT_EXISTS, "Class not found")
                );
    }

    @Transactional(readOnly = true)
    public ClassIdAndPrivacyProjection findPrivacyByIdOrThrow(Long id) {
        return classRepository
                .findPrivacyById(id)
                .orElseThrow(() ->
                        new GlobalException(GlobalException.Type.NOT_EXISTS, "Class not found")
                );
    }

    @Transactional(readOnly = true)
    public ClassBaseProjection findDetailByIdOrThrow(Long id) {
        return classRepository
                .findDetailById(id)
                .orElseThrow(() ->
                        new GlobalException(GlobalException.Type.NOT_EXISTS, "Class not found")
                );
    }

    @Transactional(readOnly = true)
    public ClassIdAndPrivacyProjection findByCodeOrThrow(String code) {
        return classRepository
                .findByCode(code)
                .orElseThrow(() ->
                        new GlobalException(GlobalException.Type.NOT_EXISTS, "Class not found")
                );
    }

    /**
     * Exists
     */

    @Transactional(readOnly = true)
    public boolean existsById(Long id) {
        return classRepository.existsById(id);
    }

    @Transactional(readOnly = true)
    public void throwIfNotExistsById(Long id) {
        if (!existsById(id)) {
            throw new GlobalException(GlobalException.Type.NOT_EXISTS, "Class not found");
        }
    }

    /**
     * Validate
     */

    @Transactional(readOnly = true)
    public boolean isPublic(Long id) {
        ClassIdAndPrivacyProjection clazz = findPrivacyByIdOrThrow(id);
        return Class.Privacy.PUBLIC == clazz.getPrivacy();
    }

    public boolean isPublic(Class.Privacy privacy) {
        return Class.Privacy.PUBLIC == privacy;
    }

    public boolean isPublic(Class clazz) {
        return Class.Privacy.PUBLIC == clazz.getPrivacy();
    }

    @Transactional(readOnly = true)
    public boolean isPrivate(Long id) {
        ClassIdAndPrivacyProjection clazz = findPrivacyByIdOrThrow(id);
        return Class.Privacy.PRIVATE.equals(clazz.getPrivacy());
    }

    public boolean isPrivate(Class.Privacy privacy) {
        return Class.Privacy.PRIVATE.equals(privacy);
    }

    public boolean isPrivate(Class clazz) {
        return Class.Privacy.PRIVATE == clazz.getPrivacy();
    }
    
}