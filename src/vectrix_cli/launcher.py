from __future__ import annotations

import json
import subprocess
import sys

from . import __version__
from .runtime import resolve_runtime

def main():
    arguments = sys.argv[1:]

    if arguments in (["--version"], ["version"]):
        print(f"Vectrix CLI {__version__}")
        return 0

    try:
        runtime = resolve_runtime()

        if arguments == ["runtime"]:
            print(json.dumps({
                "version": __version__,
                "mode": runtime.mode,
                "root": str(runtime.root),
                "cli": str(runtime.cli),
                "components": runtime.components.is_dir(),
                "explorer": runtime.explorer.is_dir(),
            }, indent=2))

            return 0

        return subprocess.call(
            [sys.executable, str(runtime.cli), *arguments]
        )

    except (RuntimeError, OSError) as exc:
        print(f"[ERROR] {exc}", file=sys.stderr)
        return 1

if __name__ == "__main__":
    sys.exit(main())
