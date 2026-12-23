package com.mezon.classmanagement.backend.domain.interest.repository;

import org.springframework.data.jpa.repository.Modifying;
import com.mezon.classmanagement.backend.domain.interest.entity.Interest;
import com.mezon.classmanagement.backend.domain.interest.projection.InterestDetailProjection;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

@Repository
public interface InterestRepository extends JpaRepository<Interest, Long> {

    @Modifying
    @Query(value = """
        UPDATE interests i
        SET topic_ids = (
            SELECT coalesce(json_agg(t.value ORDER BY t.ord), cast('[]' AS json))
            FROM jsonb_array_elements(cast(i.topic_ids AS jsonb)) WITH ORDINALITY AS t(value, ord)
            WHERE t.value <> to_jsonb(cast(:topicId AS bigint))
        )
        WHERE cast(i.topic_ids AS jsonb) @> jsonb_build_array(cast(:topicId AS bigint))
        """, nativeQuery = true)
    int removeTopic(@Param("topicId") Long topicId);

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
