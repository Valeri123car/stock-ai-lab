package com.example.stocklab.service;

import com.example.stocklab.dto.RezultatiDto;
import com.example.stocklab.dto.RezultatiDto.OdlocitevDto;
import com.example.stocklab.dto.RezultatiDto.VrednostDto;
import com.example.stocklab.dto.RezultatiDto.ZagonRezultatDto;
import com.example.stocklab.model.Eksperiment;
import com.example.stocklab.model.OdlocitevTip;
import com.example.stocklab.model.Status;
import com.example.stocklab.model.StockPrice;
import com.example.stocklab.model.Zagon;
import com.example.stocklab.repository.EksperimentRepository;
import com.example.stocklab.repository.StockPriceRepository;
import org.springframework.http.HttpStatus;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.NavigableMap;
import java.util.TreeMap;
import java.util.UUID;

/** US-08: odločitve, razkriti instrumenti in krivulje portfeljev zaključenega eksperimenta (ADR 0010). */
@Service
public class RezultatiService {

    private final EksperimentRepository eksperimentRepository;
    private final StockPriceRepository stockPriceRepository;

    public RezultatiService(EksperimentRepository eksperimentRepository, StockPriceRepository stockPriceRepository) {
        this.eksperimentRepository = eksperimentRepository;
        this.stockPriceRepository = stockPriceRepository;
    }

    /** Tuj ali neobstoječ eksperiment vrne 404, nezaključen 409. */
    @Transactional(readOnly = true)
    public RezultatiDto rezultati(Jwt jwt, Long id) {
        Eksperiment e = eksperimentRepository.findByIdAndUporabnikId(id, UUID.fromString(jwt.getSubject()))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Eksperiment ne obstaja"));
        if (e.getStatus() != Status.KONCANO && e.getStatus() != Status.NEUSPESNO) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Eksperiment še ni zaključen");
        }

        Map<Long, NavigableMap<LocalDate, BigDecimal>> cene = new HashMap<>();   // vsak instrument preberemo enkrat
        List<ZagonRezultatDto> zagoni = e.getZagoni().stream()
                .filter(z -> z.getStatus() == Status.KONCANO)
                .sorted(Comparator.comparing(Zagon::getDonos, Comparator.nullsLast(Comparator.reverseOrder())))
                .map(z -> rezultatZagona(e, z, cene))
                .toList();
        return new RezultatiDto(e.getId(), e.getKapital(), zagoni);
    }

    private ZagonRezultatDto rezultatZagona(Eksperiment e, Zagon z,
                                            Map<Long, NavigableMap<LocalDate, BigDecimal>> cene) {
        List<OdlocitevDto> odlocitve = z.getOdlocitve().stream()
                .map(OdlocitevDto::from)
                .sorted(Comparator.comparing(OdlocitevDto::ticker))
                .toList();

        List<NavigableMap<LocalDate, BigDecimal>> kupljeni = odlocitve.stream()
                .filter(o -> OdlocitevTip.KUPI.name().equals(o.odlocitev()))
                .map(o -> cene.computeIfAbsent(o.stockId(),
                        stockId -> ceneInstrumenta(stockId, e.getOdlocitveniDatum(), e.getKonecVrednotenja())))
                .toList();

        List<VrednostDto> vrednosti = PortfeljSerija
                .izracunaj(e.getKapital(), e.getOdlocitveniDatum(), e.getKonecVrednotenja(), kupljeni)
                .stream()
                .map(t -> new VrednostDto(t.datum(), t.vrednost()))
                .toList();

        return new ZagonRezultatDto(z.getId(), z.getModel().getIme(), z.getDonos(), odlocitve, vrednosti);
    }

    /** Cene od odločitvenega datuma do konca in zadnja znana cena pred začetkom (kot v EvaluationService). */
    private NavigableMap<LocalDate, BigDecimal> ceneInstrumenta(Long stockId, LocalDate od, LocalDate doDatuma) {
        NavigableMap<LocalDate, BigDecimal> cene = new TreeMap<>();
        stockPriceRepository.findFirstByIdStockIdAndIdDatumLessThanEqualOrderByIdDatumDesc(stockId, od)
                .ifPresent(p -> dodaj(cene, p));
        stockPriceRepository.findByIdStockIdAndIdDatumBetweenOrderByIdDatum(stockId, od, doDatuma)
                .forEach(p -> dodaj(cene, p));
        return cene;
    }

    private static void dodaj(Map<LocalDate, BigDecimal> cene, StockPrice p) {
        cene.put(p.getId().getDatum(), p.getCena());
    }
}
