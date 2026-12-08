package com.example.stocklab.service;

import com.example.stocklab.model.Status;
import com.example.stocklab.service.PrimerjavaModelov.Vrstica;
import com.example.stocklab.service.PrimerjavaModelov.Zapis;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

/** Spec 004: lestvica modelov čez eksperimente. */
class PrimerjavaModelovTest {

    static final LocalDate OD = LocalDate.of(2020, 1, 2);
    static final LocalDate DO = LocalDate.of(2021, 1, 4);

    static Zapis zapis(int modelId, String model, long eksperimentId, Status status, String donos, String delez) {
        return new Zapis(modelId, model, eksperimentId, OD, DO, status,
                donos == null ? null : new BigDecimal(donos), delez == null ? null : new BigDecimal(delez));
    }

    @Test
    void lestvica_vecEksperimentov_vrnePovprecjaInStevilo() {
        List<Vrstica> v = PrimerjavaModelov.lestvica(List.of(
                zapis(1, "Gemma", 5, Status.KONCANO, "10.00", "50.00"),
                zapis(1, "Gemma", 6, Status.KONCANO, "-3.00", "75.00")));

        assertThat(v).hasSize(1);
        assertThat(v.get(0).steviloEksperimentov()).isEqualTo(2);
        assertThat(v.get(0).povprecniDonos()).isEqualByComparingTo("3.50");
        assertThat(v.get(0).povprecniDelezPravilnih()).isEqualByComparingTo("62.50");
    }

    @Test
    void lestvica_nekoncaniInBrezDonosa_seNeStejejo() {
        List<Vrstica> v = PrimerjavaModelov.lestvica(List.of(
                zapis(1, "Gemma", 5, Status.KONCANO, "10.00", "50.00"),
                zapis(1, "Gemma", 6, Status.NEUSPESNO, null, null),
                zapis(1, "Gemma", 7, Status.V_TEKU, null, null),
                zapis(2, "Llama", 5, Status.KONCANO, null, null),
                zapis(3, "Qwen", 5, Status.NEUSPESNO, "99.00", "100.00")));

        assertThat(v).extracting(Vrstica::model).containsExactly("Gemma");
        assertThat(v.get(0).steviloEksperimentov()).isEqualTo(1);
        assertThat(v.get(0).eksperimenti()).extracting(e -> e.eksperimentId()).containsExactly(5L);
    }

    @Test
    void lestvica_prazenVhod_vrnePrazno() {
        assertThat(PrimerjavaModelov.lestvica(List.of())).isEmpty();
    }

    @Test
    void lestvica_razvrstiPoPovprecnemDonosuPadajoce() {
        List<Vrstica> v = PrimerjavaModelov.lestvica(List.of(
                zapis(1, "Gemma", 5, Status.KONCANO, "1.00", "50.00"),
                zapis(2, "Llama", 5, Status.KONCANO, "20.00", "50.00"),
                zapis(3, "Qwen", 5, Status.KONCANO, "-5.00", "50.00")));

        assertThat(v).extracting(Vrstica::model).containsExactly("Llama", "Gemma", "Qwen");
    }

    @Test
    void lestvica_eksperimentiModela_najnovejsiPrvi() {
        List<Vrstica> v = PrimerjavaModelov.lestvica(List.of(
                zapis(1, "Gemma", 5, Status.KONCANO, "1.00", "50.00"),
                zapis(1, "Gemma", 9, Status.KONCANO, "2.00", "50.00"),
                zapis(1, "Gemma", 7, Status.KONCANO, "3.00", "50.00")));

        assertThat(v.get(0).eksperimenti()).extracting(e -> e.eksperimentId()).containsExactly(9L, 7L, 5L);
    }

    @Test
    void lestvica_istiEksperimentDvakrat_steteEnkrat() {
        List<Vrstica> v = PrimerjavaModelov.lestvica(List.of(
                zapis(1, "Gemma", 5, Status.KONCANO, "10.00", "50.00"),
                zapis(1, "Gemma", 5, Status.KONCANO, "20.00", "100.00")));

        assertThat(v.get(0).steviloEksperimentov()).isEqualTo(1);
        assertThat(v.get(0).povprecniDonos()).isEqualByComparingTo("15.00");
    }

    @Test
    void lestvica_delezBrezVrednosti_neZnizaPovprecja() {
        List<Vrstica> v = PrimerjavaModelov.lestvica(List.of(
                zapis(1, "Gemma", 5, Status.KONCANO, "10.00", "80.00"),
                zapis(1, "Gemma", 6, Status.KONCANO, "10.00", null)));

        assertThat(v.get(0).povprecniDelezPravilnih()).isEqualByComparingTo("80.00");
    }

    @Test
    void lestvica_povprecjeZaokrozenoNaDveDecimalki() {
        List<Vrstica> v = PrimerjavaModelov.lestvica(List.of(
                zapis(1, "Gemma", 5, Status.KONCANO, "1.00", "100.00"),
                zapis(1, "Gemma", 6, Status.KONCANO, "1.00", "0.00"),
                zapis(1, "Gemma", 7, Status.KONCANO, "2.00", "0.00")));

        assertThat(v.get(0).povprecniDonos()).isEqualByComparingTo("1.33");
        assertThat(v.get(0).povprecniDelezPravilnih()).isEqualByComparingTo("33.33");
    }
}
