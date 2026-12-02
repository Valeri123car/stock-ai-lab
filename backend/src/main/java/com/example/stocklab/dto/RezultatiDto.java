package com.example.stocklab.dto;

import com.example.stocklab.model.Odlocitev;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

/** US-08: rezultati zaključenega eksperimenta, samo za avtorja. */
public record RezultatiDto(Long eksperimentId, BigDecimal kapital, List<ZagonRezultatDto> zagoni) {

    /** Uspešno zaključen zagon: odločitve in vrednost portfelja skozi čas. */
    public record ZagonRezultatDto(
            Long zagonId,
            String model,
            BigDecimal donos,
            List<OdlocitevDto> odlocitve,
            List<VrednostDto> vrednosti) {}

    /** Odločitev z razkritim instrumentom; "oznaka" je tisto, kar je videl model. */
    public record OdlocitevDto(
            Long stockId,
            String oznaka,
            String ticker,
            String ime,
            String odlocitev,
            String utemeljitev,
            BigDecimal donos,
            Boolean pravilna) {

        public static OdlocitevDto from(Odlocitev o) {
            var s = o.getStock();
            return new OdlocitevDto(s.getId(), s.getAnonOznaka(), s.getTicker(), s.getIme(),
                    o.getOdlocitev().name(), o.getUtemeljitev(), o.getDonosInstrumenta(), o.getPravilna());
        }
    }

    public record VrednostDto(LocalDate datum, BigDecimal vrednost) {}
}
