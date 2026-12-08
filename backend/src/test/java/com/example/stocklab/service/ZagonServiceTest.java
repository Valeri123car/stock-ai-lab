package com.example.stocklab.service;

import com.example.stocklab.model.Eksperiment;
import com.example.stocklab.model.LlmModel;
import com.example.stocklab.model.Status;
import com.example.stocklab.model.Uporabnik;
import com.example.stocklab.model.Zagon;
import com.example.stocklab.repository.EksperimentRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Set;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoMoreInteractions;
import static org.mockito.Mockito.when;

/** Zagoni, ki jih je prekinil ponovni zagon strežnika, ne smejo ostati »v teku«. */
@ExtendWith(MockitoExtension.class)
class ZagonServiceTest {

    @Mock EksperimentRepository eksperimentRepository;
    @InjectMocks ZagonService service;

    static Eksperiment eksperimentVTeku() {
        Eksperiment e = new Eksperiment(mock(Uporabnik.class), LocalDate.of(2020, 1, 1), 1,
                LocalDate.of(2021, 1, 1), new BigDecimal("1000"), Set.of());
        e.setStatus(Status.V_TEKU);
        return e;
    }

    @Test
    void prekiniNedokoncane_zagonVTekuInCaka_obaNeuspesnaZRazlogom() {
        Eksperiment e = eksperimentVTeku();
        Zagon vTeku = e.dodajZagon(mock(LlmModel.class));
        vTeku.setStatus(Status.V_TEKU);
        Zagon caka = e.dodajZagon(mock(LlmModel.class));
        when(eksperimentRepository.findByStatus(Status.V_TEKU)).thenReturn(List.of(e));

        service.prekiniNedokoncane();

        assertThat(List.of(vTeku, caka)).allSatisfy(z -> {
            assertThat(z.getStatus()).isEqualTo(Status.NEUSPESNO);
            assertThat(z.getNapaka()).isEqualTo(ZagonService.RAZLOG_PONOVNI_ZAGON);
        });
        assertThat(e.getStatus()).isEqualTo(Status.NEUSPESNO);
    }

    @Test
    void prekiniNedokoncane_enModelZeKoncan_eksperimentKoncanInRezultatOstane() {
        Eksperiment e = eksperimentVTeku();
        Zagon koncan = e.dodajZagon(mock(LlmModel.class));
        koncan.setStatus(Status.KONCANO);
        Zagon vTeku = e.dodajZagon(mock(LlmModel.class));
        vTeku.setStatus(Status.V_TEKU);
        when(eksperimentRepository.findByStatus(Status.V_TEKU)).thenReturn(List.of(e));

        service.prekiniNedokoncane();

        assertThat(koncan.getStatus()).isEqualTo(Status.KONCANO);
        assertThat(koncan.getNapaka()).isNull();
        assertThat(vTeku.getStatus()).isEqualTo(Status.NEUSPESNO);
        assertThat(e.getStatus()).isEqualTo(Status.KONCANO);
    }

    @Test
    void prekiniNedokoncane_niEksperimentovVTeku_neNarediNicesar() {
        when(eksperimentRepository.findByStatus(Status.V_TEKU)).thenReturn(List.of());

        service.prekiniNedokoncane();

        verify(eksperimentRepository).findByStatus(Status.V_TEKU);
        verifyNoMoreInteractions(eksperimentRepository);
    }
}
