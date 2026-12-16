"""Iz JSON izpisa Snyk Agent Scan naredi komentar za PR in odloči, ali preverjanje pade.

Uporaba: python3 agent_scan_porocilo.py agent-scan.json porocilo.md
Izhodna koda 3, če je med najdbami tveganje (vsak element server_risks/skill_risks ali koda E*, TF*, resnost
high/critical); 4, če tveganj ni, a analiza ni uspela (npr. 429 dnevni limit Snyk); sicer 0. Neuspela analiza ni
"brez tveganj", zato tudi koda 4 pomeni neuspeh preverjanja. Kodi 3 in 4 se ne prekrivata s kodo 1, ki jo Python
vrne ob nepričakovani izjemi v tej skripti.
Shema izpisa je pri orodju označena kot eksperimentalna, zato najdbe iščemo tudi splošno (slovar s "code" in
sporočilom).
"""
import json
import sys

# X009: strežnik MCP ni bil zagnan, ker samodejni zagon na PR namenoma zavrnemo (ni tveganje)
PREZRTE_KODE = {"X009"}
RESNE = {"high", "critical"}


def najdbe(vozlisce, pot):
    """Rekurzivno zbere (pot, koda, resnost, sporočilo) iz poljubno ugnezdenega JSON."""
    if isinstance(vozlisce, dict):
        ime = vozlisce.get("name") or vozlisce.get("path") or vozlisce.get("client")
        tu = pot + [str(ime)] if isinstance(ime, str) and ime and (not pot or pot[-1] != ime) else pot
        koda = vozlisce.get("code")
        sporocilo = vozlisce.get("message") or vozlisce.get("description") or vozlisce.get("title")
        if isinstance(koda, str) and isinstance(sporocilo, str):
            resnost = str(vozlisce.get("severity") or vozlisce.get("level") or "").lower()
            yield " › ".join(tu) or "–", koda, resnost, sporocilo
        for kljuc, vrednost in vozlisce.items():
            if kljuc in ("content", "server", "signature"):
                continue   # vsebina skilla in konfiguracija strežnika nista najdbi
            yield from najdbe(vrednost, tu)
    elif isinstance(vozlisce, list):
        for element in vozlisce:
            yield from najdbe(element, pot)


def tveganja_scan(podatki):
    """Elementi server_risks in skill_risks (shema snyk-agent-scan 0.7): vsak je tveganje."""
    izhod = []
    for odgovor in podatki.get("scan_path_responses") or [] if isinstance(podatki, dict) else []:
        for kljuc in ("server_risks", "skill_risks"):
            for r in odgovor.get(kljuc) or []:
                if isinstance(r, dict):
                    koda = str(r.get("code") or r.get("risk") or r.get("type") or kljuc)
                    opis = r.get("message") or r.get("description") or r.get("title") or json.dumps(r)[:300]
                    kje = r.get("name") or r.get("server") or r.get("skill") or odgovor.get("path", "?")
                    izhod.append((f"{odgovor.get('path', '?')} › {kje}", koda, str(r.get("severity") or "").lower(),
                                  str(opis)))
                else:
                    izhod.append((odgovor.get("path", "?"), kljuc, "", str(r)))
    return izhod


def napake_analize(podatki):
    """Napake, zaradi katerih pregled ni bil narejen (razen zavrnjenega zagona strežnika MCP)."""
    izhod = []
    for odgovor in podatki.get("scan_path_responses") or [] if isinstance(podatki, dict) else []:
        e = odgovor.get("error")
        if isinstance(e, dict) and e.get("is_failure") and e.get("category") != "user_declined":
            izhod.append((odgovor.get("path", "?"), e.get("category") or "napaka", str(e.get("message") or "")))
    return izhod


def je_tveganje(koda, resnost):
    return koda.startswith(("E", "TF")) or resnost in RESNE


def pregledano(podatki):
    """Seznam pregledanih skillov in strežnikov MCP za povzetek."""
    vrstice = []
    korenski = podatki.get("scan_path_responses", podatki) if isinstance(podatki, dict) else {}
    elementi = korenski.values() if isinstance(korenski, dict) else korenski
    for odgovor in elementi:
        if not isinstance(odgovor, dict):
            continue
        skilli = [s.get("name", "?") for s in odgovor.get("skills") or [] if isinstance(s, dict)]
        strezniki = [s.get("name", "?") for s in odgovor.get("servers") or [] if isinstance(s, dict)]
        if skilli or strezniki:
            opis = ", ".join(skilli + [f"MCP `{s}` (statično, ni zagnan)" for s in strezniki])
            vrstice.append(f"- `{odgovor.get('path', '?')}`: {opis}")
    return vrstice


def main():
    with open(sys.argv[1], encoding="utf-8") as f:
        podatki = json.load(f)

    rizik = tveganja_scan(podatki)
    vse = rizik + [n for n in najdbe(podatki, []) if n[1] not in PREZRTE_KODE and n not in rizik]
    tveganja = rizik + [n for n in vse if n not in rizik and je_tveganje(n[1], n[2])]
    napake = napake_analize(podatki)

    if tveganja:
        naslov = "❌ Snyk Agent Scan: najdena tveganja"
    elif napake:
        naslov = "❌ Snyk Agent Scan: pregled ni uspel (rezultat ni znan)"
    else:
        naslov = "✅ Snyk Agent Scan: brez tveganj"
    izpis = ["### " + naslov, ""]
    if napake:
        izpis.append("Analiza ni bila narejena:")
        izpis += [f"- `{pot}`: {kat}: {sporocilo}" for pot, kat, sporocilo in napake]
        izpis.append("")
    izpis.append("Pregledane konfiguracije agenta (strežniki MCP se na PR ne zaženejo):")
    izpis += pregledano(podatki) or ["- (ni podatkov o pregledanih datotekah)"]
    izpis.append("")
    if vse:
        izpis += ["| Kje | Koda | Resnost | Opis |", "|---|---|---|---|"]
        for kje, koda, resnost, sporocilo in vse:
            ikona = "❌" if (kje, koda, resnost, sporocilo) in tveganja else "⚠️"
            opis = " ".join(sporocilo.split()).replace("|", "\\|")
            izpis.append(f"| {kje} | {ikona} `{koda}` | {resnost or '–'} | {opis} |")
    else:
        izpis.append("Ni najdb.")

    with open(sys.argv[2], "w", encoding="utf-8") as f:
        f.write("\n".join(izpis) + "\n")
    print("\n".join(izpis))
    if tveganja:
        return 3
    return 4 if napake else 0


if __name__ == "__main__":
    sys.exit(main())
