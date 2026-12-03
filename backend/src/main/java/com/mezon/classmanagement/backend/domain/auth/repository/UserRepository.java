package com.mezon.classmanagement.backend.domain.auth.repository;

import com.mezon.classmanagement.backend.domain.auth.entity.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {

	Optional<User> findByUsername(String username);

	Optional<User> findByProviderId(String providerId);

	Optional<User> findByEmail(String email);

	boolean existsByUsername(String username);

	boolean existsByProviderId(String providerId);

	@Query("""
		SELECT u FROM User u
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
		""")
	Page<User> searchActiveUsers(@Param("query") String query, Pageable pageable);

}