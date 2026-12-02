from __future__ import annotations

import os

from dataclasses import dataclass
from pathlib import Path


@dataclass(frozen=True)
class RuntimeContext:
    root: Path
    mode: str

    @property
    def cli(self) -> Path:
        return self.root / "packages/cli/vectrix.py"

    @property
    def components(self) -> Path:
        return self.root / "components"

    @property
    def explorer(self) -> Path:
        return self.root / "apps/explorer"


def is_valid_runtime(path: Path) -> bool:
    return (
        (path / "packages/cli/vectrix.py").is_file()
        and (path / "components").is_dir()
        and (path / "apps/explorer").is_dir()
    )


def resolve_runtime() -> RuntimeContext:

    configured = os.environ.get("VECTRIX_HOME")

    if configured:
        root = Path(configured).expanduser().resolve()

        if not is_valid_runtime(root):
            raise RuntimeError("Invalid VECTRIX_HOME directory.")

        return RuntimeContext(root, "development")

    embedded = Path(__file__).resolve().parent / "data"

    if is_valid_runtime(embedded):
        return RuntimeContext(embedded, "embedded")

    current = Path.cwd().resolve()

    for candidate in (current, *current.parents):
        if is_valid_runtime(candidate):
            return RuntimeContext(candidate, "development")

    raise RuntimeError(
        "No Vectrix runtime found. "
        "Install a complete distribution or configure VECTRIX_HOME."
    )
