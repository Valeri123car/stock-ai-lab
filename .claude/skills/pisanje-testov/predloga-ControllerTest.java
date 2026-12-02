// Predloga za test endpointa. Kopiraj v backend/src/test/java/com/example/stocklab/controller/
// in zamenjaj Primer*, pot "/api/..." in polja odgovora.
package com.example.stocklab.controller;

import com.example.stocklab.config.SecurityConfig;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.HttpStatus;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.web.server.ResponseStatusException;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.jwt;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(PrimerController.class)
@Import(SecurityConfig.class)
class PrimerControllerTest {

    @Autowired MockMvc mvc;

    @MockitoBean PrimerService primerService;
    @MockitoBean JwtDecoder jwtDecoder;

    @Test
    void najdi_brezZetona_vrne401() throws Exception {
        mvc.perform(get("/api/primeri/1")).andExpect(status().isUnauthorized());
    }

    @Test
    void najdi_tuj_vrne404() throws Exception {
        when(primerService.najdi(any(), eq(99L)))
                .thenThrow(new ResponseStatusException(HttpStatus.NOT_FOUND));

        mvc.perform(get("/api/primeri/99").with(jwt()))
                .andExpect(status().isNotFound());
    }

    @Test
    void najdi_lasten_vrne200() throws Exception {
        when(primerService.najdi(any(), eq(1L))).thenReturn(new PrimerDto(1L));

        mvc.perform(get("/api/primeri/1").with(jwt()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(1));
    }
}
