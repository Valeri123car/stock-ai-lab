package com.example.stocklab.controller;

import com.example.stocklab.config.SecurityConfig;
import com.example.stocklab.dto.ExperimentDto;
import com.example.stocklab.dto.ExperimentSummaryDto;
import com.example.stocklab.dto.PrimerjavaModelaDto;
import com.example.stocklab.dto.RezultatiDto;
import com.example.stocklab.service.ExperimentRunner;
import com.example.stocklab.service.ExperimentService;
import com.example.stocklab.service.NeveljavniPodatkiException;
import com.example.stocklab.service.RezultatiService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.jwt;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(ExperimentController.class)
@Import(SecurityConfig.class)
class ExperimentControllerTest {

    static final UUID USER = UUID.fromString("11111111-1111-1111-1111-111111111111");

    static final String TELO = """
            {"instrumentIds":[1,2],"odlocitveniDatum":"2018-01-02","letaZgodovine":3,
             "konecVrednotenja":"2023-01-02","kapital":10000,"modelIds":[1]}
            """;

    @Autowired MockMvc mvc;

    @MockitoBean ExperimentService experimentService;
    @MockitoBean ExperimentRunner experimentRunner;
    @MockitoBean RezultatiService rezultatiService;
    @MockitoBean JwtDecoder jwtDecoder;

    static ExperimentDto dto(String status) {
        return new ExperimentDto(5L, LocalDate.of(2018, 1, 2), 3, LocalDate.of(2023, 1, 2),
                new BigDecimal("10000.00"), status, Instant.now(), List.of(),
                List.of(new ExperimentDto.ZagonDto(10L, 1, "Gemma", false, status, null,
                        null, null, null, null, null)));
    }

