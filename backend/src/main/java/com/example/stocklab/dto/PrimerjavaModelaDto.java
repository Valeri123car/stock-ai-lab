package com.example.stocklab.dto;

import com.example.stocklab.service.PrimerjavaModelov;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

/**
 * Vrstica lestvice modelov čez eksperimente uporabnika (spec 004). Donos in delež pravilnih sta v %.
 * povprecniDelezPravilnih je null, če noben zagon modela nima izračunanega deleža.
 */
public record PrimerjavaModelaDto(
        Integer modelId,
        String model,
        int steviloEksperimentov,
        BigDecimal povprecniDonos,
        BigDecimal povprecniDelezPravilnih,
        List<EksperimentModelaDto> eksperimenti) {

    /** Donos modela v enem eksperimentu. */
    public record EksperimentModelaDto(Long id, LocalDate odlocitveniDatum, LocalDate konecVrednotenja,
                                       BigDecimal donos) {

        public static EksperimentModelaDto from(PrimerjavaModelov.EksperimentModela e) {
            return new EksperimentModelaDto(e.eksperimentId(), e.odlocitveniDatum(), e.konecVrednotenja(), e.donos());
        }
    }

    public static PrimerjavaModelaDto from(PrimerjavaModelov.Vrstica v) {
        return new PrimerjavaModelaDto(v.modelId(), v.model(), v.steviloEksperimentov(), v.povprecniDonos(),
                v.povprecniDelezPravilnih(), v.eksperimenti().stream().map(EksperimentModelaDto::from).toList());
    }
}
