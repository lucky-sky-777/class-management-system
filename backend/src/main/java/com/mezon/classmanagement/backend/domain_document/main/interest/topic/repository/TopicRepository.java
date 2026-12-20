package com.mezon.classmanagement.backend.domain_document.main.interest.topic.repository;

import com.mezon.classmanagement.backend.domain_document.main.interest.topic.entity.Topic;
import com.mezon.classmanagement.backend.domain_document.main.interest.topic.projection.TopicProjection;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

@Repository
public interface TopicRepository extends JpaRepository<Topic, Long> {

    boolean existsBySlug(String slug);

    @Query("""
        SELECT t.id AS id, t.name AS name, t.slug AS slug
        FROM Topic t
        WHERE t.slug = :slug
        """)
    Optional<TopicProjection> findBySlug(@Param("slug") String slug);

    @Query("""
        SELECT t.id AS id, t.name AS name, t.slug AS slug
        FROM Topic t
        """)
    List<TopicProjection> findAllProjectedBy(Sort sort);

    @Query("""
        SELECT t.id AS id, t.name AS name, t.slug AS slug
        FROM Topic t
        WHERE t.id IN :ids
        """)
    List<TopicProjection> findProjectedByIdIn(@Param("ids") Collection<Long> ids);

    long countByIdIn(List<Long> ids);
}
