package com.mezon.classmanagement.backend.domain.rag.repository;

import org.springframework.data.jpa.repository.Modifying;
import com.mezon.classmanagement.backend.domain.rag.entity.RagChat;
import com.mezon.classmanagement.backend.domain.rag.projection.RagChatDetailProjection;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface RagChatRepository extends JpaRepository<RagChat, Long> {

	@Query("""
		SELECT
			rc.id AS id,
			rc.question AS question,
			rc.answer AS answer,
			rc.scope AS scope,
			rc.classId AS classId,
			rc.documentId AS documentId,
			rc.createdAt AS createdAt
		FROM RagChat rc
		WHERE rc.creator.id = :creatorId
			AND rc.scope = :scope
		ORDER BY rc.createdAt DESC, rc.id DESC
		""")
	List<RagChatDetailProjection> findByCreatorIdAndScopeOrderByCreatedAtDescIdDesc(
			@Param("creatorId") Long creatorId,
			@Param("scope") RagChat.Scope scope,
			Pageable pageable
	);

	@Query("""
		SELECT
			rc.id AS id,
			rc.question AS question,
			rc.answer AS answer,
			rc.scope AS scope,
			rc.classId AS classId,
			rc.documentId AS documentId,
			rc.createdAt AS createdAt
		FROM RagChat rc
		WHERE rc.creator.id = :creatorId
			AND rc.scope = :scope
			AND rc.classId = :classId
		ORDER BY rc.createdAt DESC, rc.id DESC
		""")
	List<RagChatDetailProjection> findByCreatorIdAndScopeAndClassIdOrderByCreatedAtDescIdDesc(
			@Param("creatorId") Long creatorId,
			@Param("scope") RagChat.Scope scope,
			@Param("classId") Long classId,
			Pageable pageable
	);

	@Query("""
		SELECT
			rc.id AS id,
			rc.question AS question,
			rc.answer AS answer,
			rc.scope AS scope,
			rc.classId AS classId,
			rc.documentId AS documentId,
			rc.createdAt AS createdAt
		FROM RagChat rc
		WHERE rc.creator.id = :creatorId
			AND rc.scope = :scope
			AND rc.documentId = :documentId
			AND coalesce(rc.classId, 0) = coalesce(:classId, 0)
		ORDER BY rc.createdAt DESC, rc.id DESC
		""")
	List<RagChatDetailProjection> findDocumentHistory(
			@Param("creatorId") Long creatorId,
			@Param("scope") RagChat.Scope scope,
			@Param("documentId") Long documentId,
			@Param("classId") Long classId,
			Pageable pageable
	);

	void deleteByCreatorIdAndScope(
			Long creatorId,
			RagChat.Scope scope
	);

	void deleteByCreatorIdAndScopeAndClassId(
			Long creatorId,
			RagChat.Scope scope,
			Long classId
	);

	@Modifying
	@Query("""
		DELETE FROM RagChat rc
		WHERE rc.creator.id = :creatorId AND rc.scope = :scope
			AND rc.documentId = :documentId
			AND coalesce(rc.classId, 0) = coalesce(:classId, 0)
		""")
	void deleteDocumentHistory(
			@Param("creatorId") Long creatorId,
			@Param("scope") RagChat.Scope scope,
			@Param("documentId") Long documentId,
			@Param("classId") Long classId
	);
}
