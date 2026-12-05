# Retrofit Studio — Surge v1.0

Register `template.json` in the existing template registry; do not introduce a separate renderer. Each SVG has the same 1440 × 1080 viewBox and is independently editable. Render all layers in manifest order at uniform scale, fitting the illustration to its aperture with centred cover (no stretching). Preserve the 4:3 card aspect. The top/side warning rails, lightning diamond and bolt, medallion ring and hazard emblem, and three fans are separate. Replace the hazard emblem layer with one of the optional variants, never stack all four. Adjust the medallion gradient to match the chosen hazard if desired. The thermometer belongs to this example illustration, not the template. The variants are proposed artwork, not a claim of exact original symbols.

Render title and effect as editable text using the existing typography toolbox. The effect may contain numbered paragraphs and inline bold labels, but preserve the canonical gameplay text. If inline formatting is not available, render the entire effect field as editable plain text. Show overflow warnings and allow sizing rather than clipping. The preview uses a locally installed serif substitute; no font files included. The visual-demo sample rules are copied from the generated master for comparison, not verified against original game data. Never overwrite the actual imported card rules with them. Verify physical print size separately.

## Copy artwork pre-prompt

Expose **Copy artwork pre-prompt** next to artwork selection. Copy `illustration.generation.prePrompt` verbatim. The designer appends a free-form subject in their image generator. The pre-prompt describes illustration style and dimensions only; do not include rules, title, frame layout or a mandatory subject form. No external API needed.

## Acceptance

Use the same template in collection thumbnails, editor, and exports. Load an actual Surge card, confirm gameplay content is unchanged, change its title and effect, switch hazard emblem and illustration independently, and confirm all decorative layers remain fixed. Verify text is legible and not clipped. Test copying the pre-prompt for a different hazard. The ornament paths are hand-reconstructed, not exact traces; the sample artwork is regenerated separately.
