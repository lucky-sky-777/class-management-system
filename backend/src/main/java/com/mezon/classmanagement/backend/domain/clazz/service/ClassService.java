package com.mezon.classmanagement.backend.domain.clazz.service;

import org.springframework.jdbc.core.JdbcTemplate;
import com.mezon.classmanagement.backend.common.security.AdministrationAudit;
import org.springframework.security.access.prepost.PreAuthorize;
import com.mezon.classmanagement.backend.common.constant.WarningConstant;
import com.mezon.classmanagement.backend.common.exception.entity.GlobalException;
import com.mezon.classmanagement.backend.common.exception.message.ClassExceptionMessage;
import com.mezon.classmanagement.backend.common.exception.message.CommonExceptionMessage;
import com.mezon.classmanagement.backend.common.security.annotation.RequireClassSecurity;
import com.mezon.classmanagement.backend.common.security.ClassAccessPolicy;
import com.mezon.classmanagement.backend.common.security.TokenSecurity;
import com.mezon.classmanagement.backend.common.exception.message.AuthenticationExceptionMessage;
import org.springframework.security.access.AccessDeniedException;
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
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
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
	JdbcTemplate jdbc;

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

    @Transactional
    @PreAuthorize("@TokenSecurity.isSelf(#clientUserId)")
    public ClassResponseDto createClass(Long clientUserId, CreateAndUpdateClassRequestDto createAndUpdateClassRequestDto) {
        userService.throwIfNotExistsById(clientUserId);

        User owner = User.builder()
                .id(clientUserId)
                .build();

        Class newClass = classMapper.toClass(createAndUpdateClassRequestDto);
        newClass.setOwner(owner);
		newClass.setExternalAiEnabled(newClass.getPrivacy() == Class.Privacy.PUBLIC
				|| Boolean.TRUE.equals(createAndUpdateClassRequestDto.getExternalAiEnabled()));

        Class responseClass = save(newClass);
        if (Boolean.TRUE.equals(responseClass.getExternalAiEnabled())) auditPolicy(clientUserId, responseClass);
		AdministrationAudit.record("class.create", responseClass.getId(), clientUserId);

        classUserService.save(ClassUser.builder()
                .clazz(responseClass)
                .user(owner)
                .role(ClassRole.CLASS_ADMIN)
                .build());

        return classMapper.toClassResponseDto(responseClass);
    }

    @RequireClassSecurity
    @Transactional
    @PreAuthorize("@ClassSecurity.canUpdateClass(#classId, #createAndUpdateClassRequestDto?.privacy)")
    public ClassResponseDto updateClass(Long classId, CreateAndUpdateClassRequestDto createAndUpdateClassRequestDto) {
        Class currentClass = classUserService.lockClass(classId);
        Long actor = TokenSecurity.requireActor();
        if (!ClassAccessPolicy.isAdmin(classUserService.findAccessByClassIdAndUserId(classId, actor))) {
            throw new AccessDeniedException(AuthenticationExceptionMessage.ADMIN_ONLY);
        }
        Class.Privacy privacy = createAndUpdateClassRequestDto.getPrivacy();
        if (privacy != null && privacy != currentClass.getPrivacy() && !actor.equals(currentClass.getOwner().getId())) {
            throw new AccessDeniedException(AuthenticationExceptionMessage.OWNER_ONLY);
        }
        Boolean requested = createAndUpdateClassRequestDto.getExternalAiEnabled();
		boolean wasEnabled = Boolean.TRUE.equals(currentClass.getExternalAiEnabled());
		boolean becomingPublic = privacy == Class.Privacy.PUBLIC && currentClass.getPrivacy() != Class.Privacy.PUBLIC;
		boolean becomingPrivate = privacy == Class.Privacy.PRIVATE && currentClass.getPrivacy() == Class.Privacy.PUBLIC;
		if (requested != null && !actor.equals(currentClass.getOwner().getId())) {
			throw new AccessDeniedException(AuthenticationExceptionMessage.OWNER_ONLY);
		}
		classMapper.updateClassFromRequestDto(createAndUpdateClassRequestDto, currentClass);
		boolean enabled = !becomingPrivate && (requested != null ? requested :
				becomingPublic || wasEnabled);
		currentClass.setExternalAiEnabled(enabled);
		if (enabled != wasEnabled) {
			classRepository.flush();
			auditPolicy(actor, currentClass);
			jdbc.update("""
				insert into ai_jobs(document_id)
				select dd.document_id from directory_documents dd
				join directories dir on dir.id=dd.directory_id where dir.class_id=?
				on conflict(document_id) do update set generation=gen_random_uuid(), attempts=0, next_attempt=now()
				""", classId);
		}

        Class responseClass = save(currentClass);
        AdministrationAudit.record("class.update", classId, null);

        return classMapper.toClassResponseDto(responseClass);
    }

    @RequireClassSecurity
    @Transactional
    @PreAuthorize("@ClassSecurity.ownerOnly(#classId)")
    public ClassIdResponseDto deleteClass(Long classId) {
        Class currentClass = classUserService.lockClass(classId);
        if (!TokenSecurity.requireActor().equals(currentClass.getOwner().getId())) {
            throw new AccessDeniedException(AuthenticationExceptionMessage.OWNER_ONLY);
        }

        delete(currentClass);
        AdministrationAudit.record("class.delete", classId, null);

        return ClassIdResponseDto.builder()
                .classId(currentClass.getId())
                .build();
    }

    @RequireClassSecurity
    @Transactional
    public ClassUserResponseDto createClassUser(
            Long classId,
            CreateClassUserRequestDto createClassUserRequestDto,
            ClassRole classRole
    ) {
        Class currentClass = findByIdOrThrow(classId);

        return classUserService.createClassUser(classId, createClassUserRequestDto, classRole);
    }

    @Transactional
    @PreAuthorize("@TokenSecurity.isSelf(#clientUserId)")
    public CreateClassUserResponseDto joinClass(Long clientUserId, JoinClassRequestDto joinClassRequestDto) {
        ClassIdAndPrivacyProjection classIdAndPrivacyProjection = findByCodeOrThrow(joinClassRequestDto.getClassCode());

        classUserService.throwIfExistsByClassIdAndUserId(classIdAndPrivacyProjection.getId(), clientUserId);

        if (isPrivate(classIdAndPrivacyProjection.getPrivacy())) {
            classUserRequestService.create(
                    classIdAndPrivacyProjection.getId(),
                    clientUserId,
                    CreateClassUserRequestRequestDto.builder()
                            .message(joinClassRequestDto.getMessage())
                            .build()
            );

            return CreateClassUserResponseDto.builder()
                    .type(CreateClassUserResponseDto.Type.REQUESTED)
                    .build();
        }
        if (isPublic(classIdAndPrivacyProjection.getPrivacy())) {
            ClassUserResponseDto classUserResponseDto = classUserService.createClassUser(
                    classIdAndPrivacyProjection.getId(),
                    CreateClassUserRequestDto.builder()
                            .userId(clientUserId)
                            .build(),
                    ClassRole.CLASS_MEMBER,
                    clientUserId
            );

            return CreateClassUserResponseDto.builder()
                    .type(CreateClassUserResponseDto.Type.JOINED)
                    .classId(classUserResponseDto.getClassId())
                    .build();
        }

        throw new GlobalException(GlobalException.Type.INTERNAL_SERVER_ERROR, CommonExceptionMessage.INTERNAL_SERVER_ERROR);
    }

    @RequireClassSecurity
    @Transactional
    @PreAuthorize("@TokenSecurity.isSelf(#clientUserId) and @ClassSecurity.exceptAdmin(#classId)")
    public ClassIdResponseDto leaveClass(Long clientUserId, Long classId) {
        classUserService.leave(classId, clientUserId);

        return ClassIdResponseDto.builder()
                .classId(classId)
                .build();
    }

    @Transactional(readOnly = true)
    @PreAuthorize("@TokenSecurity.isSelf(#clientUserId)")
    public List<ClassDetailProjection> getJoinedClasses(Long clientUserId) {
        userService.throwIfNotExistsById(clientUserId);

        return classRepository.getJoinedClasses(clientUserId);
    }

    @RequireClassSecurity
    @Transactional(readOnly = true)
    @PreAuthorize("@ClassSecurity.everyoneInClass(#classId)")
    public ClassBaseProjection getClassData(Long classId) {
        return findDetailByIdOrThrow(classId);
    }

    @Transactional(readOnly = true)
    public ClassPrivacyResponseDto getPrivacy(Long classId) {
        ClassIdAndPrivacyProjection classIdAndPrivacyProjection = findPrivacyByIdOrThrow(classId);

        return ClassPrivacyResponseDto.builder()
                .classId(classIdAndPrivacyProjection.getId())
                .classPrivacy(classIdAndPrivacyProjection.getPrivacy())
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
                        new GlobalException(GlobalException.Type.NOT_EXISTS, ClassExceptionMessage.CLASS_NOT_FOUND)
                );
    }

    @Transactional(readOnly = true)
    public Long findOwnerIdById(Long id) {
        return classRepository.findOwnerIdById(id).orElse(null);
    }

    @Transactional(readOnly = true)
    public ClassIdAndPrivacyProjection findPrivacyByIdOrThrow(Long id) {
        return classRepository
                .findPrivacyById(id)
                .orElseThrow(() ->
                        new GlobalException(GlobalException.Type.NOT_EXISTS, ClassExceptionMessage.CLASS_NOT_FOUND)
                );
    }

    @Transactional(readOnly = true)
    public ClassBaseProjection findDetailByIdOrThrow(Long id) {
        return classRepository
                .findDetailById(id)
                .orElseThrow(() ->
                        new GlobalException(GlobalException.Type.NOT_EXISTS, ClassExceptionMessage.CLASS_NOT_FOUND)
                );
    }

    @Transactional(readOnly = true)
    public ClassIdAndPrivacyProjection findByCodeOrThrow(String code) {
        return classRepository
                .findByCode(code)
                .orElseThrow(() ->
                        new GlobalException(GlobalException.Type.NOT_EXISTS, ClassExceptionMessage.CLASS_NOT_FOUND)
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
            throw new GlobalException(GlobalException.Type.NOT_EXISTS, ClassExceptionMessage.CLASS_NOT_FOUND);
        }
    }

    /**
     * Validate
     */

    @Transactional(readOnly = true)
    public boolean isPublic(Long id) {
        ClassIdAndPrivacyProjection classIdAndPrivacyProjection = findPrivacyByIdOrThrow(id);
        return Class.Privacy.PUBLIC == classIdAndPrivacyProjection.getPrivacy();
    }

    public boolean isPublic(Class.Privacy privacy) {
        return Class.Privacy.PUBLIC == privacy;
    }

    public boolean isPublic(Class clazz) {
        return Class.Privacy.PUBLIC == clazz.getPrivacy();
    }

    @Transactional(readOnly = true)
    public boolean isPrivate(Long id) {
        ClassIdAndPrivacyProjection classIdAndPrivacyProjection = findPrivacyByIdOrThrow(id);
        return Class.Privacy.PRIVATE.equals(classIdAndPrivacyProjection.getPrivacy());
    }

    public boolean isPrivate(Class.Privacy privacy) {
        return Class.Privacy.PRIVATE.equals(privacy);
    }

    public boolean isPrivate(Class clazz) {
        return Class.Privacy.PRIVATE == clazz.getPrivacy();
    }
    
	private void auditPolicy(Long actor, Class clazz) {
		jdbc.update("insert into security_audit(actor_id,class_id,external_ai_enabled) values(?,?,?)",
				actor, clazz.getId(), clazz.getExternalAiEnabled());
	}
}
