"""Pravilo za samodejni merge PR-jev agenta (Loop engineering, ADR 0014).

Uporaba: python3 merge_politika.py pr.json VERDIKT
  pr.json  odgovor GraphQL (pullRequest: labels, files, closingIssuesReferences z issueType in labels)
  VERDIKT  odločitev pregledovalca Claude: APPROVE ali REQUEST_CHANGES
Izpiše JSON {"odlocitev": "samodejno" | "clovek", "razlogi": [...]}.

Pravilo je zaprto ob dvomu (fail closed): samodejno gre samo PR, ki ga je pregledovalec odobril, zapre vsaj en issue,
vsi povezani issueji so tipa Bug ali Task z oznako size:small (brez size:large), PR nima oznake needs-human in
spreminja samo izvorno kodo, teste in dokumentacijo (seznam dovoljenih map). Vse ostalo (Feature, size:large,
manjkajoči podatki) potrdi človek.
"""
import fnmatch
import json
import sys

DOVOLJENI_TIPI = {"Bug", "Task"}
NAJVEC_DATOTEK = 100  # GraphQL vrne prvih 100; več datotek pomeni, da jih ne moremo vseh preveriti

# Privzeto zavrnjeno (default deny): samodejno lahko gredo samo spremembe v mapah z izvorno kodo, testi in
# dokumentacijo. Vse drugo (workflowi, konfiguracija gradnje in okolja, odvisnosti, migracije, navodila agentom,
# pravila kakovosti, nove mape) potrdi človek. Primerjava ne loči velikih in malih črk.
DOVOLJENE_MAPE = (
    "frontend/src/",
    "frontend/e2e/",
    "frontend/public/",
    "backend/src/main/java/",
    "backend/src/test/",
    "mcp-server/src/",
    "mcp-server/test/",
    "scripts/",
    "docs/",
)
DOVOLJENE_DATOTEKE = ("readme.md", "frontend/readme.md", "mcp-server/readme.md")

# Tudi znotraj dovoljenih map ostanejo pri človeku (tabela »Brez izrecne potrditve uporabnika ne spreminjaj«
# v AGENTS.md): navodila in nastavitve agentov, odvisnosti, konfiguracija gradnje in okolja, pravila kakovosti,
# varnostna pravila endpointov in skrivnosti. Vzorec se primerja z vsakim segmentom poti (tudi ugnezdene kopije).
VEDNO_CLOVEK = (
    ".github", ".claude", ".mcp.json", "claude.md", "agents.md",
    "package.json", "package-lock.json", "pom.xml", "requirements*.txt", "dockerfile*", "*.properties",
    "checkstyle.xml", ".oxlintrc.json", ".semgrep*", ".mega-linter.yml",
    "securityconfig.java", ".env*", "*.pem", "*.key", "*.p12", "id_rsa*", "id_ed25519*",
)


def obcutljiva(pot):
    pot = pot.lower()
    if any(fnmatch.fnmatch(segment, v) for segment in pot.split("/") for v in VEDNO_CLOVEK):
        return True
    return not (pot in DOVOLJENE_DATOTEKE or pot.startswith(DOVOLJENE_MAPE))


def _imena(povezava):
    return {v["name"] for v in ((povezava or {}).get("nodes") or [])}


def _razvrstil_clovek(issue):
    """Velikost in tip morata biti nazadnje nastavljena od človeka (User), ne od bota ali aplikacije.

    Agent (Pullfrog) ima prek GitHub App pravico do issuejev; brez tega preverjanja bi lahko issue sam označil kot
    size:small Bug in si tako omogočil samodejni merge.
    """
    dogodki = ((issue.get("timelineItems") or {}).get("nodes")) or []
    velikost = [d for d in dogodki if d.get("__typename") in ("LabeledEvent", "UnlabeledEvent")
                and ((d.get("label") or {}).get("name") or "").startswith("size:")]
    tip = [d for d in dogodki if d.get("__typename", "").startswith("IssueType")]
    if not velikost or not tip:
        return False
    for d in velikost:
        oznaka = d.get("label") or {}
        # oznaka, preimenovana ali spremenjena po dodelitvi, ni več tista, ki jo je dodelil človek (fail closed)
        if not oznaka.get("updatedAt") or not d.get("createdAt") or oznaka["updatedAt"] > d["createdAt"]:
            return False
    return all((d.get("actor") or {}).get("__typename") == "User" for d in velikost + tip)


def odloci(pr, verdikt):
    razlogi = []

    if verdikt != "APPROVE":
        razlogi.append(f"pregledovalec ni odobril ({verdikt or 'brez odločitve'})")

    if "needs-human" in _imena(pr.get("labels")):
        razlogi.append("PR ima oznako needs-human")

    issueji = (pr.get("closingIssuesReferences") or {}).get("nodes") or []
    if not issueji:
        razlogi.append("PR ne zapira nobenega issueja (manjka »Closes #n«), tip in velikost nista znana")
    for issue in issueji:
        st = issue.get("number")
        tip = (issue.get("issueType") or {}).get("name")
        oznake = _imena(issue.get("labels"))
        if tip not in DOVOLJENI_TIPI:
            razlogi.append(f"issue #{st} je tipa {tip or '(brez tipa)'}, samodejno gresta samo Bug in Task")
        if "size:large" in oznake:
            razlogi.append(f"issue #{st} ima oznako size:large")
        elif "size:small" not in oznake:
            razlogi.append(f"issue #{st} nima oznake size:small")
        if not _razvrstil_clovek(issue):
            razlogi.append(f"tipa in velikosti issueja #{st} ni (samo) nastavil človek")

    datoteke = pr.get("files") or {}
    if (datoteke.get("totalCount") or 0) > NAJVEC_DATOTEK:
        razlogi.append(f"PR spreminja več kot {NAJVEC_DATOTEK} datotek")
    for pot in sorted(v["path"] for v in (datoteke.get("nodes") or [])):
        if obcutljiva(pot):
            razlogi.append(f"datoteka zunaj dovoljenih map ali občutljiva: {pot}")

    return ("clovek" if razlogi else "samodejno"), razlogi


def main(argv):
    with open(argv[1], encoding="utf-8") as f:
        odgovor = json.load(f)
    pr = odgovor["data"]["repository"]["pullRequest"]
    izid, razlogi = odloci(pr, argv[2] if len(argv) > 2 else "")
    print(json.dumps({"odlocitev": izid, "razlogi": razlogi}, ensure_ascii=False))


if __name__ == "__main__":
    main(sys.argv)
