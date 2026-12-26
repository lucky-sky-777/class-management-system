package com.mezon.classmanagement.backend.domain.clazz.entity;

import com.mezon.classmanagement.backend.common.util.CodeGenerator;
import com.mezon.classmanagement.backend.common.util.DateTimeUtils;
import com.mezon.classmanagement.backend.domain.auth.entity.User;
import com.mezon.classmanagement.backend.infrastructure.vector.converter.impl.Vector1536Converter;
import com.mezon.classmanagement.backend.infrastructure.vector.entity.impl.Vector1536;
import jakarta.persistence.Column;
import jakarta.persistence.Convert;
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
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.time.Instant;

@Entity
@FieldDefaults(level = AccessLevel.PRIVATE)
@Setter
@Getter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Table(
		name = "classes",
		indexes = {
				@Index(
						name = "index_classes_code",
						columnList = "code"
				),
				@Index(
						name = "idx_classes_owner_user_id",
						columnList = "owner_user_id"
				),
				@Index(
						name = "idx_classes_privacy_created_at",
						columnList = "privacy, created_at DESC"
				)
		}
)
public class Class {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	@Column(name = "id", nullable = false)
	Long id;

	@ManyToOne(fetch = FetchType.LAZY)
	@JoinColumn(name = "owner_user_id", nullable = false)
	User owner;

	@Column(name = "name", nullable = false)
	String name;

	@Column(name = "description", nullable = true)
	String description;

	@Column(name = "code", nullable = false, unique = true)
	String code;

	@Column(name = "avatar_url", nullable = true)
	String avatarUrl;

	@Enumerated(EnumType.STRING)
	@Column(name = "privacy", nullable = false)
	Privacy privacy;

	@Column(name = "external_ai_enabled", nullable = false)
	Boolean externalAiEnabled;

	@JdbcTypeCode(value = SqlTypes.VECTOR)
	@Convert(converter = Vector1536Converter.class)
	@Column(name = "embedding", columnDefinition = "vector(1536)", nullable = false)
	Vector1536 embedding;

	@Column(name = "created_at", nullable = false, insertable = false, updatable = false)
	Instant createdAt;

	public enum Privacy {
		PUBLIC,
		PRIVATE
	}

	@PrePersist
	public void prePersist() {
		if (name == null) {
			name = "Class_" + DateTimeUtils.currentTimestamp();
		}
		if (code == null) {
			code = CodeGenerator.generate(7);
		}
		if (privacy == null) {
			privacy = Privacy.PRIVATE;
		}
		if (externalAiEnabled == null) externalAiEnabled = privacy == Privacy.PUBLIC;
		if (embedding == null) {
			embedding = new Vector1536();
		}
	}

	public static Class create(Long id) {
		return Class.builder()
				.id(id)
				.build();
	}

}
