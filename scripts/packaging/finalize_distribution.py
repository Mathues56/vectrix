from __future__ import annotations

import hashlib
import json
import os
import subprocess
import sys
import tempfile
import unittest
import venv

from pathlib import Path


ROOT = Path(__file__).resolve().parents[2]
REPORT_DIR = ROOT / "reports/distribution"
REPORT = REPORT_DIR / "finalization.json"

RESULTS = []


def record(name, status, detail=None):
    item = {
        "name": name,
        "status": status,
    }

    if detail is not None:
        item["detail"] = detail

    RESULTS.append(item)

    print(f"[{status}] {name}", flush=True)


def run(arguments, cwd=ROOT, env=None):
    subprocess.run(
        [str(argument) for argument in arguments],
        cwd=cwd,
        env=env,
        check=True,
        timeout=600,
    )


def python_script(name):
    run([
        sys.executable,
        ROOT / "scripts/packaging" / name,
    ])


def sha256(path):
    digest = hashlib.sha256()

    with path.open("rb") as stream:
        for chunk in iter(lambda: stream.read(65536), b""):
            digest.update(chunk)

    return digest.hexdigest()


def validate_tests():
    suite = unittest.defaultTestLoader.discover(
        str(ROOT / "tests/distribution"),
        pattern="test_*.py",
    )

    result = unittest.TextTestRunner(
        verbosity=2
    ).run(suite)

    record(
        "Automated distribution tests",
        "PASS" if result.wasSuccessful() else "FAIL",
        {
            "executed": result.testsRun,
            "failures": len(result.failures),
            "errors": len(result.errors),
            "skipped": len(result.skipped),
        },
    )

    if not result.wasSuccessful():
        raise RuntimeError("Automated tests failed")

    if result.testsRun < 64:
        raise RuntimeError("Expected at least 64 tests")


def validate_pipeline():
    engines = (
        "build_distribution.py",
        "verify_integrity.py",
        "build_embedded.py",
        "verify_reproducibility.py",
        "assemble_distribution.py",
    )

    for engine in engines:
        python_script(engine)
        record(engine, "PASS")


def build_wheel(destination, env):
    destination.mkdir(parents=True, exist_ok=True)

    run([
        sys.executable,
        "-m",
        "pip",
        "wheel",
        ".",
        "--no-deps",
        "--wheel-dir",
        destination,
    ], env=env)

    wheels = sorted(destination.glob("vectrix_ui-*.whl"))

    if len(wheels) != 1:
        raise RuntimeError("Expected exactly one Vectrix wheel")

    return wheels[0]


def validate_wheel(wheel, require_embedded=False):
    command = [
        sys.executable,
        ROOT / "scripts/packaging/verify_wheel.py",
        wheel,
    ]

    if require_embedded:
        command.append("--require-embedded")

    run(command)

    return json.loads(
        (REPORT_DIR / "wheel.json").read_text(
            encoding="utf-8"
        )
    )


def validate_installation(wheel, workspace, embedded):
    environment = workspace / "environment"

    venv.EnvBuilder(
        with_pip=True,
        clear=False,
    ).create(environment)

    if os.name == "nt":
        python = environment / "Scripts/python.exe"
        cli = environment / "Scripts/vectrix.exe"
    else:
        python = environment / "bin/python"
        cli = environment / "bin/vectrix"

    run([
        python,
        "-m",
        "pip",
        "install",
        "--no-deps",
        "--no-index",
        wheel,
    ])

    run([python, "-m", "pip", "check"])

    external = workspace / "external-project"
    external.mkdir()

    env = os.environ.copy()

    env.pop("VECTRIX_HOME", None)
    env.pop("PYTHONPATH", None)

    if not embedded:
        env["VECTRIX_HOME"] = str(ROOT)

    run([cli, "--version"], cwd=external, env=env)

    runtime = subprocess.check_output(
        [str(cli), "runtime"],
        cwd=external,
        env=env,
        text=True,
        timeout=60,
    )

    context = json.loads(runtime)

    expected = "embedded" if embedded else "development"

    if context["mode"] != expected:
        raise RuntimeError("Unexpected runtime mode")

    if embedded:
        actual_root = Path(context["root"]).resolve()

        if not actual_root.is_relative_to(environment.resolve()):
            raise RuntimeError("Runtime escaped installed environment")

    for arguments in (
        ["info"],
        ["doctor"],
        ["search", "chart"],
        ["inspect", "travel-horizontal-calendar"],
    ):
        run(
            [cli, *arguments],
            cwd=external,
            env=env,
        )

    record("Isolated installation", "PASS")
    record("Cross-directory execution", "PASS")

    record(
        "Standalone runtime",
        "PASS" if embedded else "BLOCKED",
        context["mode"],
    )


