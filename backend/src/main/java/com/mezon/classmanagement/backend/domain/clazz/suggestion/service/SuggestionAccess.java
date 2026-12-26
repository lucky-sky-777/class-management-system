package com.mezon.classmanagement.backend.domain.clazz.suggestion.service;

import com.mezon.classmanagement.backend.common.security.OpaqueToken;
import com.mezon.classmanagement.backend.common.security.TokenSecurity;
import com.mezon.classmanagement.backend.common.exception.entity.GlobalException;
import com.mezon.classmanagement.backend.domain.classuser.classuser_request.dto.CreateClassUserRequestRequestDto;
import com.mezon.classmanagement.backend.domain.classuser.classuser_request.service.ClassUserRequestService;
import com.mezon.classmanagement.backend.domain.clazz.entity.Class;
import com.mezon.classmanagement.backend.domain.clazz.suggestion.dto.ClassSuggestionResponseDto;
import com.mezon.classmanagement.backend.domain.clazz.repository.ClassRepository;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Service
@RequiredArgsConstructor
public class SuggestionAccess {
    public record PrivateSuggestion(String name, String description, @JsonProperty("request_token") String token) {}
    public record Join(@JsonProperty("request_token") String token) {}

    private final ClassSuggestionService suggestions;
    private final ClassRepository classes;
    private final JdbcTemplate jdbc;
    private final ClassUserRequestService requests;

    @Transactional
    public List<Object> visible(Long actor, int limit) {
        TokenSecurity.requireSelf(actor);
        return suggestions.getSuggestions(actor, limit).stream().map(item -> present(actor, item)).toList();
    }

    private Object present(Long actor, ClassSuggestionResponseDto item) {
        if (item.getPrivacy() == Class.Privacy.PUBLIC) return item;
        String token = OpaqueToken.generate();
        jdbc.update("""
            insert into suggestion_tokens(token_hash,user_id,class_id,expires_at)
            values(?,?,?,now()+interval '15 minutes')
            """, OpaqueToken.hash(token), actor, item.getId());
        return new PrivateSuggestion(item.getName(), item.getDescription(), token);
    }

    @Transactional
    public void join(Join request) {
        Long actor = TokenSecurity.requireActor();
        Long id = jdbc.query("""
            delete from suggestion_tokens where token_hash=? and user_id=? and expires_at>now()
            returning class_id
            """, (rs, row) -> rs.getLong(1), OpaqueToken.hash(request.token()), actor).stream().findFirst()
                .orElseThrow(() -> new GlobalException(GlobalException.Type.INVALID_REQUEST));
        classes.findLockedById(id).filter(c -> c.getPrivacy() == Class.Privacy.PRIVATE)
                .orElseThrow(() -> new GlobalException(GlobalException.Type.PERMISSION_DENIED));
        if (!Boolean.TRUE.equals(jdbc.queryForObject("""
            select exists(select 1 from class_users cu join friends f on
                (cu.user_id=f.user_1_id and f.user_2_id=?) or (cu.user_id=f.user_2_id and f.user_1_id=?)
                where cu.class_id=?)
            """, Boolean.class, actor, actor, id))) throw new GlobalException(GlobalException.Type.PERMISSION_DENIED);
        requests.create(id, actor, CreateClassUserRequestRequestDto.builder().build());
    }
}
