package com.example.stocklab.service;

import com.example.stocklab.dto.RezultatiDto;
import com.example.stocklab.model.Eksperiment;
import com.example.stocklab.model.LlmModel;
import com.example.stocklab.model.Odlocitev;
import com.example.stocklab.model.OdlocitevTip;
import com.example.stocklab.model.Status;
import com.example.stocklab.model.Stock;
import com.example.stocklab.model.StockPrice;
import com.example.stocklab.model.StockPriceId;
import com.example.stocklab.model.Zagon;
import com.example.stocklab.repository.EksperimentRepository;
import com.example.stocklab.repository.StockPriceRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Arrays;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.lenient;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

/** US-08: rezultati eksperimenta za avtorja. */
@ExtendWith(MockitoExtension.class)
class RezultatiServiceTest {

    static final UUID USER = UUID.fromString("11111111-1111-1111-1111-111111111111");
    static final LocalDate OD = LocalDate.of(2020, 1, 1);
    static final LocalDate DO = LocalDate.of(2020, 1, 15);

    @Mock EksperimentRepository eksperimentRepository;
    @Mock StockPriceRepository stockPriceRepository;
    @InjectMocks RezultatiService service;

    static Jwt jwt() {
        return Jwt.withTokenValue("t").header("alg", "none").subject(USER.toString()).build();
    }

    static Stock stock(long id, String ticker, String oznaka) {
        Stock s = mock(Stock.class);
        lenient().when(s.getId()).thenReturn(id);
        lenient().when(s.getTicker()).thenReturn(ticker);
        lenient().when(s.getIme()).thenReturn(ticker + " d.d.");
        lenient().when(s.getAnonOznaka()).thenReturn(oznaka);
        return s;
    }

    static Odlocitev odlocitev(Stock s, OdlocitevTip tip, String donos, boolean pravilna) {
        String utemeljitev = "ker " + s.getTicker();   // klic mocka znotraj thenReturn(...) bi prekinil stubanje
        Odlocitev o = mock(Odlocitev.class);
        lenient().when(o.getStock()).thenReturn(s);
        lenient().when(o.getOdlocitev()).thenReturn(tip);
        lenient().when(o.getUtemeljitev()).thenReturn(utemeljitev);
        lenient().when(o.getDonosInstrumenta()).thenReturn(new BigDecimal(donos));
        lenient().when(o.getPravilna()).thenReturn(pravilna);
        return o;
    }

    static Zagon zagon(long id, String model, Status status, String donos, Odlocitev... odlocitve) {
        LlmModel m = mock(LlmModel.class);
        lenient().when(m.getIme()).thenReturn(model);
        Zagon z = mock(Zagon.class);
        lenient().when(z.getId()).thenReturn(id);
        lenient().when(z.getModel()).thenReturn(m);
        lenient().when(z.getStatus()).thenReturn(status);
        lenient().when(z.getDonos()).thenReturn(donos == null ? null : new BigDecimal(donos));
        lenient().when(z.getOdlocitve()).thenReturn(Arrays.asList(odlocitve));
        return z;
    }

    void eksperiment(Status status, Zagon... zagoni) {
        Eksperiment e = mock(Eksperiment.class);
        lenient().when(e.getId()).thenReturn(5L);
        lenient().when(e.getStatus()).thenReturn(status);
        lenient().when(e.getKapital()).thenReturn(new BigDecimal("1000.00"));
        lenient().when(e.getOdlocitveniDatum()).thenReturn(OD);
        lenient().when(e.getKonecVrednotenja()).thenReturn(DO);
        lenient().when(e.getZagoni()).thenReturn(List.of(zagoni));
        when(eksperimentRepository.findByIdAndUporabnikId(5L, USER)).thenReturn(Optional.of(e));
    }

    static StockPrice cena(LocalDate datum, String vrednost) {
        StockPriceId id = mock(StockPriceId.class);
        lenient().when(id.getDatum()).thenReturn(datum);
        StockPrice p = mock(StockPrice.class);
        lenient().when(p.getId()).thenReturn(id);
        lenient().when(p.getCena()).thenReturn(new BigDecimal(vrednost));
        return p;
    }

    /** Cena 100 dan pred odločitvijo, nato "konec" na koncu vrednotenja. */
    void cene(long stockId, String konec) {
        StockPrice zacetna = cena(OD.minusDays(1), "100");
        StockPrice zadnja = cena(DO, konec);
        when(stockPriceRepository.findFirstByIdStockIdAndIdDatumLessThanEqualOrderByIdDatumDesc(stockId, OD))
                .thenReturn(Optional.of(zacetna));
        when(stockPriceRepository.findByIdStockIdAndIdDatumBetweenOrderByIdDatum(stockId, OD, DO))
                .thenReturn(List.of(zadnja));
    }

