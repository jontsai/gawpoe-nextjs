# Page metadata cleanup

Removed sourceLinks, sourceFile, sourceTextHash and sourceTextLength from all135 page metadata files. Total metadata decreased from364,198 to141,524 bytes (61.1%). Rendering fields and fragment bindings remain unchanged.

Validation: build, lint, typecheck,21 content tests and34 browser checks pass. All135 rendered page DOMs match base e2386a8, excluding Next build IDs/scripts. Retained metadata matches the base after removing only the four capture fields. Dev-host audit derives contracts in memory; no persisted contract regeneration.

The fixed route inventory and focused article/media/browser tests remain. Source/export comparisons verify export freshness, not independent editorial correctness.
