package com.mezon.classmanagement.backend.domain.auth.service;

import com.mezon.classmanagement.backend.common.util.AvatarUrl;
import com.mezon.classmanagement.backend.domain.auth.oauth2.entity.OAuthUser;
import java.util.UUID;
import org.springframework.security.access.prepost.PreAuthorize;
import com.mezon.classmanagement.backend.common.exception.entity.GlobalException;
import com.mezon.classmanagement.backend.common.exception.message.AuthenticationExceptionMessage;
import com.mezon.classmanagement.backend.domain.auth.dto.signup.SignUpRequestDto;
import com.mezon.classmanagement.backend.domain.auth.dto.user.UserResponseDto;
import com.mezon.classmanagement.backend.domain.auth.dto.user.request.UpdateUserRequestDto;
import com.mezon.classmanagement.backend.domain.auth.entity.User;
import com.mezon.classmanagement.backend.domain.auth.mapper.UserMapper;
import com.mezon.classmanagement.backend.domain.auth.projection.UserAuthProjection;
import com.mezon.classmanagement.backend.domain.auth.projection.UserProfileProjection;
import com.mezon.classmanagement.backend.domain.auth.projection.UserSuggestionContextProjection;
import com.mezon.classmanagement.backend.domain.auth.repository.UserRepository;
import com.mezon.classmanagement.backend.infrastructure.vector.entity.BaseVector;
import com.mezon.classmanagement.backend.infrastructure.vector.entity.impl.Vector1536;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.Optional;

@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
@RequiredArgsConstructor
@Service
public class UserService {

	/**
	 * Repository
	 */

	UserRepository userRepository;

	/**
	 * Mapper
	 */

	UserMapper userMapper;

	/**
	 * Bean
	 */

	PasswordEncoder passwordEncoder;

	@Transactional
	public User createUser(SignUpRequestDto signUpRequestDto) {
		throwIfExistsByUsername(signUpRequestDto.getUsername());

		User user = userMapper.toUser(signUpRequestDto);
		user.setPasswordHash(passwordEncoder.encode(signUpRequestDto.getPassword()));

		return save(user);
	}

	@Transactional
	@PreAuthorize("@TokenSecurity.isSelf(#userId)")
	public UserResponseDto update(Long userId, UpdateUserRequestDto updateUserRequestDto) {
		User user = findByIdOrThrow(userId);

		userMapper.updateUserFromRequestDto(updateUserRequestDto, user);

		User responseUser = save(user);

		return userMapper.toUserResponseDto(responseUser);
	}

	@Transactional
	public void updatePassword(String username, String newPassword) {
		User user = findByUsernameOrThrow(username);

		user.setPasswordHash(passwordEncoder.encode(newPassword));

		save(user);
	}

	@Transactional
	public void updateEmbedding(String username, BaseVector baseVector) {
		User user = findByUsernameOrThrow(username);

		user.setEmbedding(new Vector1536(baseVector.getValues()));

		save(user);
	}

	@Transactional
	public User save(User user) {
		return userRepository.save(user);
	}

	@Transactional
	public void delete(User user) {
		userRepository.delete(user);
	}

	@Transactional(readOnly = true)
	public User findByIdOrThrow(Long userId) {
		return userRepository
				.findById(userId)
				.orElseThrow(() ->
						new GlobalException(GlobalException.Type.NOT_EXISTS, AuthenticationExceptionMessage.USER_NOT_FOUND)
				);
	}

	@Transactional
	public User findByUsernameOrThrow(String username) {
		return userRepository
				.findByUsername(username)
				.orElseThrow(() ->
						new GlobalException(GlobalException.Type.NOT_EXISTS, AuthenticationExceptionMessage.USER_NOT_FOUND)
				);
	}

	@Transactional(readOnly = true)
	public UserAuthProjection findAuthByUsernameOrThrow(String username) {
		return userRepository
				.findAuthByUsername(username)
				.orElseThrow(() ->
						new GlobalException(GlobalException.Type.NOT_EXISTS, AuthenticationExceptionMessage.USER_NOT_FOUND)
				);
	}

	@Transactional(readOnly = true)
	public UserProfileProjection findProfileByIdOrThrow(Long userId) {
		return userRepository
				.findProfileById(userId)
				.orElseThrow(() ->
						new GlobalException(GlobalException.Type.NOT_EXISTS, AuthenticationExceptionMessage.USER_NOT_FOUND)
				);
	}

	@Transactional(readOnly = true)
	public UserSuggestionContextProjection findSuggestionContextByIdOrThrow(Long userId) {
		return userRepository
				.findSuggestionContextById(userId)
				.orElseThrow(() ->
						new GlobalException(GlobalException.Type.NOT_EXISTS, AuthenticationExceptionMessage.USER_NOT_FOUND)
				);
	}

	@Transactional
	public User resolveOAuth(OAuthUser profile) {
		String subject = profile.getSub();
		if (subject == null || subject.isBlank() || subject.length() > 255 || !subject.equals(subject.strip())) {
			throw new GlobalException(GlobalException.Type.INVALID_AUTHENTICATION);
		}
		return userRepository.findByProviderAndProviderId(profile.getProvider(), subject)
				.orElseGet(() -> save(User.builder().provider(profile.getProvider()).providerId(subject)
						.username(profile.getProvider().name() + "-" + UUID.randomUUID())
						.displayName(profile.getDisplayName()).email(profile.getEmail())
						.avatarUrl(AvatarUrl.valid(profile.getAvatarUrl()) ? profile.getAvatarUrl() : null).build()));
	}

	public User lockActive(Long id) {
		return userRepository.lockById(id).filter(User::isAccountNonLocked)
				.orElseThrow(() -> new GlobalException(GlobalException.Type.INVALID_AUTHENTICATION));
	}

	public User lockInternal(String username) {
		return userRepository.lockByUsername(username).filter(User::isEnabled).filter(User::isAccountNonLocked)
				.orElseThrow(() -> new GlobalException(GlobalException.Type.INVALID_AUTHENTICATION));
	}

	public boolean existsById(Long id) {
		return userRepository.existsById(id);
	}

	@Transactional
	public boolean existsByUsername(String username) {
		return userRepository.existsByUsername(username);
	}



	@Transactional
	public void throwIfExistsByUsername(String username) {
		if (existsByUsername(username)) {
			throw new GlobalException(GlobalException.Type.ALREADY_EXISTS, AuthenticationExceptionMessage.USER_EXISTS);
		}
	}



	@Transactional
	public void throwIfNotExistsByUsername(String username) {
		if (!existsByUsername(username)) {
			throw new GlobalException(GlobalException.Type.NOT_EXISTS, AuthenticationExceptionMessage.USER_NOT_FOUND);
		}
	}

	public void throwIfExistsById(Long id) {
		if (existsById(id)) {
			throw new GlobalException(GlobalException.Type.ALREADY_EXISTS, AuthenticationExceptionMessage.USER_EXISTS);
		}
	}

	public void throwIfNotExistsById(Long id) {
		if (!existsById(id)) {
			throw new GlobalException(GlobalException.Type.NOT_EXISTS, AuthenticationExceptionMessage.USER_NOT_FOUND);
		}
	}

	@Transactional(readOnly = true)
	public Optional<UserAuthProjection> findByEmail(String email) {
		return userRepository.findByEmail(email);
	}

	@Transactional(readOnly = true)
	public Optional<UserAuthProjection> findInternalByUsernameAndEmail(String username, String email) {
		return userRepository.findByUsernameAndEmailAndProvider(username, email, User.Provider.INTERNAL);
	}

}
