# Retrofit Studio — Green Opportunity v1

Register `template.json` using the existing template registry and shared renderer. Scale the 1440 × 1080 design units uniformly; do not stretch portrait or landscape variants. Render ordered transparent SVG layers, the artwork aperture using cover fit, and editable text. The ring and fan emblem are independently replaceable. Use the same renderer for editor, catalogue, print sheets and export. No gameplay logic belongs in an art template. `effectHeading` is a separate optional formatted text region; retain compatibility with existing effect data and never invent a heading for other cards.

## Illustration pre-prompt

Expose a small **Copy artwork pre-prompt** button near the artwork import control whenever this template is selected. Copy `illustration.generation.prePrompt` verbatim (the exact text is also in `art-direction.md`). It ends with `Illustration subject:` so the designer can append free-form instructions in any image generator. No separate subject/setting forms, no card-layout generation instructions, no gameplay text, no AI API integration. Display the illustration aspect ratio and a link to the standalone reference artwork as optional supporting context. When artwork is imported it replaces only the illustration layer, not the decorative frame or text. Store the template version alongside the card.

## Acceptance

Create a new Green Opportunity card, copy the pre-prompt, append an unrelated subject, import an illustration and verify that the decorations, badge and editable text remain unchanged. Compare preview, catalogue and export. Test long and short title/effect content, preserve wrapping and typography overrides. The supplied sample preview is a visual reconstruction, not a print-size specification or exact vector trace. Verify gameplay against original data. Font files are not distributed; the preview uses a locally available serif substitute.
