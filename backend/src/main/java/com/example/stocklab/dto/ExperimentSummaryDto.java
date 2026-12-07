package com.example.stocklab.dto;

import com.example.stocklab.model.Eksperiment;
import com.example.stocklab.model.Status;
import com.example.stocklab.model.Zagon;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.Comparator;
import java.util.List;
import java.util.Optional;

/**
 * Vrstica v seznamu "moji eksperimenti".
 * najboljsiDonos (v %) in najboljsiModel sta null, dokler noben zagon ni končan (spec 003, K3).
 */
public record ExperimentSummaryDto(
        Long id,
        LocalDate odlocitveniDatum,
        LocalDate konecVrednotenja,
        BigDecimal kapital,
        String status,
        int steviloInstrumentov,
        List<String> modeli,
        Instant ustvarjen,
        BigDecimal najboljsiDonos,
        String najboljsiModel) {

    public static ExperimentSummaryDto from(Eksperiment e) {
        Optional<Zagon> najboljsi = e.getZagoni().stream()
                .filter(z -> z.getStatus() == Status.KONCANO && z.getDonos() != null)
                .max(Comparator.comparing(Zagon::getDonos));
        return new ExperimentSummaryDto(
                e.getId(),
                e.getOdlocitveniDatum(),
                e.getKonecVrednotenja(),
                e.getKapital(),
                e.getStatus().name(),
                e.getInstrumenti().size(),
                e.getZagoni().stream().map(z -> z.getModel().getIme()).toList(),
                e.getUstvarjen(),
                najboljsi.map(Zagon::getDonos).orElse(null),
                najboljsi.map(z -> z.getModel().getIme()).orElse(null));
    }
}
