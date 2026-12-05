# Retrofit Studio — artwork distribution v1.0

Five approved card-family prototypes and a unified, individually addressable decorative library. This is an artwork handoff, not a replacement application or a game-data import.

## Contents

- 5 template manifests, original full-card SVG stacks, independent illustration apertures, editable text regions and sample illustrations.
- 58 extracted transparent PNG ornaments at native source resolution.
- 48 portable SVG ornaments, including composable medallion faces, rims, symbols, and scalable geometric accents.
- 54 registered fixed-position vector layers (these retain their template-specific coordinates).
- `asset-registry.json`: the shared registry, with stable IDs, dimensions, coordinate spaces, compatibility metadata, source provenance, and hashes.
- `asset-catalogue.jpg` and `catalogue.html`: contact sheet and searchable offline gallery of the actual shared files.
- `templates/<family>/art-direction.md`: a copy-only illustration generation pre-prompt for each family. The matching manifest embeds the same prompt.
- `reference/decorative-sheets/`: original generated sheets, retained for design review, not used as runtime atlases.
- `validation.json`: build-time validation and limitations.

Start with `INTEGRATION.md`. No code in the Retrofit Studio repository has been changed.

## Important boundaries

The fixed template SVG stacks and sample compositions are preserved. The extra raster ornaments are optional replacements, not new default layers. PNGs preserve original engraved detail; they are not scalable vectors and have fixed colours. The new common SVG medallion parts are clean vector reinterpretations of the style, not automated traces of the raster originals. Similar ornaments with meaningful differences are retained as alternatives; mirrored counterparts and baked-number/letter examples were omitted from the shared extraction. The raw source sheets retain those examples.

Physical card dimensions remain to be agreed. The sample card wording is for visual testing only; do not overwrite imported game rules, identifiers, quantities, or card data. Five sample illustrations are included; unique artwork for the rest of the deck is not included. No font binaries are shipped. See the font requirements in the integration instructions.
