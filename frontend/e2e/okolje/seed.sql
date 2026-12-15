-- Testni podatki za E2E-teste v CI (ni Flyway migracija: izvede se po zagonu backenda nad prazno bazo).
-- Izmišljeni instrumenti s sintetičnimi dnevnimi cenami od 2015 do danes, da veljajo pravila za datume
-- (vsaj 1 leto zgodovine pred odločitvijo in 1 leto po njej) in da ima graf "1 leto" podatke.

INSERT INTO stock (ticker, ime, tip, anon_oznaka) VALUES
    ('ALFA', 'Alfa Industrija d.d.', 'DELNICA', 'S001'),
    ('BETA', 'Beta Energija d.d.',   'DELNICA', 'S002'),
    ('GAMA', 'Gama Tehnologije d.d.', 'DELNICA', 'S003'),
    ('DELT', 'Delta Trgovina d.d.',  'DELNICA', 'S004'),
    ('EPSI', 'Epsilon Svetovni sklad', 'SKLAD', 'S005'),
    ('ZETA', 'Zeta Obveznice sklad', 'SKLAD',   'S006');

-- cena = začetna * letna rast^leta * (1 + 5 % sinusno nihanje); rast je pri nekaterih negativna
INSERT INTO stock_price (stock_id, datum, cena)
SELECT s.id,
       d::date,
       round((p.zacetna
              * power(p.rast, extract(epoch FROM d - TIMESTAMP '2015-01-01') / 31557600.0)
              * (1 + 0.05 * sin(extract(epoch FROM d) / 2592000.0 + p.faza)))::numeric, 4)
FROM (VALUES ('ALFA', 50.0, 1.12, 0.0),
             ('BETA', 80.0, 0.93, 1.0),
             ('GAMA', 20.0, 1.25, 2.0),
             ('DELT', 35.0, 1.02, 3.0),
             ('EPSI', 100.0, 1.07, 4.0),
             ('ZETA', 100.0, 0.99, 5.0)) AS p(ticker, zacetna, rast, faza)
JOIN stock s ON s.ticker = p.ticker
CROSS JOIN generate_series(TIMESTAMP '2015-01-01', current_date::timestamp, INTERVAL '1 day') AS d
WHERE extract(isodow FROM d) < 6;
