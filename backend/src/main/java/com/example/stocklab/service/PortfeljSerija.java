package com.example.stocklab.service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.NavigableMap;

/**
 * US-08: vrednost portfelja skozi čas (tedenske točke in konec vrednotenja). Čista funkcija brez baze.
 * Pravila so enaka kot v {@link Vrednotenje}: kapital enakomerno med kupljene instrumente, zadnja znana cena.
 */
public final class PortfeljSerija {

    public record Tocka(LocalDate datum, BigDecimal vrednost) {}

    private PortfeljSerija() {}

    /**
     * @param kupljeni cene vsakega kupljenega instrumenta po datumu; vsak mora imeti ceno na dan "od" ali pred njim
     */
    public static List<Tocka> izracunaj(BigDecimal kapital, LocalDate od, LocalDate doDatuma,
                                        List<NavigableMap<LocalDate, BigDecimal>> kupljeni) {
        List<Tocka> tocke = new ArrayList<>();
        for (LocalDate d = od; d.isBefore(doDatuma); d = d.plusWeeks(1)) {
            tocke.add(tocka(kapital, od, d, kupljeni));
        }
        tocke.add(tocka(kapital, od, doDatuma, kupljeni));
        return tocke;
    }

    private static Tocka tocka(BigDecimal kapital, LocalDate od, LocalDate datum,
                               List<NavigableMap<LocalDate, BigDecimal>> kupljeni) {
        double vrednost = kapital.doubleValue();
        if (!kupljeni.isEmpty()) {
            double naInstrument = vrednost / kupljeni.size();
            vrednost = 0;
            for (NavigableMap<LocalDate, BigDecimal> cene : kupljeni) {
                vrednost += naInstrument * (cenaNaDan(cene, datum) / cenaNaDan(cene, od));
            }
        }
        return new Tocka(datum, BigDecimal.valueOf(vrednost).setScale(2, RoundingMode.HALF_UP));
    }

    private static double cenaNaDan(NavigableMap<LocalDate, BigDecimal> cene, LocalDate datum) {
        Map.Entry<LocalDate, BigDecimal> zadnja = cene.floorEntry(datum);
        if (zadnja == null) {
            throw new IllegalStateException("Ni cene do " + datum);
        }
        return zadnja.getValue().doubleValue();
    }
}
