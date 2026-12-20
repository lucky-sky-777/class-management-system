package com.mezon.classmanagement.backend.domain.auth.service;

import com.mezon.classmanagement.backend.domain.auth.dto.signup.SignUpRequestDto;
import com.mezon.classmanagement.backend.domain.auth.dto.user.UserResponseDto;
import com.mezon.classmanagement.backend.domain.auth.dto.user.request.UpdateUserRequestDto;
import com.mezon.classmanagement.backend.domain.auth.entity.User;
import com.mezon.classmanagement.backend.common.exeption.entity.GlobalException;
import com.mezon.classmanagement.backend.domain.auth.mapper.UserMapper;
import com.mezon.classmanagement.backend.domain.auth.projection.UserAuthProjection;
import com.mezon.classmanagement.backend.domain.auth.projection.UserProfileProjection;
import com.mezon.classmanagement.backend.domain.auth.projection.UserSuggestionContextProjection;
import com.mezon.classmanagement.backend.domain.auth.repository.UserRepository;
import com.mezon.classmanagement.backend.domain_document.component.vector.entity.BaseVector;
import com.mezon.classmanagement.backend.domain_document.component.vector.entity.impl.Vector1536;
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
	public User createUser(SignUpRequestDto request) {
		throwIfExistsByUsername(request.getUsername());

		User user = userMapper.toUser(request);
		user.setPasswordHash(passwordEncoder.encode(request.getPassword()));

		return save(user);
	}

	@Transactional
	public UserResponseDto update(Long userId, UpdateUserRequestDto request) {
		User currentUser = findByIdOrThrow(userId);

		userMapper.updateUserFromRequestDto(request, currentUser);

		User responseUser = save(currentUser);

		return userMapper.toUserResponseDto(responseUser);
	}

	@Transactional
	public void updatePassword(String username, String newPassword) {
		User user = findByUsernameOrThrow(username);

		user.setPasswordHash(passwordEncoder.encode(newPassword));

		save(user);
	}

	@Transactional
	public void updateEmbedding(String username, BaseVector embedding) {
		User user = findByUsernameOrThrow(username);

		user.setEmbedding((Vector1536) embedding);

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
						new GlobalException(GlobalException.Type.NOT_EXISTS, "User not found")
				);
	}

	@Transactional
	public User findByUsernameOrThrow(String username) {
		return userRepository
				.findByUsername(username)
				.orElseThrow(() ->
						new GlobalException(GlobalException.Type.NOT_EXISTS, "User not found")
				);
	}

	@Transactional(readOnly = true)
	public UserAuthProjection findAuthByUsernameOrThrow(String username) {
		return userRepository
				.findAuthByUsername(username)
				.orElseThrow(() ->
						new GlobalException(GlobalException.Type.NOT_EXISTS, "User not found")
				);
	}

	@Transactional(readOnly = true)
	public UserProfileProjection findProfileByIdOrThrow(Long userId) {
		return userRepository
				.findProfileById(userId)
				.orElseThrow(() ->
						new GlobalException(GlobalException.Type.NOT_EXISTS, "User not found")
				);
	}

	@Transactional(readOnly = true)
	public UserSuggestionContextProjection findSuggestionContextByIdOrThrow(Long userId) {
		return userRepository
				.findSuggestionContextById(userId)
				.orElseThrow(() ->
						new GlobalException(GlobalException.Type.NOT_EXISTS, "User not found")
				);
	}

	@Transactional(readOnly = true)
	public UserAuthProjection findByProviderIdOrThrow(String providerId) {
		return userRepository
				.findByProviderId(providerId)
				.orElseThrow(() ->
						new GlobalException(GlobalException.Type.NOT_EXISTS, "User not found")
				);
	}

	public boolean existsById(Long id) {
		return userRepository.existsById(id);
	}

	@Transactional
	public boolean existsByUsername(String username) {
		return userRepository.existsByUsername(username);
	}

	@Transactional(readOnly = true)
	public boolean existsByProviderId(String providerId) {
		return userRepository.existsByProviderId(providerId);
	}

	@Transactional
	public void throwIfExistsByUsername(String username) {
		if (existsByUsername(username)) {
			throw new GlobalException(GlobalException.Type.ALREADY_EXISTS, "User exists");
		}
	}

	@Transactional(readOnly = true)
	public void throwIfExistsByProviderId(String providerId) {
		if (existsByProviderId(providerId)) {
			throw new GlobalException(GlobalException.Type.ALREADY_EXISTS, "User exists");
		}
	}

	@Transactional
	public void throwIfNotExistsByUsername(String username) {
		if (!existsByUsername(username)) {
			throw new GlobalException(GlobalException.Type.NOT_EXISTS, "User not found");
		}
	}

	public void throwIfExistsById(Long id) {
		if (existsById(id)) {
			throw new GlobalException(GlobalException.Type.ALREADY_EXISTS, "User exists");
		}
	}

	public void throwIfNotExistsById(Long id) {
		if (!existsById(id)) {
			throw new GlobalException(GlobalException.Type.NOT_EXISTS, "User not found");
		}
	}

	@Transactional(readOnly = true)
	public Optional<UserAuthProjection> findByEmail(String email) {
		return userRepository.findByEmail(email);
	}


}