    @Test
    void rezultati_koncan_vrneOdlocitveZRazkritimiInstrumenti() {
        Stock a = stock(1, "AAPL", "S042");
        Stock b = stock(2, "ZZZ", "S007");
        eksperiment(Status.KONCANO, zagon(10, "Gemma", Status.KONCANO, "50.00",
                odlocitev(b, OdlocitevTip.NE_KUPI, "-20.00", true),
                odlocitev(a, OdlocitevTip.KUPI, "50.00", true)));
        cene(1, "150");

        RezultatiDto r = service.rezultati(jwt(), 5L);

        var zagon = r.zagoni().get(0);
        assertThat(zagon.model()).isEqualTo("Gemma");
        // razvrščeno po tickerju
        assertThat(zagon.odlocitve()).extracting(RezultatiDto.OdlocitevDto::ticker).containsExactly("AAPL", "ZZZ");
        var prva = zagon.odlocitve().get(0);
        assertThat(prva.oznaka()).isEqualTo("S042");
        assertThat(prva.ime()).isEqualTo("AAPL d.d.");
        assertThat(prva.odlocitev()).isEqualTo("KUPI");
        assertThat(prva.utemeljitev()).isEqualTo("ker AAPL");
        assertThat(prva.donos()).isEqualByComparingTo("50.00");
        assertThat(prva.pravilna()).isTrue();
        // 1000 € v AAPL 100 -> 150
        assertThat(zagon.vrednosti().get(0).vrednost()).isEqualByComparingTo("1000.00");
        assertThat(zagon.vrednosti().get(zagon.vrednosti().size() - 1).vrednost()).isEqualByComparingTo("1500.00");
        // za instrument z NE_KUPI cen ne potrebujemo
        verify(stockPriceRepository, never())
                .findByIdStockIdAndIdDatumBetweenOrderByIdDatum(2L, OD, DO);
    }

    @Test
    void rezultati_vecModelov_razvrsceniPoDonosuInCenePrebraneEnkrat() {
        Stock a = stock(1, "AAPL", "S042");
        eksperiment(Status.KONCANO,
                zagon(10, "Slabsi", Status.KONCANO, "0.00", odlocitev(a, OdlocitevTip.NE_KUPI, "50.00", false)),
                zagon(11, "Boljsi", Status.KONCANO, "50.00", odlocitev(a, OdlocitevTip.KUPI, "50.00", true)),
                zagon(12, "Enak", Status.KONCANO, "50.00", odlocitev(a, OdlocitevTip.KUPI, "50.00", true)));
        cene(1, "150");

        RezultatiDto r = service.rezultati(jwt(), 5L);

        assertThat(r.zagoni()).extracting(RezultatiDto.ZagonRezultatDto::model)
                .containsExactly("Boljsi", "Enak", "Slabsi");
        verify(stockPriceRepository, times(1))
                .findByIdStockIdAndIdDatumBetweenOrderByIdDatum(1L, OD, DO);
    }

    @Test
    void rezultati_neuspesniZagoni_niso_vkljuceni() {
        eksperiment(Status.NEUSPESNO, zagon(10, "Gemma", Status.NEUSPESNO, null));

        assertThat(service.rezultati(jwt(), 5L).zagoni()).isEmpty();
    }

    @Test
    void rezultati_tuj_vrne404() {
        when(eksperimentRepository.findByIdAndUporabnikId(any(), any())).thenReturn(Optional.empty());

        assertThatThrownBy(() -> service.rezultati(jwt(), 99L))
                .isInstanceOfSatisfying(ResponseStatusException.class,
                        e -> assertThat(e.getStatusCode()).isEqualTo(HttpStatus.NOT_FOUND));
    }

    @Test
    void rezultati_cakaNaZagon_vrne409() {
        eksperiment(Status.CAKA);

        assertThatThrownBy(() -> service.rezultati(jwt(), 5L))
                .isInstanceOfSatisfying(ResponseStatusException.class,
                        e -> assertThat(e.getStatusCode()).isEqualTo(HttpStatus.CONFLICT));
    }

    @Test
    void rezultati_vTeku_vrne409() {
        eksperiment(Status.V_TEKU);

        assertThatThrownBy(() -> service.rezultati(jwt(), 5L))
                .isInstanceOfSatisfying(ResponseStatusException.class,
                        e -> assertThat(e.getStatusCode()).isEqualTo(HttpStatus.CONFLICT));
    }
}
