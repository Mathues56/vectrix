from __future__ import annotations

import hashlib
import json
import subprocess
import sys

from pathlib import Path


ROOT = Path(__file__).resolve().parents[2]

REPORT_DIR = ROOT / "reports/distribution"

REPORT = REPORT_DIR / "reproducibility.json"

ARTIFACTS = (
    "manifest.json",
    "integrity.json",
    "embedded.json",
)

ENGINES = (
    "build_distribution.py",
    "verify_integrity.py",
    "build_embedded.py",
)


def sha256(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def execute_pipeline():

    for engine in ENGINES:

        subprocess.run(
            [
                sys.executable,
                str(ROOT / "scripts/packaging" / engine),
            ],
            cwd=ROOT,
            check=True,
            capture_output=True,
            text=True,
        )

    return {
        name: sha256(REPORT_DIR / name)
        for name in ARTIFACTS
    }


def main():

    try:

        first = execute_pipeline()
        second = execute_pipeline()
        third = execute_pipeline()

        results = []

        for name in ARTIFACTS:

            reproducible = (
                first[name]
                == second[name]
                == third[name]
            )

            results.append({
                "artifact": name,
                "sha256": first[name],
                "reproducible": reproducible,
                "status": "PASS" if reproducible else "FAIL",
            })

        passed = all(
            result["reproducible"]
            for result in results
        )

        report = {
            "schema_version": 1,
            "engine": "vectrix-reproducibility",
            "algorithm": "SHA-256",
            "build_runs": 3,
            "artifacts": results,
            "status": "PASS" if passed else "FAIL",
            "publication_allowed": False,
        }

        REPORT_DIR.mkdir(
            parents=True,
            exist_ok=True,
        )

        REPORT.write_text(
            json.dumps(
                report,
                indent=2,
                sort_keys=True,
            ) + "\n",
            encoding="utf-8",
        )

        print("=" * 60)
        print("VECTRIX | DETERMINISTIC PACKAGING ENGINE")
        print("=" * 60)

        print("Build runs     : 3")
        print("Artifacts      : 3")
        print("Algorithm      : SHA-256")

        for result in results:
            print(
                f"[{result['status']}] "
                f"{result['artifact']}"
            )

        print(f"Status         : {report['status']}")
        print("Publication    : BLOCKED")
        print(f"Report         : {REPORT}")

        return 0 if passed else 1

    except subprocess.CalledProcessError as exc:

        print("[ERROR] Pipeline execution failed")
        print(exc.stdout or "")
        print(exc.stderr or "")

        return 1

    except (OSError, ValueError) as exc:

        print(f"[ERROR] {exc}")

        return 1


if __name__ == "__main__":
    sys.exit(main())
