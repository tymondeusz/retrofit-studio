# Integration assignment — Retrofit Studio artwork distribution v1.0

## Objective

Integrate the five approved card design systems and shared ornament library into the existing Card Studio in one coherent change. Preserve all existing imported cards and the visual explorer, editor, typography, map tools, save/load and export features. Do not redesign the approved artwork or create another competing renderer. Do not register the five visual-demo sample cards as original game cards.

## 1. Install and validate

Copy `asset-registry.json`, `templates/` and `shared/` into a single versioned artwork directory (for example `assets/retrofit-artwork/v1/`). Preserve relative paths. The `reference/`, contact sheet and HTML catalogue are design-review resources, not required by the renderer; template reference/preview files may be retained for provenance and for a View reference action. The five template directories contain their own art-direction Markdown and sample illustration. Resolve registry `path` values relative to the registry location; resolve a template's local `src`, `defaultAsset`, `artDirectionRef`, `referenceImages` and variant paths relative to that template manifest. Do not accidentally resolve these relative to `index.html`.

Validate IDs, paths, finite positive dimensions, card and illustration apertures, optional layers and variant references. Report failed loads rather than silently showing a blank image. Keep the registry static, local and offline-capable. Cache assets by ID/hash and resolved palette and size, not by filename alone. Do not parse the original master sheets at runtime.

## 2. Integrate the template renderer

Maintain one renderer for the editor, thumbnails and exports. Each card references its family template and version; use the supplied native design dimensions (Remedy 1024 × 1536, others 1440 × 1080). Map existing card fields to template text regions, preserving the original data. Render the `layers` array in its listed order. `kind: svg` with `coordinateSpace: template` is a full-card overlay, drawn at `placementRect` (or full design bounds). Do not trim these files or reposition them by their visible bounds. `kind: artwork` draws the chosen illustration using the aperture and `cover` without stretching. Clip to the aperture. `kind: editableText` renders the existing card's text and user typography overrides. Sample cards demonstrate only the intended look; they are not game-data authority.

Challenge `rulesLayouts` controls which optional layers/text regions appear; use plain layout unless the card actually has A/B decisions. Surge's original `variants.hazardEmblem` remains available; only one hazard emblem at a time. Preserve unknown card types/fields rather than coercing all imports to Opportunity. Map appropriate categories explicitly and flag ambiguous records. Card layout orientation remains that of the approved template; landscape/portrait alternatives are not included. Do not use sample artwork on unrelated cards by default: mark missing illustration and show an unobtrusive placeholder in the editor. Use samples only when the card actually matches or the designer explicitly selects them.

## 3. Independent ornament assets

Registry `coordinateSpace: local` assets have independent dimensions and normalized centre anchors. Render these at a chosen box with `contain`, preserve aspect ratio, and support position, scale, rotation and mirroring where permitted. Use one stored transform per placed decoration; do not require separate left/right bitmap files for symmetrical pairs. PNG entries retain fixed colours; do not apply arbitrary tint to brass and navy pixels. For SVG `paletteSlots`, replace only the declared source colour in parsed SVG paint attributes; keep gold gradients intact. Do not globally recolour every hex value. Existing fixed-position SVGs and portable variants may have fixed palettes if no slots are declared.

Each template's `sharedAssetSlots` declares optional substitutions with `replacesLayerIds`, `placementRect`, `options`, and `insertAtLayerId`. The default `original-layers` preserves the approved master. When a replacement is selected, suppress all listed original layers and draw the new asset once at the indicated insertion position. Keep text layers and overlapping ornaments not listed in `replacesLayerIds`. If a slot is set to custom medallion stack, draw face, rim, then either symbol or editable text into the same 256×256 coordinate box. Do not render a baked symbol together with an editable number. For weather, use a blank badge and the existing editable number region. Keep other symbols separate as needed. Choice letters A/B are text, not image files. The existing full-card Surge hazard SVG variants and replacement slot are alternative modes, never both applied.

Provide a compact ornament picker in the existing editor. Use actual thumbnails from the registry; group by family and role (medallions, symbols, corners, fans, dividers, stripes). Allow the designer to switch between approved default, detailed PNG, or editable vector alternatives. Offer face colour and rim style separately for composable medallions. All changes persist per card. Allow optionally adding portable ornaments at independent coordinates, but do not spawn default extra decorations or create a separate editor subsystem. Keep template geometry locked by default; permit explicit overrides without changing every existing card. Existing user card edits must survive migration.

## 4. Copy artwork pre-prompt

When a template is selected, expose **Copy artwork pre-prompt**. Copy exactly `template.illustration.generation.prePrompt`, ending with `Illustration subject:`. No form, no automatic generation, no API integration and no insertion of game rules. The user appends their own subject in their preferred image generator and imports the resulting illustration. Optionally expose the standalone reference illustration from `referenceImages` and the actual aperture ratio/dimensions. Do not pass the full card to an image generator unless the user explicitly chooses it as reference. The prompt is illustration-only, not a card construction prompt. Keep the template ID and version in saved card data so future revisions do not silently alter approved designs.

## 5. Typography

Reuse the existing font registry and typography editor. Map template region styles to the canonical text formatting model; support font, size, weight, italics, underline, colour, alignment, line spacing and letter spacing. Do not override a user-selected text colour with the theme. Keep text editable and report overflow rather than silently truncating it. The previews use a serif-style design; manifests request Libre Baskerville with Georgia fallback. Obtain genuine appropriately licensed Libre Baskerville files (and other approved faces), include the licence/copyright notices, declare correct @font-face weights/styles, and verify actual font loads before render/export. This distribution intentionally contains no font binaries. Retain the ability to choose alternatives; do not require remote fonts. The supplied layouts are prototype design coordinates, not confirmed physical dimensions.

## 6. Data model and compatibility

Store stable templateId, version, illustration source, styles, slot selections, optional placed decorations and transforms with each canonical card. Preserve imported identifiers, gameplay, quantities, category, typography and artwork. User custom cards and built-in cards must use the same loader and renderer. No second card catalogue or shadow collection. Save/reopen edits, preserve library search and navigation state, render thumbnails from actual current card data, and invalidate thumbnail cache when styling changes. Batch print/export must preserve aspect ratio and all selected cards. Do not change Map Builder behaviour in this artwork-focused commit.

## 7. Acceptance gates — test the running application

1. Open Card Studio: the populated existing collection is visible, with its original card count and identifiers intact.
2. Render the five template defaults with their matching sample illustrations and compare actual output to the supplied reconstructed previews. Ensure no duplicate ornaments, clipped artwork or unintended stretching.
3. Switch at least three category/hazard badges; verify the old badge disappears, new badge is correctly positioned, and editable text remains legible.
4. Create a custom medallion with red face, double rim and Opportunity symbol; then change just the face and just the symbol. Verify that all three layers remain aligned and only one symbol is visible.
5. Render a weather card with blank badge and number 17, change the number to 24, export, and confirm no baked number remains.
6. Verify a Challenge plain-text card has no unnecessary A/B discs; verify a genuine choice card does.
7. Change title typography and card illustration, save/reload and verify the thumbnail and export match.
8. Copy each family pre-prompt; confirm its aspect ratio is for the illustration aperture, not the complete card. Confirm no card text or gameplay fields are appended automatically.
9. Run offline, confirm all assets resolve, fonts load and the console has no errors. Verify map editing still works.
10. Capture screenshots of the collection and representative cards, and document remaining print-size, asset or content blockers.

Do not declare the task complete merely because the asset registry has been imported. The assets must be accessible and usable in the editor and exports. Keep the artwork integration as one coherent commit after testing; avoid unrelated engine changes.
