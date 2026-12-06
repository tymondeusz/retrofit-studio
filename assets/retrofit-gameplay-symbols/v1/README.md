# Retrofit Gameplay Symbols v1 — designer-review draft

The 51 symbols (36 solution tags, six roles, four hazards, four trackers and AP) are provisional artwork. Both brass-on-colour and dark-ink SVG variants are included. The original 102 SVG files were verified against the previously generated artwork pack using a deterministic checksum of the path and Git blob hashes.

The Deck Manager retains its existing semantic IDs; the separate registry records the mapping to the artwork IDs. The application defaults to coloured tiles; choose Review ink or Use Text Fallback in the Symbol Glossary, or assign custom artwork. Resetting the app to factory defaults restores review tiles.

All 96 raw matching expressions and their exact bracketed references are recorded in event-matching-index.json. No rules are inferred from /, + or conditional phrases. Original gameplay records were not edited. The designer has not yet approved motifs, exact colours or mechanics. Resource palette approximates tracker sheet WA0022 (charcoal carbon, navy energy, green comfort, burgundy budget); AP is proposed. Test physical print legibility. The separate review PDF and PNG sheets were delivered to the designer outside the runtime repository.

Asset paths in symbol-registry.json are relative to this directory. Runtime bindings are in js/gameplaySymbolArtwork.js. The application currently recognizes bracketed hazard codes and context-sensitive resource expressions; this import does not change token semantics.
