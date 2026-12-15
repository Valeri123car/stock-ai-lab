"""Iz JSON izpisa Snyk Agent Scan naredi komentar za PR in odloči, ali preverjanje pade.

Uporaba: python3 agent_scan_porocilo.py agent-scan.json porocilo.md
Izhodna koda 1, če je med najdbami tveganje (koda E*, TF* ali resnost high/critical), sicer 0.
Shema izpisa je pri orodju označena kot eksperimentalna, zato najdbe iščemo splošno: vsak slovar s poljem
"code" in sporočilom.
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

    vse = [n for n in najdbe(podatki, []) if n[1] not in PREZRTE_KODE]
    tveganja = [n for n in vse if je_tveganje(n[1], n[2])]

    izpis = ["### " + ("❌ Snyk Agent Scan: najdena tveganja" if tveganja else "✅ Snyk Agent Scan: brez tveganj"), ""]
    izpis.append("Pregledane konfiguracije agenta (strežniki MCP se na PR ne zaženejo):")
    izpis += pregledano(podatki) or ["- (ni podatkov o pregledanih datotekah)"]
    izpis.append("")
    if vse:
        izpis += ["| Kje | Koda | Resnost | Opis |", "|---|---|---|---|"]
        for kje, koda, resnost, sporocilo in vse:
            ikona = "❌" if je_tveganje(koda, resnost) else "⚠️"
            opis = " ".join(sporocilo.split()).replace("|", "\\|")
            izpis.append(f"| {kje} | {ikona} `{koda}` | {resnost or '–'} | {opis} |")
    else:
        izpis.append("Ni najdb.")

    with open(sys.argv[2], "w", encoding="utf-8") as f:
        f.write("\n".join(izpis) + "\n")
    print("\n".join(izpis))
    return 1 if tveganja else 0


if __name__ == "__main__":
    sys.exit(main())
