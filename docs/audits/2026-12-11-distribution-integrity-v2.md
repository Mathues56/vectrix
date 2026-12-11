# Distribution Integrity V2

## Scope

This work strengthens the VECTRIX component export path and adds a recursive
file inventory. It does not grant, change, or infer any license. Existing
component classifications and the four unresolved `020-*` records remain
unchanged.

## Export notice enforcement

For `first-party-with-third-party-dependencies` components, the CLI now
requires every dependency record to name a notice file. Each declared notice
must exist inside the repository and must not be a symlink. The export fails
closed if a notice is absent, unsafe, or collides with a component file.

Validated notice files are copied into the exported component directory while
preserving their repository-relative paths. The `THIRD_PARTY_NOTICES.md`
file therefore accompanies the components that declare it. This does not
assert that the notice document substitutes for a full upstream license text;
the notice remains responsible for identifying the applicable license and
its required accompanying materials.

First-party components do not receive unrelated notice files. Components
classified as unresolved remain blocked by the existing export gate.

## Recursive inventory

Run:

```bash
python scripts/audit_distribution_integrity.py
```

The inventory walks each registered component recursively and records file
paths, sizes, and SHA-256 hashes. UTF-8 text candidates are recorded separately
from unsupported formats, symlinks, read errors, and text candidates that
cannot be decoded as UTF-8.

A component with any file not covered by the UTF-8 text inventory is marked
`incomplete`. This is a coverage signal, not a license finding. The
inventory does not claim to inspect image, font, archive, or other binary
contents and does not replace the licensing-authorship audit.

The generated report is written to
`reports/audits/distribution-integrity.json`. It is generated locally
when the command is run and is not part of this change.

## Verification

The focused tests cover:

- required notice inclusion for a dependency-enabled component;
- failure when a declared notice is missing;
- recursive discovery of nested text files;
- explicit reporting of unsupported and non-UTF-8 files;
- preservation of the existing block on unresolved material.

No component assets, license texts, ownership declarations, or third-party
license terms are modified by this work.
