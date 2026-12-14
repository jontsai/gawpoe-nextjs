# Page metadata cleanup

Removed `sourceLinks`, `sourceFile`, `sourceTextHash` and `sourceTextLength` from all 135 page metadata files. Total metadata decreased from 364,198 to 141,524 bytes (61.1%). Rendering fields and fragment bindings remain unchanged.

After incorporating merged image correction #14 (035d576), rebuilt the export and verified all 135 rendered page DOMs and retained metadata match that revision. Build, lint, typecheck, 21 content tests and 36 desktop/mobile browser checks passed.

Self-review tightened the parity checker: ignore only Next.js transport scripts and script preloads, retaining authored scripts, structured data and stylesheet links. Negative checks confirmed unexpected JSON-LD and retained-metadata changes are rejected; restored inputs pass.

The fixed route inventory and focused article/media/browser tests remain. Source/export comparisons verify export freshness, not independent editorial correctness. Dev-host audits derive contracts in memory without persisted contract regeneration. No deployment performed for this refactor.
