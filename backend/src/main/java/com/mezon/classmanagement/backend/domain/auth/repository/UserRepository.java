package com.mezon.classmanagement.backend.domain.auth.repository;

import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.Lock;
import com.mezon.classmanagement.backend.domain.auth.entity.User;
import com.mezon.classmanagement.backend.domain.auth.projection.UserAuthProjection;
import com.mezon.classmanagement.backend.domain.auth.projection.UserProfileProjection;
import com.mezon.classmanagement.backend.domain.auth.projection.UserSuggestionContextProjection;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.Collection;
import java.util.List;
import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {

	Optional<User> findByUsername(String username);

	@Query("""
		SELECT
			u.id AS id,
			u.username AS username,
			u.displayName AS displayName,
			u.avatarUrl AS avatarUrl,
			u.email AS email
		FROM User u
		WHERE u.username = :username
		""")
	Optional<UserAuthProjection> findAuthByUsername(@Param("username") String username);

	Optional<User> findByProviderAndProviderId(User.Provider provider, String providerId);

	@Lock(LockModeType.PESSIMISTIC_WRITE)
	@Query("select u from User u where u.id = :id")
	Optional<User> lockById(@Param("id") Long id);

	@Lock(LockModeType.PESSIMISTIC_WRITE)
	@Query("select u from User u where u.username = :username")
	Optional<User> lockByUsername(@Param("username") String username);

	@Query("""
		SELECT
			u.id AS id,
			u.username AS username,
			u.displayName AS displayName,
			u.avatarUrl AS avatarUrl,
			u.email AS email
		FROM User u
		WHERE u.email = :email
		""")
	Optional<UserAuthProjection> findByEmail(@Param("email") String email);

	@Query("""
		SELECT
			u.id AS id,
			u.username AS username,
			u.displayName AS displayName,
			u.avatarUrl AS avatarUrl,
			u.email AS email
		FROM User u
		WHERE u.username = :username
			AND LOWER(u.email) = LOWER(:email)
			AND u.provider = :provider
		""")
	Optional<UserAuthProjection> findByUsernameAndEmailAndProvider(
			@Param("username") String username,
			@Param("email") String email,
			@Param("provider") User.Provider provider
	);

	@Query("""
		SELECT
			u.id AS id,
			u.provider AS provider,
			u.username AS username,
			u.displayName AS displayName,
			u.avatarUrl AS avatarUrl,
			u.phone AS phone,
			u.email AS email,
			u.school AS school,
			u.major AS major,
			u.joinedAt AS joinedAt
		FROM User u
		WHERE u.id = :id
		""")
	Optional<UserProfileProjection> findProfileById(@Param("id") Long id);

	@Query("""
		SELECT
			u.id AS id,
			u.provider AS provider,
			u.username AS username,
			u.displayName AS displayName,
			u.avatarUrl AS avatarUrl,
			u.phone AS phone,
			u.email AS email,
			u.school AS school,
			u.major AS major,
			u.joinedAt AS joinedAt
		FROM User u
		WHERE u.id IN :ids
		""")
	List<UserProfileProjection> findProfilesByIdIn(@Param("ids") Collection<Long> ids);

	@Query("""
		SELECT
			u.id AS id,
			u.school AS school,
			u.major AS major,
			u.embedding AS embedding
		FROM User u
		WHERE u.id = :id
		""")
	Optional<UserSuggestionContextProjection> findSuggestionContextById(@Param("id") Long id);

	boolean existsByUsername(String username);


	@Query("SELECT u.status FROM User u WHERE u.id = :id")
	Optional<User.Status> findStatusById(@Param("id") Long id);

	@Query(
		value = """
			SELECT
				u.id AS id,
				u.provider AS provider,
				u.username AS username,
				u.displayName AS displayName,
				u.avatarUrl AS avatarUrl,
				u.phone AS phone,
				u.email AS email,
				u.school AS school,
				u.major AS major,
				u.joinedAt AS joinedAt
			FROM User u
			WHERE u.status <> 'BANNED'
				AND (
					LOWER(COALESCE(u.displayName, '')) LIKE LOWER(CONCAT('%', :query, '%'))
					OR LOWER(u.username) LIKE LOWER(CONCAT('%', :query, '%'))
					OR LOWER(COALESCE(u.school, '')) LIKE LOWER(CONCAT('%', :query, '%'))
					OR LOWER(COALESCE(u.major, '')) LIKE LOWER(CONCAT('%', :query, '%'))
				)
			ORDER BY
				CASE WHEN LOWER(u.username) = LOWER(:query) THEN 0 ELSE 1 END,
				u.joinedAt DESC
			""",
		countQuery = """
			SELECT COUNT(u.id)
			FROM User u
			WHERE u.status <> 'BANNED'
				AND (
					LOWER(COALESCE(u.displayName, '')) LIKE LOWER(CONCAT('%', :query, '%'))
					OR LOWER(u.username) LIKE LOWER(CONCAT('%', :query, '%'))
					OR LOWER(COALESCE(u.school, '')) LIKE LOWER(CONCAT('%', :query, '%'))
					OR LOWER(COALESCE(u.major, '')) LIKE LOWER(CONCAT('%', :query, '%'))
				)
			"""
	)
	Page<UserProfileProjection> searchActiveUsers(@Param("query") String query, Pageable pageable);

}
