package com.example.stocklab.dto;

import com.example.stocklab.model.Eksperiment;
import com.example.stocklab.model.LlmModel;
import com.example.stocklab.model.Status;
import com.example.stocklab.model.Zagon;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class ExperimentSummaryDtoTest {

    @Test
    void from_vecKoncanihZagonov_vrneNajboljsiDonosInModel() {
        Eksperiment e = eksperiment(
                zagon("Gemma", Status.KONCANO, "12.50"),
                zagon("Nemotron", Status.KONCANO, "44.43"),
                zagon("Haiku", Status.KONCANO, "-3.10"));

        ExperimentSummaryDto dto = ExperimentSummaryDto.from(e);

        // največji med 12,50 %, 44,43 % in −3,10 %
        assertThat(dto.najboljsiDonos()).isEqualByComparingTo("44.43");
        assertThat(dto.najboljsiModel()).isEqualTo("Nemotron");
        assertThat(dto.modeli()).containsExactly("Gemma", "Nemotron", "Haiku");
    }

    @Test
    void from_neuspesenZagonBrezDonosa_gaPrezre() {
        Eksperiment e = eksperiment(
                zagon("Gemma", Status.NEUSPESNO, null),
                zagon("Nemotron", Status.KONCANO, "-5.00"));

        ExperimentSummaryDto dto = ExperimentSummaryDto.from(e);

        // edini končan zagon je tudi najboljši, četudi je donos negativen
        assertThat(dto.najboljsiDonos()).isEqualByComparingTo("-5.00");
        assertThat(dto.najboljsiModel()).isEqualTo("Nemotron");
    }

    @Test
    void from_brezKoncanihZagonov_vrneNull() {
        Eksperiment e = eksperiment(
                zagon("Gemma", Status.CAKA, null),
                zagon("Nemotron", Status.V_TEKU, null));

        ExperimentSummaryDto dto = ExperimentSummaryDto.from(e);

        assertThat(dto.najboljsiDonos()).isNull();
        assertThat(dto.najboljsiModel()).isNull();
    }

    private static Eksperiment eksperiment(Zagon... zagoni) {
        Eksperiment e = mock(Eksperiment.class);
        List<Zagon> seznam = List.of(zagoni);
        when(e.getStatus()).thenReturn(Status.KONCANO);
        when(e.getZagoni()).thenReturn(seznam);
        return e;
    }

    private static Zagon zagon(String ime, Status status, String donos) {
        LlmModel model = mock(LlmModel.class);
        when(model.getIme()).thenReturn(ime);
        Zagon z = mock(Zagon.class);
        when(z.getModel()).thenReturn(model);
        when(z.getStatus()).thenReturn(status);
        when(z.getDonos()).thenReturn(donos == null ? null : new BigDecimal(donos));
        return z;
    }
}
