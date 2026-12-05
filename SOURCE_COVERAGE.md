# Retrofit Studio — Source Material Inventory & Coverage Report

## 1. Source Files Inspected
- `Retrofit/Notes.txt` — High-level game component counts (6 role cards, 72 hazard tokens, 96 event cards, 20 weather cards, 8 surge cards).
- `Retrofit/CSV Block All 10 Chronological.txt` — Authoritative gameplay coordinates, hazards, and start positions for `FP01`–`FP10`.
- `Retrofit/Eanin Fae Dec 1 2026 at.txt` — Authoritative CSV data for all **96 Landscape Event Cards** (`1.1`–`8.12`).
- `Retrofit/Retrofit.zip` (`retrofit-studio/reference/IMG-20261202-WA0000.jpg` .. `WA0023.jpg`) — 24 pre-rendered JPG reference sheets & floorplan boards.
- **Missing / Not Supplied:** No individual `.svg` card files or rulebook PDF were present in `Retrofit/`.

## 2. Card Collection Status
- **96 Event Cards (`1.1`–`8.12`):** Imported from `Eanin Fae Dec 1 2026 at.txt` into `js/cardPresets.js` with original IDs, categories, titles, border colours, immediate nuances, escalations, and rewards.
- **Tier 1 / 2 / 3 Remedy Cards (`WA0018`, `WA0002`, `WA0019`):** Template reconstructed (`remedy`); `T1-3` (Radiator Heatfoil & Window Film) and `T3-HP` (Air Source Heat Pump) included with custom SVG artwork.
- **Green Opportunity Cards (`WA0000`):** Template reconstructed (`opportunity`); `OPP-1` (Boiler Upgrade Scheme) and `OPP-SOLAR` included with SVG artwork.
- **Numbered Weather / Surge Cards (`WA0001`, `WA0023`):** Template reconstructed (`weather`); `WTH-17` (Driving Atlantic Rain) included with SVG artwork.

## 3. Map Reconstruction Status
- **`FP01` (1880s Victorian Mid-Terrace House, `WA0003`):** Reconstructed with full room layout, party walls, 3-sided bay windows, and `sceneObjects[]` (rugs, sofas, diagonally rotated armchairs, coffee tables, fireplaces, dining set, stairs, boiler, kitchen counter, stove, trees, hedges).
- **`FP02`–`FP10`:** Authoritative CSV hazard zones and start coordinates imported; architectural layouts and legacy fixtures migrated to `sceneObjects[]`.
- **Asset Deficiency Register:**
  - *Resolved:* `sofa`, `armchair`, `dining_set`, `coffee_table`, `rug`, `fireplace`, `bed`, `kitchen_counter`, `boiler`, `stove`, `stairs`, `tree`, `hedge`.
  - *Future:* `hospital_bed`, `school_desk`, `barbecue`, `garden_pond`, `vegetable_bed`.