    @Test
    void create_brezZetona_vrne401() throws Exception {
        mvc.perform(post("/api/experiments").contentType(MediaType.APPLICATION_JSON).content(TELO))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void create_veljaven_vrne201InStatusCaka() throws Exception {
        when(experimentService.create(any(), any())).thenReturn(dto("CAKA"));

        mvc.perform(post("/api/experiments").with(jwt())
                        .contentType(MediaType.APPLICATION_JSON).content(TELO))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").value(5))
                .andExpect(jsonPath("$.status").value("CAKA"))
                .andExpect(jsonPath("$.zagoni[0].status").value("CAKA"));
    }

    @Test
    void create_neveljaven_vrne400ZNapakamiPoPoljih() throws Exception {
        when(experimentService.create(any(), any()))
                .thenThrow(new NeveljavniPodatkiException(Map.of("kapital", "Kapital mora biti večji od 0 €")));

        mvc.perform(post("/api/experiments").with(jwt())
                        .contentType(MediaType.APPLICATION_JSON).content(TELO))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.napake.kapital").exists());
    }

    @Test
    void najdi_tuj_vrne404() throws Exception {
        when(experimentService.najdi(any(), eq(99L)))
                .thenThrow(new ResponseStatusException(HttpStatus.NOT_FOUND));

        mvc.perform(get("/api/experiments/99").with(jwt()))
                .andExpect(status().isNotFound());
    }

    @Test
    void moji_brezZetona_vrne401() throws Exception {
        mvc.perform(get("/api/experiments")).andExpect(status().isUnauthorized());
    }

    @Test
    void primerjavaModelov_brezZetona_vrne401() throws Exception {
        mvc.perform(get("/api/experiments/model-comparison")).andExpect(status().isUnauthorized());
    }

    @Test
    void primerjavaModelov_prijavljen_vrne200ZLestvico() throws Exception {
        when(experimentService.primerjavaModelov(any())).thenReturn(List.of(
                new PrimerjavaModelaDto(3, "Llama", 2, new BigDecimal("4.15"), new BigDecimal("62.50"), List.of(
                        new PrimerjavaModelaDto.EksperimentModelaDto(6L, LocalDate.of(2020, 1, 2),
                                LocalDate.of(2021, 1, 4), new BigDecimal("6.30"))))));

        mvc.perform(get("/api/experiments/model-comparison").with(jwt()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].modelId").value(3))
                .andExpect(jsonPath("$[0].model").value("Llama"))
                .andExpect(jsonPath("$[0].steviloEksperimentov").value(2))
                .andExpect(jsonPath("$[0].povprecniDonos").value(4.15))
                .andExpect(jsonPath("$[0].povprecniDelezPravilnih").value(62.50))
                .andExpect(jsonPath("$[0].eksperimenti[0].id").value(6))
                .andExpect(jsonPath("$[0].eksperimenti[0].odlocitveniDatum").value("2020-01-02"))
                .andExpect(jsonPath("$[0].eksperimenti[0].donos").value(6.30));
    }

    @Test
    void moji_prijavljen_vrne200ZNajboljsimDonosom() throws Exception {
        when(experimentService.moji(any())).thenReturn(List.of(
                new ExperimentSummaryDto(6L, LocalDate.of(2021, 11, 4), LocalDate.of(2026, 11, 4),
                        new BigDecimal("10000.00"), "KONCANO", 8, List.of("Gemma", "Nemotron"),
                        Instant.parse("2026-12-07T17:19:00Z"), new BigDecimal("44.43"), "Nemotron"),
                new ExperimentSummaryDto(5L, LocalDate.of(2020, 1, 2), LocalDate.of(2023, 1, 2),
                        new BigDecimal("5000.00"), "CAKA", 3, List.of("Gemma"),
                        Instant.parse("2026-12-06T10:00:00Z"), null, null)));

        mvc.perform(get("/api/experiments").with(jwt()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].id").value(6))
                .andExpect(jsonPath("$[0].najboljsiDonos").value(44.43))
                .andExpect(jsonPath("$[0].najboljsiModel").value("Nemotron"))
                .andExpect(jsonPath("$[1].najboljsiDonos").isEmpty())
                .andExpect(jsonPath("$[1].najboljsiModel").isEmpty());
    }

    @Test
    void run_brezZetona_vrne401() throws Exception {
        mvc.perform(post("/api/experiments/5/run")).andExpect(status().isUnauthorized());
        verify(experimentRunner, never()).izvedi(any(), any());
    }

    @Test
    void run_vrne202InZazeneVOzadju() throws Exception {
        when(experimentService.zacni(any(), eq(5L))).thenReturn(dto("V_TEKU"));

        mvc.perform(post("/api/experiments/5/run").with(jwt().jwt(j -> j.subject(USER.toString()))))
                .andExpect(status().isAccepted())
                .andExpect(jsonPath("$.status").value("V_TEKU"));

        verify(experimentRunner).izvedi(5L, USER);
    }

    @Test
    void run_zeZagnan_vrne409InNeZazene() throws Exception {
        when(experimentService.zacni(any(), eq(5L)))
                .thenThrow(new ResponseStatusException(HttpStatus.CONFLICT, "Eksperiment je že zagnan"));

        mvc.perform(post("/api/experiments/5/run").with(jwt()))
                .andExpect(status().isConflict());

        verify(experimentRunner, never()).izvedi(any(), any());
    }

    @Test
    void results_brezZetona_vrne401() throws Exception {
        mvc.perform(get("/api/experiments/5/results")).andExpect(status().isUnauthorized());
    }

    @Test
    void results_lasten_vrne200ZOdlocitvamiInKrivuljo() throws Exception {
        var odlocitev = new RezultatiDto.OdlocitevDto(1L, "S042", "AAPL", "Apple Inc.", "KUPI", "raste",
                new BigDecimal("50.00"), true);
        var vrednost = new RezultatiDto.VrednostDto(LocalDate.of(2018, 1, 2), new BigDecimal("10000.00"));
        when(rezultatiService.rezultati(any(), eq(5L))).thenReturn(new RezultatiDto(5L, new BigDecimal("10000.00"),
                List.of(new RezultatiDto.ZagonRezultatDto(10L, "Gemma", new BigDecimal("50.00"),
                        List.of(odlocitev), List.of(vrednost)))));

        mvc.perform(get("/api/experiments/5/results").with(jwt()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.zagoni[0].odlocitve[0].ticker").value("AAPL"))
                .andExpect(jsonPath("$.zagoni[0].odlocitve[0].oznaka").value("S042"))
                .andExpect(jsonPath("$.zagoni[0].odlocitve[0].utemeljitev").value("raste"))
                .andExpect(jsonPath("$.zagoni[0].vrednosti[0].datum").value("2018-01-02"));
    }

    @Test
    void results_tuj_vrne404() throws Exception {
        when(rezultatiService.rezultati(any(), eq(99L)))
                .thenThrow(new ResponseStatusException(HttpStatus.NOT_FOUND));

        mvc.perform(get("/api/experiments/99/results").with(jwt()))
                .andExpect(status().isNotFound());
    }

    @Test
    void results_nezakljucen_vrne409() throws Exception {
        when(rezultatiService.rezultati(any(), eq(5L)))
                .thenThrow(new ResponseStatusException(HttpStatus.CONFLICT, "Eksperiment še ni zaključen"));

        mvc.perform(get("/api/experiments/5/results").with(jwt()))
                .andExpect(status().isConflict());
    }

    @Test
    void results_urejanje_niMogoce() throws Exception {
        mvc.perform(put("/api/experiments/5/results").with(jwt())
                        .contentType(MediaType.APPLICATION_JSON).content("{}"))
                .andExpect(status().isMethodNotAllowed());
    }
}
