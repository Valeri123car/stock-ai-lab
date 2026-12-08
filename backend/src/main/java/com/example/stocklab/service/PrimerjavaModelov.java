package com.example.stocklab.service;

import com.example.stocklab.model.Status;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;

/**
 * Spec 004 (US-09): lestvica modelov čez vse eksperimente uporabnika. Čist izračun brez baze.
 * Šteje samo končane zagone z donosom; povprečje je navadno (vsak zagon šteje enako).
 */
public final class PrimerjavaModelov {

    /** En zagon modela v eksperimentu. */
    public record Zapis(Integer modelId, String model, Long eksperimentId, LocalDate odlocitveniDatum,
                        LocalDate konecVrednotenja, Status status, BigDecimal donos, BigDecimal delezPravilnih) {}

    /** Donos modela v enem eksperimentu. */
    public record EksperimentModela(Long eksperimentId, LocalDate odlocitveniDatum, LocalDate konecVrednotenja,
                                    BigDecimal donos) {}

    /** Vrstica lestvice. */
    public record Vrstica(Integer modelId, String model, int steviloEksperimentov, BigDecimal povprecniDonos,
                          BigDecimal povprecniDelezPravilnih, List<EksperimentModela> eksperimenti) {}

    private PrimerjavaModelov() {}

    public static List<Vrstica> lestvica(List<Zapis> zapisi) {
        Map<Integer, List<Zapis>> poModelu = new LinkedHashMap<>();
        zapisi.stream()
                .filter(z -> z.status() == Status.KONCANO && z.donos() != null)
                .forEach(z -> poModelu.computeIfAbsent(z.modelId(), k -> new ArrayList<>()).add(z));

        return poModelu.values().stream()
                .map(PrimerjavaModelov::vrstica)
                .sorted(Comparator.comparing(Vrstica::povprecniDonos).reversed())
                .toList();
    }

    private static Vrstica vrstica(List<Zapis> zagoni) {
        Zapis prvi = zagoni.get(0);
        int eksperimentov = (int) zagoni.stream().map(Zapis::eksperimentId).distinct().count();
        List<EksperimentModela> eksperimenti = zagoni.stream()
                .sorted(Comparator.comparing(Zapis::eksperimentId).reversed())
                .map(z -> new EksperimentModela(z.eksperimentId(), z.odlocitveniDatum(), z.konecVrednotenja(),
                        z.donos()))
                .toList();
        return new Vrstica(prvi.modelId(), prvi.model(), eksperimentov,
                povprecje(zagoni.stream().map(Zapis::donos).toList()),
                povprecje(zagoni.stream().map(Zapis::delezPravilnih).filter(Objects::nonNull).toList()),
                eksperimenti);
    }

    /** Povprečje na 2 decimalki; prazen seznam vrne null. */
    private static BigDecimal povprecje(List<BigDecimal> vrednosti) {
        if (vrednosti.isEmpty()) {
            return null;
        }
        BigDecimal vsota = vrednosti.stream().reduce(BigDecimal.ZERO, BigDecimal::add);
        return vsota.divide(BigDecimal.valueOf(vrednosti.size()), 2, RoundingMode.HALF_UP);
    }
}
