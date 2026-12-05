# Retrofit Studio — Source Material Inventory & Coverage Report

## 1. Source Files Inspected
- `Retrofit/Notes.txt` — High-level game component counts (6 role cards, 72 hazard tokens, 96 event cards, 20 weather cards, 8 surge cards).
- `Retrofit/CSV Block All 10 Chronological.txt` — Authoritative gameplay coordinates, hazards, and start positions for `FP01`–`FP10`.
- `Retrofit/Eanin Fae Dec 1 2026 at.txt` — Authoritative CSV data for all **96 Landscape Event Cards** (`1.1`–`8.12`).
- `Retrofit/Retrofit.zip` (`retrofit-studio/reference/IMG-20261202-WA0000.jpg` .. `WA0023.jpg`) — 24 pre-rendered JPG reference sheets & floorplan boards.
- **Missing / Not Supplied:** No individual `.svg` card files or rulebook PDF were present in `Retrofit/`.

## 2. Card Collection Status (160 Unique IDs)
Imported from the four cleaned tables in `Retrofit/source-audit/` (`retrofit-source-audit.zip`), preserving all original `sourceData` fields separately from render metadata:
- **96 Event Cards (`house_heroes_96_events.csv`):** Imported as `EVT-*` (`challenge` / `opportunity` templates).
- **36 Remedy Cards (`house_heroes_36_remedies.csv`):** Imported as `REM-*` (`remedy` template).
- **20 Seasonal / Weather Cards (`house_heroes_20_seasons.csv`):** Imported as `SEA-*` (`weather` template).
- **8 Surge Cards (`house_heroes_8_surges.csv`):** Imported as `SRG-*` (`surge` template).

## 3. Map Reconstruction Status
- **`FP01` (1880s Victorian Mid-Terrace House, `WA0003`):** Reconstructed with full room layout, party walls, 3-sided bay windows, and `sceneObjects[]` (rugs, sofas, diagonally rotated armchairs, coffee tables, fireplaces, dining set, stairs, boiler, kitchen counter, stove, trees, hedges).
- **`FP02`–`FP10`:** Authoritative CSV hazard zones and start coordinates imported; architectural layouts and legacy fixtures migrated to `sceneObjects[]`.
- **Asset Deficiency Register:**
  - *Resolved:* `sofa`, `armchair`, `dining_set`, `coffee_table`, `rug`, `fireplace`, `bed`, `kitchen_counter`, `boiler`, `stove`, `stairs`, `tree`, `hedge`.
  - *Future:* `hospital_bed`, `school_desk`, `barbecue`, `garden_pond`, `vegetable_bed`.
