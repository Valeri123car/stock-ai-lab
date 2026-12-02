package com.example.stocklab.service;

import com.example.stocklab.service.PortfeljSerija.Tocka;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.NavigableMap;
import java.util.TreeMap;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

/** US-08 (K4): krivulja rasti portfelja. */
class PortfeljSerijaTest {

    static final BigDecimal KAPITAL = new BigDecimal("1000");
    static final LocalDate SRE = LocalDate.of(2020, 1, 1);

    /** Pari "datum", "cena". */
    static NavigableMap<LocalDate, BigDecimal> cene(String... pari) {
        NavigableMap<LocalDate, BigDecimal> m = new TreeMap<>();
        for (int i = 0; i < pari.length; i += 2) {
            m.put(LocalDate.parse(pari[i]), new BigDecimal(pari[i + 1]));
        }
        return m;
    }

    @Test
    void izracunaj_enInstrument_tedenskeTocke() {
        // 1000 € pri ceni 100: 150 -> 1500, 120 -> 1200
        List<Tocka> tocke = PortfeljSerija.izracunaj(KAPITAL, SRE, SRE.plusWeeks(2),
                List.of(cene("2020-01-01", "100", "2020-01-08", "150", "2020-01-15", "120")));

        assertThat(tocke).extracting(Tocka::datum)
                .containsExactly(SRE, SRE.plusWeeks(1), SRE.plusWeeks(2));
        assertThat(tocke).extracting(t -> t.vrednost().toPlainString())
                .containsExactly("1000.00", "1500.00", "1200.00");
    }

    @Test
    void izracunaj_dvaNakupa_kapitalEnakomernoRazdeljen() {
        // 500 € v A (100 -> 200) = 1000, 500 € v B (100 -> 50) = 250
        List<Tocka> tocke = PortfeljSerija.izracunaj(KAPITAL, SRE, SRE.plusWeeks(1), List.of(
                cene("2020-01-01", "100", "2020-01-08", "200"),
                cene("2020-01-01", "100", "2020-01-08", "50")));

        assertThat(tocke.get(1).vrednost()).isEqualByComparingTo("1250.00");
    }

    @Test
    void izracunaj_odlocitveniDanVikend_uporabiZadnjoZnanoCeno() {
        LocalDate sobota = LocalDate.of(2020, 1, 4);
        List<Tocka> tocke = PortfeljSerija.izracunaj(KAPITAL, sobota, sobota.plusWeeks(1),
                List.of(cene("2020-01-03", "100", "2020-01-10", "110")));

        assertThat(tocke.get(0).datum()).isEqualTo(sobota);
        assertThat(tocke.get(0).vrednost()).isEqualByComparingTo("1000.00");
        assertThat(tocke.get(1).vrednost()).isEqualByComparingTo("1100.00");
    }

    @Test
    void izracunaj_konecMedTednom_zadnjaTockaJeNaKoncuVrednotenja() {
        List<Tocka> tocke = PortfeljSerija.izracunaj(KAPITAL, SRE, SRE.plusDays(10),
                List.of(cene("2020-01-01", "100", "2020-01-11", "130")));

        assertThat(tocke).extracting(Tocka::datum)
                .containsExactly(SRE, SRE.plusWeeks(1), SRE.plusDays(10));
        assertThat(tocke.get(2).vrednost()).isEqualByComparingTo("1300.00");
    }

    @Test
    void izracunaj_brezNakupa_vrednostJeVesCasKapital() {
        List<Tocka> tocke = PortfeljSerija.izracunaj(KAPITAL, SRE, SRE.plusWeeks(3), List.of());

        assertThat(tocke).hasSize(4)
                .allSatisfy(t -> assertThat(t.vrednost()).isEqualByComparingTo("1000.00"));
    }

    @Test
    void izracunaj_zadnjaTocka_seUjemaZVrednotenjemNaCent() {
        LocalDate konec = LocalDate.of(2022, 1, 1);
        List<NavigableMap<LocalDate, BigDecimal>> kupljeni = List.of(
                cene("2020-01-01", "73.4125", "2021-12-31", "177.5700"),
                cene("2020-01-01", "158.9600", "2021-12-31", "91.0300"),
                cene("2020-01-01", "3.1700", "2021-12-31", "4.0100"));

        List<Tocka> tocke = PortfeljSerija.izracunaj(KAPITAL, SRE, konec, kupljeni);
        BigDecimal vrednotenje = Vrednotenje.izracunaj(KAPITAL, SRE, konec, kupljeni.stream()
                .map(c -> new Vrednotenje.Postavka(true, c.floorEntry(SRE).getValue(), c.floorEntry(konec).getValue()))
                .toList()).koncnaVrednost();

        assertThat(tocke.get(tocke.size() - 1).vrednost()).isEqualByComparingTo(vrednotenje);
    }

    @Test
    void izracunaj_brezCeneNaZacetku_vrzeNapako() {
        assertThatThrownBy(() -> PortfeljSerija.izracunaj(KAPITAL, SRE, SRE.plusWeeks(1),
                List.of(cene("2020-01-08", "100"))))
                .isInstanceOf(IllegalStateException.class);
    }
}
