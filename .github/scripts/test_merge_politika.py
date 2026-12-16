"""Testi pravila za samodejni merge (ADR 0014). Zagon: python -m unittest discover -s .github/scripts"""
import unittest

from merge_politika import odloci, obcutljiva


def dogodki(akter="User", oznake=("size:small",)):
    return {"nodes": [{"__typename": "LabeledEvent", "createdAt": "2026-12-16T13:49:14Z",
                       "label": {"name": o, "updatedAt": "2026-12-16T13:21:07Z"}, "actor": {"__typename": akter}}
                      for o in oznake] + [{"__typename": "IssueTypeAddedEvent", "actor": {"__typename": akter}}]}


def issue(st, tip, oznake, akter="User"):
    return {"number": st, "issueType": {"name": tip} if tip else None,
            "labels": {"nodes": [{"name": o} for o in oznake]}, "timelineItems": dogodki(akter, oznake)}


def pr(datoteke=("frontend/src/pages/Domov.tsx",), tip="Bug", oznake_issueja=("size:small",), oznake_pr=(),
       issueji=None, skupaj=None):
    if issueji is None:
        issueji = [issue(7, tip, oznake_issueja)]
    return {
        "labels": {"nodes": [{"name": o} for o in oznake_pr]},
        "files": {"totalCount": len(datoteke) if skupaj is None else skupaj,
                  "nodes": [{"path": d} for d in datoteke]},
        "closingIssuesReferences": {"nodes": issueji},
    }


class OdlociTest(unittest.TestCase):
    def test_odloci_bugSmallBrezObcutljivih_samodejno(self):
        self.assertEqual(odloci(pr(), "APPROVE")[0], "samodejno")

    def test_odloci_taskSmall_samodejno(self):
        self.assertEqual(odloci(pr(tip="Task"), "APPROVE")[0], "samodejno")

    def test_odloci_feature_clovek(self):
        izid, razlogi = odloci(pr(tip="Feature"), "APPROVE")
        self.assertEqual(izid, "clovek")
        self.assertIn("Feature", " ".join(razlogi))

    def test_odloci_sizeLarge_clovek(self):
        self.assertEqual(odloci(pr(oznake_issueja=("size:large",)), "APPROVE")[0], "clovek")

    def test_odloci_obeVelikosti_clovek(self):
        self.assertEqual(odloci(pr(oznake_issueja=("size:small", "size:large")), "APPROVE")[0], "clovek")

    def test_odloci_brezVelikosti_clovek(self):
        self.assertEqual(odloci(pr(oznake_issueja=()), "APPROVE")[0], "clovek")

    def test_odloci_brezTipa_clovek(self):
        self.assertEqual(odloci(pr(tip=None), "APPROVE")[0], "clovek")

    def test_odloci_brezPovezanegaIssueja_clovek(self):
        self.assertEqual(odloci(pr(issueji=[]), "APPROVE")[0], "clovek")

    def test_odloci_enIssueFeature_clovek(self):
        issueji = [issue(1, "Bug", ("size:small",)), issue(2, "Feature", ("size:small",))]
        self.assertEqual(odloci(pr(issueji=issueji), "APPROVE")[0], "clovek")

    def test_odloci_oznakoDalBot_clovek(self):
        izid, razlogi = odloci(pr(issueji=[issue(7, "Bug", ("size:small",), akter="Bot")]), "APPROVE")
        self.assertEqual(izid, "clovek")
        self.assertIn("človek", " ".join(razlogi))

    def test_odloci_tipZamenjalBot_clovek(self):
        i = issue(7, "Bug", ("size:small",))
        i["timelineItems"]["nodes"].append({"__typename": "IssueTypeChangedEvent", "actor": {"__typename": "Bot"}})
        self.assertEqual(odloci(pr(issueji=[i]), "APPROVE")[0], "clovek")

    def test_odloci_oznakaPreimenovanaPoDodelitvi_clovek(self):
        i = issue(7, "Bug", ("size:small",))
        i["timelineItems"]["nodes"][0]["label"]["updatedAt"] = "2026-12-16T14:00:00Z"
        self.assertEqual(odloci(pr(issueji=[i]), "APPROVE")[0], "clovek")

    def test_odloci_brezDogodkov_clovek(self):
        i = issue(7, "Bug", ("size:small",))
        i["timelineItems"] = {"nodes": []}
        self.assertEqual(odloci(pr(issueji=[i]), "APPROVE")[0], "clovek")

    def test_odloci_pregledZavrnil_clovek(self):
        self.assertEqual(odloci(pr(), "REQUEST_CHANGES")[0], "clovek")

    def test_odloci_oznakaNeedsHuman_clovek(self):
        self.assertEqual(odloci(pr(oznake_pr=("needs-human",)), "APPROVE")[0], "clovek")

    def test_odloci_obcutljivaDatoteka_clovek(self):
        izid, razlogi = odloci(pr(datoteke=("README.md", "backend/pom.xml")), "APPROVE")
        self.assertEqual(izid, "clovek")
        self.assertIn("backend/pom.xml", " ".join(razlogi))

    def test_odloci_prevecDatotekZaPregled_clovek(self):
        self.assertEqual(odloci(pr(skupaj=150), "APPROVE")[0], "clovek")


class ObcutljivaTest(unittest.TestCase):
    def test_obcutljiva_seznamIzAgentsMd_true(self):
        for pot in (
            ".github/workflows/ci-cd.yml",
            ".github/scripts/merge_politika.py",
            "backend/src/main/resources/db/migration/V12__nekaj.sql",
            "backend/src/main/resources/application.properties",
            "backend/src/main/resources/application-local.properties",
            "backend/Dockerfile",
            ".env",
            "mcp-server/.env.example",
            "backend/checkstyle.xml",
            "frontend/.oxlintrc.json",
            ".claude/settings.json",
            ".claude/hooks/lint-po-urejanju.mjs",
            ".mcp.json",
            "backend/pom.xml",
            "frontend/package.json",
            "frontend/package-lock.json",
            "backend/src/main/java/com/example/stocklab/config/SecurityConfig.java",
            "AGENTS.md",
            "CLAUDE.md",
            ".mega-linter.yml",
            ".semgrep/agentne-bliznjice.yml",
            "backend/src/main/resources/db/migration/R__llm_modeli.sql",
            "frontend/vite.config.ts",
            "frontend/tsconfig.json",
            "backend/mvnw",
            "nova-mapa/skripta.sh",
            "FRONTEND/SRC/.ENV",
            "Backend/Dockerfile",
            "frontend/src/CLAUDE.md",
            "docs/AGENTS.md",
            "frontend/src/.claude/settings.json",
            "mcp-server/src/.mcp.json",
            "scripts/requirements.txt",
            "backend/src/test/resources/application-test.properties",
            "mcp-server/test/package.json",
            "docs/.github/workflows/x.yml",
        ):
            with self.subTest(pot=pot):
                self.assertTrue(obcutljiva(pot))

    def test_obcutljiva_navadnaKoda_false(self):
        for pot in (
            "frontend/src/pages/Domov.tsx",
            "frontend/src/utils/format.test.ts",
            "backend/src/main/java/com/example/stocklab/service/ZagonService.java",
            "docs/05-uporabniske-zgodbe.md",
            "frontend/e2e/prijava.spec.ts",
            "mcp-server/src/server.ts",
            "README.md",
        ):
            with self.subTest(pot=pot):
                self.assertFalse(obcutljiva(pot))


if __name__ == "__main__":
    unittest.main()
