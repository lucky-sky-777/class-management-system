package com.mezon.classmanagement.backend.domain_document.main.rag.repository;

import com.mezon.classmanagement.backend.domain_document.main.rag.entity.RagChat;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface RagChatRepository extends JpaRepository<RagChat, Long> {

	List<RagChat> findByCreatorIdAndScopeOrderByCreatedAtDescIdDesc(
			Long creatorId,
			RagChat.Scope scope,
			Pageable pageable
	);

	List<RagChat> findByCreatorIdAndScopeAndClassIdOrderByCreatedAtDescIdDesc(
			Long creatorId,
			RagChat.Scope scope,
			Long classId,
			Pageable pageable
	);

	List<RagChat> findByCreatorIdAndScopeAndDocumentIdOrderByCreatedAtDescIdDesc(
			Long creatorId,
			RagChat.Scope scope,
			Long documentId,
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

	void deleteByCreatorIdAndScopeAndDocumentId(
			Long creatorId,
			RagChat.Scope scope,
			Long documentId
	);

}
