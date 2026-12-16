"""Pravilo za samodejni merge PR-jev agenta (Loop engineering, ADR 0014).

Uporaba: python3 merge_politika.py pr.json VERDIKT
  pr.json  odgovor GraphQL (pullRequest: labels, files, closingIssuesReferences z issueType in labels)
  VERDIKT  odločitev pregledovalca Claude: APPROVE ali REQUEST_CHANGES
Izpiše JSON {"odlocitev": "samodejno" | "clovek", "razlogi": [...]}.

Pravilo je zaprto ob dvomu (fail closed): samodejno gre samo PR, ki ga je pregledovalec odobril, zapre vsaj en issue,
vsi povezani issueji so tipa Bug ali Task z oznako size:small (brez size:large), PR nima oznake needs-human in ne
spreminja občutljivih datotek. Vse ostalo (Feature, size:large, manjkajoči podatki) potrdi človek.
"""
import fnmatch
import json
import sys

DOVOLJENI_TIPI = {"Bug", "Task"}
NAJVEC_DATOTEK = 100  # GraphQL vrne prvih 100; več datotek pomeni, da jih ne moremo vseh preveriti

# Tabela »Brez izrecne potrditve uporabnika ne spreminjaj« iz AGENTS.md, dopolnjena z navodili agentom in
# pravili kakovosti. Vzorci se primerjajo s celotno potjo in z imenom datoteke.
OBCUTLJIVI_VZORCI = (
    ".github/*",
    "*/db/migration/V*.sql",
    "application*.properties",
    "Dockerfile",
    ".env*",
    "checkstyle.xml",
    ".oxlintrc.json",
    ".mega-linter.yml",
    ".semgrep/*",
    ".semgrepignore",
    ".claude/*",
    ".mcp.json",
    "pom.xml",
    "package.json",
    "package-lock.json",
    "SecurityConfig.java",
    "AGENTS.md",
    "CLAUDE.md",
)


def obcutljiva(pot):
    ime = pot.rsplit("/", 1)[-1]
    return any(fnmatch.fnmatch(pot, v) or fnmatch.fnmatch(ime, v) for v in OBCUTLJIVI_VZORCI)


def _imena(povezava):
    return {v["name"] for v in ((povezava or {}).get("nodes") or [])}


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

    datoteke = pr.get("files") or {}
    if (datoteke.get("totalCount") or 0) > NAJVEC_DATOTEK:
        razlogi.append(f"PR spreminja več kot {NAJVEC_DATOTEK} datotek")
    for pot in sorted(v["path"] for v in (datoteke.get("nodes") or [])):
        if obcutljiva(pot):
            razlogi.append(f"občutljiva datoteka: {pot}")

    return ("clovek" if razlogi else "samodejno"), razlogi


def main(argv):
    with open(argv[1], encoding="utf-8") as f:
        odgovor = json.load(f)
    pr = odgovor["data"]["repository"]["pullRequest"]
    izid, razlogi = odloci(pr, argv[2] if len(argv) > 2 else "")
    print(json.dumps({"odlocitev": izid, "razlogi": razlogi}, ensure_ascii=False))


if __name__ == "__main__":
    main(sys.argv)
