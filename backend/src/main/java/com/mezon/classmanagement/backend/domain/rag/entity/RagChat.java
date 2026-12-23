package com.mezon.classmanagement.backend.domain.rag.entity;

import com.mezon.classmanagement.backend.domain.auth.entity.User;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import lombok.AccessLevel;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.experimental.FieldDefaults;

import java.time.Instant;

@Entity
@FieldDefaults(level = AccessLevel.PRIVATE)
@Setter
@Getter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Table(
		name = "rag_chats",
		indexes = {
				@Index(name = "idx_rag_chats_user_scope_ctx", columnList = "creator_user_id, scope, class_id, document_id, created_at DESC"),
				@Index(name = "idx_rag_chats_user_scope_created", columnList = "creator_user_id, scope, created_at DESC, id DESC")
		}
)
public class RagChat {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	@Column(name = "id", nullable = false)
	Long id;

	@Column(name = "question", nullable = false)
	String question;

	@Column(name = "answer", nullable = false)
	String answer;

	@Enumerated(EnumType.STRING)
	@Column(name = "scope", nullable = false, length = 20)
	Scope scope;

	public enum Scope {
		GLOBAL,
		CLASS,
		DOCUMENT
	}

	@Column(name = "class_id")
	Long classId;

	@Column(name = "document_id")
	Long documentId;

	@ManyToOne(fetch = FetchType.LAZY)
	@JoinColumn(name = "creator_user_id", nullable = false)
	User creator;

	@Column(name = "created_at", nullable = false, insertable = false, updatable = false)
	Instant createdAt;

	@PrePersist
	public void prePersist() {
		if (scope == null) {
			scope = Scope.GLOBAL;
		}
	}

}