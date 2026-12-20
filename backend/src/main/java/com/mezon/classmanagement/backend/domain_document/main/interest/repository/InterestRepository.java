package com.mezon.classmanagement.backend.domain_document.main.interest.repository;

import com.mezon.classmanagement.backend.domain_document.main.interest.interest.entity.Interest;
import com.mezon.classmanagement.backend.domain_document.main.interest.projection.InterestDetailProjection;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

@Repository
public interface InterestRepository extends JpaRepository<Interest, Long> {

    Optional<Interest> findByUserId(Long userId);

    @Query("""
        SELECT
            i.id AS id,
            i.user.id AS userId,
            i.topicIds AS topicIds
        FROM Interest i
        WHERE i.user.id = :userId
        """)
    Optional<InterestDetailProjection> findProjectedByUserId(@Param("userId") Long userId);

    @Query("""
        SELECT
            i.id AS id,
            i.user.id AS userId,
            i.topicIds AS topicIds
        FROM Interest i
        WHERE i.user.id IN :userIds
        """)
    List<InterestDetailProjection> findByUser_IdIn(@Param("userIds") Collection<Long> userIds);
}
