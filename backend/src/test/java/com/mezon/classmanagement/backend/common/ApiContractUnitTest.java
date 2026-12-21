package com.mezon.classmanagement.backend.common;

import com.mezon.classmanagement.backend.common.dto.PageResponseDto;
import com.mezon.classmanagement.backend.common.dto.ResponseDTO;
import com.mezon.classmanagement.backend.common.exception.controller.GlobalExceptionController;
import com.mezon.classmanagement.backend.common.exception.entity.GlobalException;
import org.junit.jupiter.api.Test;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

class ApiContractUnitTest {

    @Test
    void globalExceptionSingleArgConstructorSetsHttpCode() {
        GlobalException ex = new GlobalException(GlobalException.Type.NOT_EXISTS);
        assertThat(ex.getCode()).isEqualTo(HttpStatus.NOT_FOUND.value());
    }

    @Test
    void pageResponseDtoMapsSpringPageDeterministically() {
        PageImpl<String> page = new PageImpl<>(List.of("a", "b"), PageRequest.of(1, 2), 5);
        PageResponseDto<String> dto = PageResponseDto.from(page);

        assertThat(dto.getContent()).containsExactly("a", "b");
        assertThat(dto.getPage()).isEqualTo(1);
        assertThat(dto.getSize()).isEqualTo(2);
        assertThat(dto.getTotalElements()).isEqualTo(5L);
        assertThat(dto.getTotalPages()).isEqualTo(3);
        assertThat(dto.isHasNext()).isTrue();
        assertThat(dto.isHasPrevious()).isTrue();
    }

    @Test
    void globalExceptionControllerMapsAccessDeniedTo403Json() {
        GlobalExceptionController controller = new GlobalExceptionController();
        ResponseEntity<ResponseDTO<Void>> res = controller.handleAccessDenied(new AccessDeniedException("Denied"));

        assertThat(res.getStatusCode()).isEqualTo(HttpStatus.FORBIDDEN);
        assertThat(res.getBody()).isNotNull();
        assertThat(res.getBody().getSuccess()).isFalse();
        assertThat(res.getBody().getCode()).isEqualTo(403);
        assertThat(res.getBody().getMessage()).isEqualTo("Denied");
    }
}