def main():
    REPORT_DIR.mkdir(parents=True, exist_ok=True)

    status = "FAIL"

    try:
        validate_tests()
        validate_pipeline()

        data = ROOT / "src/vectrix_cli/data"

        if data.exists() and any(data.iterdir()):
            raise RuntimeError(
                "Embedded data already exists. "
                "Review its approval and integrity before building."
            )

        record(
            "Actual resource assembly",
            "BLOCKED",
            "Requires verified security and license approval",
        )

        env = os.environ.copy()

        env["SOURCE_DATE_EPOCH"] = "1767225600"
        env["PYTHONHASHSEED"] = "0"

        with tempfile.TemporaryDirectory(
            prefix="vectrix-finalize-"
        ) as temporary:

            workspace = Path(temporary)

            first = build_wheel(
                workspace / "build-a",
                env,
            )

            second = build_wheel(
                workspace / "build-b",
                env,
            )

            record("Wheel builds", "PASS")

            first_hash = sha256(first)
            second_hash = sha256(second)

            reproducible = first_hash == second_hash

            record(
                "Wheel byte reproducibility",
                "PASS" if reproducible else "FAIL",
                {
                    "first_sha256": first_hash,
                    "second_sha256": second_hash,
                },
            )

            details = validate_wheel(first)

            if details["embedded_files"] != 0:
                raise RuntimeError(
                    "Unexpected resources in launcher-only build"
                )

            record("Wheel content verification", "PASS")

            validate_installation(
                first,
                workspace,
                embedded=False,
            )

            if not reproducible:
                raise RuntimeError(
                    "Wheel builds were not byte-identical"
                )

            output = ROOT / "dist-finalization"
            output.mkdir(exist_ok=True)

            target = output / first.name

            if target.exists():
                if sha256(target) != first_hash:
                    raise RuntimeError(
                        "Existing artifact differs; "
                        "previous artifact preserved"
                    )
            else:
                target.write_bytes(first.read_bytes())
            record(
                "Local wheel artifact",
                "PASS",
                str(target.relative_to(ROOT)),
            )

        status = "LOCAL_VALIDATION_PASS"

    except (
        OSError,
        ValueError,
        RuntimeError,
        subprocess.SubprocessError,
    ) as exc:
        record("Finalization", "FAIL", str(exc))

    finally:
        record(
            "Security and licensing",
            "BLOCKED",
            "Manual review required",
        )

        record(
            "Public distribution",
            "BLOCKED",
            "Publication was not requested or executed",
        )

        report = {
            "schema_version": 1,
            "engine": "vectrix-finalization",
            "version": "0.1.0",
            "status": status,
            "publication_allowed": False,
            "standalone_distribution_ready": False,
            "results": RESULTS,
        }

        REPORT.write_text(
            json.dumps(
                report,
                indent=2,
                sort_keys=True,
            ) + "\n",
            encoding="utf-8",
        )

        print("\n" + "=" * 60)
        print("VECTRIX | FINAL DISTRIBUTION REPORT")
        print("=" * 60)
        print(f"Status      : {status}")
        print("Publication : BLOCKED")
        print(f"Report      : {REPORT}")

    return 0 if status == "LOCAL_VALIDATION_PASS" else 1


if __name__ == "__main__":
    sys.exit(main())