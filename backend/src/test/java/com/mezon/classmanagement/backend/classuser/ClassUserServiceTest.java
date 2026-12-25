package com.mezon.classmanagement.backend.classuser;

import com.mezon.classmanagement.backend.TestActor;
import com.mezon.classmanagement.backend.domain.classuser.projection.ClassUserAccessProjection;
import org.junit.jupiter.api.AfterEach;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.context.SecurityContextHolder;
import static org.mockito.Mockito.mock;

import com.mezon.classmanagement.backend.common.exception.entity.GlobalException;
import com.mezon.classmanagement.backend.common.security.authority.ClassRole;
import com.mezon.classmanagement.backend.domain.auth.entity.User;
import com.mezon.classmanagement.backend.domain.auth.repository.UserRepository;
import com.mezon.classmanagement.backend.domain.classuser.classuser_request.entity.ClassUserRequest;
import com.mezon.classmanagement.backend.domain.classuser.classuser_request.repository.ClassUserRequestRepository;
import com.mezon.classmanagement.backend.domain.classuser.dto.ClassUserResponseDto;
import com.mezon.classmanagement.backend.domain.classuser.dto.CreateClassUserRequestDto;
import com.mezon.classmanagement.backend.domain.classuser.entity.ClassUser;
import com.mezon.classmanagement.backend.domain.classuser.mapper.ClassUserMapper;
import com.mezon.classmanagement.backend.domain.classuser.repository.ClassUserRepository;
import com.mezon.classmanagement.backend.domain.classuser.service.ClassUserService;
import com.mezon.classmanagement.backend.domain.clazz.entity.Class;
import com.mezon.classmanagement.backend.domain.clazz.repository.ClassRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ClassUserServiceTest {

	@Mock
	ClassUserRepository classUserRepository;

	@Mock
	ClassRepository classRepository;

	@Mock
	ClassUserRequestRepository classUserRequestRepository;

	@Mock
	UserRepository userRepository;

	@Mock
	ClassUserMapper classUserMapper;

	@InjectMocks
	ClassUserService classUserService;

	private Class clazz;

	@BeforeEach
	void setUp() {
		clazz = Class.create(10L);
	}

	@AfterEach
	void logout() {
		SecurityContextHolder.clearContext();
	}

	private void loginAdmin(long id) {
		TestActor.login(id);
		var admin = mock(ClassUserAccessProjection.class);
		when(admin.getRole()).thenReturn(ClassRole.CLASS_ADMIN);
		when(classUserRepository.findAccessByClazz_IdAndUser_Id(10L, id)).thenReturn(Optional.of(admin));
	}

	@Test
	void selfJoinRequiresPublicClassAtCommitAndMatchingIdentity() {
		TestActor.login(20);
		clazz.setPrivacy(Class.Privacy.PRIVATE);
		when(classRepository.findLockedById(10L)).thenReturn(Optional.of(clazz));
		var request = new CreateClassUserRequestDto(20L);
		assertThatThrownBy(() -> classUserService.createClassUser(10L, request, ClassRole.CLASS_MEMBER))
				.isInstanceOf(AccessDeniedException.class);
		assertThatThrownBy(() -> classUserService.createClassUser(10L, request, ClassRole.CLASS_MEMBER, 1L))
				.isInstanceOf(AccessDeniedException.class);
		verify(classUserRepository, never()).save(any());
	}

	@Test
	void createClassUser_withoutPendingRequest_isRejected() {
		loginAdmin(1);
		when(classRepository.findLockedById(10L)).thenReturn(Optional.of(clazz));
		when(userRepository.findStatusById(20L)).thenReturn(Optional.of(User.Status.NORMAL));
		when(classUserRepository.existsByClazz_IdAndUser_Id(10L, 20L)).thenReturn(false);
		when(classUserRequestRepository.findAllByClazz_IdAndCreator_IdAndStatus(10L, 20L, ClassUserRequest.Status.PENDING))
				.thenReturn(List.of());

		assertThatThrownBy(() -> classUserService.createClassUser(
				10L, CreateClassUserRequestDto.builder().userId(20L).build(), ClassRole.CLASS_MEMBER, 1L))
				.isInstanceOf(GlobalException.class)
				.hasMessageContaining("pending join request");

		verify(classUserRepository, never()).save(any());
	}

	@Test
	void createClassUser_bannedTarget_isRejectedEvenWithPendingRequest() {
		loginAdmin(1);
		when(classRepository.findLockedById(10L)).thenReturn(Optional.of(clazz));
		when(userRepository.findStatusById(20L)).thenReturn(Optional.of(User.Status.BANNED));

		assertThatThrownBy(() -> classUserService.createClassUser(
				10L, CreateClassUserRequestDto.builder().userId(20L).build(), ClassRole.CLASS_MEMBER, 1L))
				.isInstanceOf(GlobalException.class)
				.hasMessageContaining("banned user");

		verify(classUserRepository, never()).save(any());
	}

	@Test
	void createClassUser_missingTarget_isRejected() {
		loginAdmin(1);
		when(classRepository.findLockedById(10L)).thenReturn(Optional.of(clazz));
		when(userRepository.findStatusById(20L)).thenReturn(Optional.empty());

		assertThatThrownBy(() -> classUserService.createClassUser(
				10L, CreateClassUserRequestDto.builder().userId(20L).build(), ClassRole.CLASS_MEMBER, 1L))
				.isInstanceOf(GlobalException.class)
				.hasMessageContaining("User not found");

		verify(classUserRepository, never()).save(any());
	}

	@Test
	void createClassUser_withPendingRequest_recordsActorAndTimestamp() {
		loginAdmin(7);
		ClassUserRequest pending = ClassUserRequest.builder()
				.id(50L)
				.clazz(clazz)
				.creator(User.create(20L))
				.status(ClassUserRequest.Status.PENDING)
				.build();
		ClassUser saved = ClassUser.builder().id(100L).clazz(clazz).user(User.create(20L)).role(ClassRole.CLASS_MEMBER).build();
		ClassUserResponseDto expected = ClassUserResponseDto.builder().classId(10L).build();

		when(classRepository.findLockedById(10L)).thenReturn(Optional.of(clazz));
		when(userRepository.findStatusById(20L)).thenReturn(Optional.of(User.Status.NORMAL));
		when(classUserRepository.existsByClazz_IdAndUser_Id(10L, 20L)).thenReturn(false);
		when(classUserRequestRepository.findAllByClazz_IdAndCreator_IdAndStatus(10L, 20L, ClassUserRequest.Status.PENDING))
				.thenReturn(List.of(pending));
		when(classUserRepository.save(any(ClassUser.class))).thenReturn(saved);
		when(classUserMapper.toClassUserResponseDto(saved)).thenReturn(expected);

		ClassUserResponseDto result = classUserService.createClassUser(
				10L, CreateClassUserRequestDto.builder().userId(20L).build(), ClassRole.CLASS_MEMBER, 7L);

		assertThat(result).isSameAs(expected);
		assertThat(pending.getStatus()).isEqualTo(ClassUserRequest.Status.APPROVED);
		assertThat(pending.getActor()).isNotNull();
		assertThat(pending.getActor().getId()).isEqualTo(7L);
		assertThat(pending.getActedAt()).isNotNull();
	}

	@Test
	void createClassUser_selfJoin_succeedsWithoutPendingRequest() {
		TestActor.login(20);
		clazz.setPrivacy(Class.Privacy.PUBLIC);
		ClassUser saved = ClassUser.builder().id(101L).clazz(clazz).user(User.create(20L)).role(ClassRole.CLASS_MEMBER).build();
		ClassUserResponseDto expected = ClassUserResponseDto.builder().classId(10L).build();

		when(classRepository.findLockedById(10L)).thenReturn(Optional.of(clazz));
		when(userRepository.findStatusById(20L)).thenReturn(Optional.of(User.Status.NORMAL));
		when(classUserRepository.existsByClazz_IdAndUser_Id(10L, 20L)).thenReturn(false);
		when(classUserRequestRepository.findAllByClazz_IdAndCreator_IdAndStatus(10L, 20L, ClassUserRequest.Status.PENDING))
				.thenReturn(List.of());
		when(classUserRepository.save(any(ClassUser.class))).thenReturn(saved);
		when(classUserMapper.toClassUserResponseDto(saved)).thenReturn(expected);

		ClassUserResponseDto result = classUserService.createClassUser(
				10L, CreateClassUserRequestDto.builder().userId(20L).build(), ClassRole.CLASS_MEMBER, 20L);

		assertThat(result).isSameAs(expected);
	}
}
