// Author-supplied seasonal map matrices, 2026-12-08. Draft; no invented geometry or start coordinates.
// Source order is north-to-south rows, west-to-east columns. Source Teal maps to existing haz_teal.
export const SEASONAL_SOURCE_DEFINITIONS = [
  {
    "id": "DC26-01",
    "ordinal": 1,
    "title": "1880 Victorian Mid-Terrace — Navarino Road / Albion Drive, Dalston / Haggerston (E8)",
    "fabric": "9\" yellow London stock brick (U ≈ 2.1 W/m²K), single-glazed timber sashes (U ≈ 4.9 W/m²K, g ≈ 0.85), ventilated suspended softwood floors over sleeper walls (front/middle), uninsulated Yorkstone outrigger slab (rear), open flues, and Row 9 fully restored.",
    "columnHeader": "Col 1 (West Rain) Col 2 (West Int.) Col 3 (Centre-W) Col 4 (Centre-E) Col 5 (East Int.) Col 6 (East Wall)",
    "rows": [
      {
        "row": 1,
        "label": "Scullery N",
        "cells": [
          {
            "source": "(Excluded Yard)",
            "excluded": true,
            "seasonalHazards": null
          },
          {
            "source": "(Excluded Yard)",
            "excluded": true,
            "seasonalHazards": null
          },
          {
            "source": "Teal/Teal/Blue/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_blue",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Teal/Teal/Teal/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_teal",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Blue/Orange/Orange/Blue (Win)",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": "Win"
          },
          {
            "source": "Teal/Teal/Teal/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_teal",
              "autumn": "haz_teal"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 2,
        "label": "Scullery",
        "cells": [
          {
            "source": "(Excluded Yard)",
            "excluded": true,
            "seasonalHazards": null
          },
          {
            "source": "(Excluded Yard)",
            "excluded": true,
            "seasonalHazards": null
          },
          {
            "source": "Teal/Teal/Teal/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_teal",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Teal/Teal/Teal/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_teal",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Purple/Teal/Teal/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_teal",
              "summer": "haz_teal",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Teal/Teal/Teal/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_teal",
              "autumn": "haz_teal"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 3,
        "label": "Scullery",
        "cells": [
          {
            "source": "(Excluded Yard)",
            "excluded": true,
            "seasonalHazards": null
          },
          {
            "source": "(Excluded Yard)",
            "excluded": true,
            "seasonalHazards": null
          },
          {
            "source": "Blue/Orange/Orange/Blue (Win)",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": "Win"
          },
          {
            "source": "Teal/Teal/Teal/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_teal",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Teal/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_teal",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Teal/Teal/Orange/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_orange",
              "autumn": "haz_teal"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 4,
        "label": "Kitchen",
        "cells": [
          {
            "source": "(Excluded Yard)",
            "excluded": true,
            "seasonalHazards": null
          },
          {
            "source": "(Excluded Yard)",
            "excluded": true,
            "seasonalHazards": null
          },
          {
            "source": "Teal/Teal/Teal/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_teal",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Orange/Orange/Orange/Orange (Range)",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": "Range"
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Teal/Teal/Orange/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_orange",
              "autumn": "haz_teal"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 5,
        "label": "Kitchen",
        "cells": [
          {
            "source": "(Excluded Yard)",
            "excluded": true,
            "seasonalHazards": null
          },
          {
            "source": "(Excluded Yard)",
            "excluded": true,
            "seasonalHazards": null
          },
          {
            "source": "Blue/Orange/Orange/Blue (Win)",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": "Win"
          },
          {
            "source": "Orange/Orange/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Teal/Blue/Orange/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_teal"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 6,
        "label": "Join",
        "cells": [
          {
            "source": "(Excluded Yard)",
            "excluded": true,
            "seasonalHazards": null
          },
          {
            "source": "(Excluded Yard)",
            "excluded": true,
            "seasonalHazards": null
          },
          {
            "source": "Teal/Teal/Teal/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_teal",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Teal/Teal/Teal/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_teal",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Orange/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_orange",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Teal/Teal/Orange/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_orange",
              "autumn": "haz_teal"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 7,
        "label": "Dining",
        "cells": [
          {
            "source": "Teal/Purple/Purple/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Orange/Blue/Blue/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_blue",
              "summer": "haz_blue",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Blue/Orange/Orange/Blue (Win)",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": "Win"
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 8,
        "label": "Dining",
        "cells": [
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Orange/Blue/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 9,
        "label": "Dining/Div",
        "cells": [
          {
            "source": "Teal/Teal/Orange/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_orange",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 10,
        "label": "Parlour",
        "cells": [
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Orange/Blue/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Orange/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_orange",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Blue/Purple/Purple/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_blue"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 11,
        "label": "Parlour",
        "cells": [
          {
            "source": "Teal/Orange/Orange/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Blue/Orange/Orange/Blue (Bay)",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": "Bay"
          },
          {
            "source": "Orange/Orange/Orange/Orange (S)",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": "S"
          },
          {
            "source": "Blue/Orange/Orange/Blue (Bay)",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": "Bay"
          },
          {
            "source": "Blue/Purple/Purple/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Blue/Purple/Purple/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_blue"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 12,
        "label": "South Front",
        "cells": [
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Blue/Orange/Orange/Blue (Bay)",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": "Bay"
          },
          {
            "source": "Orange/Orange/Orange/Orange (S)",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": "S"
          },
          {
            "source": "Blue/Orange/Orange/Blue (Bay)",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": "Bay"
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          }
        ]
      }
    ],
    "complete": true
  },
  {
    "id": "DC26-02",
    "ordinal": 2,
    "title": "1890 Board School — Sebright Primary School, Haggerston (E2)",
    "fabric": "Thick 13.5\"–18\" Queen Anne red brick (U ≈ 1.6 W/m²K), double-height tall timber sash windows (U ≈ 4.8 W/m²K), central assembly hall surrounded by classrooms, coal-fired low-pressure hot-water radiators, and high occupancy CO₂/particulate buildup.",
    "columnHeader": "Col 1 (West Rain) Col 2 (Classroom W) Col 3 (Central Hall) Col 4 (Central Hall) Col 5 (Classroom E) Col 6 (East Wall)",
    "rows": [
      {
        "row": 1,
        "label": "North Win",
        "cells": [
          {
            "source": "Teal/Teal/Blue/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_blue",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 2,
        "label": "Cloak/WC",
        "cells": [
          {
            "source": "Teal/Teal/Teal/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_teal",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Teal/Teal/Teal/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_teal",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 3,
        "label": "Classroom",
        "cells": [
          {
            "source": "Teal/Teal/Blue/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_blue",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Orange/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_orange",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Orange/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_orange",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 4,
        "label": "Classroom",
        "cells": [
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Orange/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_orange",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Orange/Blue/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Orange/Blue/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Orange/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_orange",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 5,
        "label": "Stair/Boiler",
        "cells": [
          {
            "source": "Teal/Teal/Teal/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_teal",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Orange/Orange/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 6,
        "label": "Central Hall",
        "cells": [
          {
            "source": "Teal/Teal/Blue/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_blue",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 7,
        "label": "Central Hall",
        "cells": [
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 8,
        "label": "Classroom",
        "cells": [
          {
            "source": "Teal/Teal/Blue/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_blue",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Orange/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_orange",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Orange/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_orange",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 9,
        "label": "Classroom",
        "cells": [
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Orange/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_orange",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Orange/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_orange",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 10,
        "label": "Front Cls",
        "cells": [
          {
            "source": "Teal/Teal/Orange/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_orange",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Orange/Orange/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Orange/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_orange",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Orange/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_orange",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Orange/Orange/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 11,
        "label": "South Bay",
        "cells": [
          {
            "source": "Teal/Orange/Orange/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Orange/Orange/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Orange/Orange/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 12,
        "label": "South Front",
        "cells": [
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Orange/Orange/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Orange/Orange/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          }
        ]
      }
    ],
    "complete": true
  },
  {
    "id": "DC26-03",
    "ordinal": 3,
    "title": "1900 Turn-of-the-Century Cottage — Bushwood Cottages, Leytonstone (E11)",
    "fabric": "Compact two-storey 9\" solid brick cottage (U ≈ 2.1 W/m²K) without a deep rear outrigger, shallow slate DPC, suspended timber front floor, solid scullery slab at rear, and single-glazed timber casements/sashes.",
    "columnHeader": "Col 1 (West Rain) Col 2 (West Int.) Col 3 (Centre-W) Col 4 (Centre-E) Col 5 (East Hall) Col 6 (East Wall)",
    "rows": [
      {
        "row": 1,
        "label": "Rear Scullery",
        "cells": [
          {
            "source": "Teal/Teal/Teal/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_teal",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Teal/Teal/Teal/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_teal",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Teal/Teal/Teal/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_teal",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Teal/Teal/Blue/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_blue",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Teal/Teal/Teal/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_teal",
              "autumn": "haz_teal"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 2,
        "label": "Kitchen",
        "cells": [
          {
            "source": "Teal/Teal/Teal/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_teal",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Orange/Orange/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Teal/Teal/Teal/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_teal",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Teal/Teal/Orange/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_orange",
              "autumn": "haz_teal"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 3,
        "label": "Kitchen",
        "cells": [
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Orange/Orange/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Orange/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_orange",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 4,
        "label": "Rear Living",
        "cells": [
          {
            "source": "Teal/Purple/Purple/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Orange/Blue/Blue/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_blue",
              "summer": "haz_blue",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 5,
        "label": "Rear Living",
        "cells": [
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Orange/Blue/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 6,
        "label": "Stair/Divide",
        "cells": [
          {
            "source": "Teal/Teal/Orange/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_orange",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 7,
        "label": "Mid Passage",
        "cells": [
          {
            "source": "Teal/Teal/Blue/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_blue",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 8,
        "label": "Front Parlour",
        "cells": [
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Orange/Blue/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Orange/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_orange",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 9,
        "label": "Front Parlour",
        "cells": [
          {
            "source": "Teal/Purple/Purple/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Orange/Blue/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Orange/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_orange",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 10,
        "label": "Front Parlour",
        "cells": [
          {
            "source": "Teal/Teal/Orange/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_orange",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Orange/Orange/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Orange/Orange/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Blue/Purple/Purple/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Blue/Purple/Purple/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_blue"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 11,
        "label": "South Front",
        "cells": [
          {
            "source": "Teal/Orange/Orange/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Orange/Orange/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Blue/Purple/Purple/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Blue/Purple/Purple/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_blue"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 12,
        "label": "South Front",
        "cells": [
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Orange/Orange/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          }
        ]
      }
    ],
    "complete": true
  },
  {
    "id": "DC26-04",
    "ordinal": 4,
    "title": "1910 Edwardian Hospital — Whipps Cross Hospital Pavilion, Leytonstone (E11)",
    "fabric": "Nightingale-style red-brick ward pavilion (13.5\" solid brick, U ≈ 1.7 W/m²K), glazed ceramic tile dadoes, terrazzo floors, opposed tall sash windows on East and West flanks for cross-ventilation, sluice/sterilizer wet rooms at North end, and South-facing sun verandah/dayroom.",
    "columnHeader": "Col 1 (West Win/Rain) Col 2 (West Ward) Col 3 (Central Aisle) Col 4 (Central Aisle) Col 5 (East Ward) Col 6 (East Win)",
    "rows": [
      {
        "row": 1,
        "label": "Sluice/Wet",
        "cells": [
          {
            "source": "Teal/Teal/Teal/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_teal",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Teal/Teal/Teal/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_teal",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Teal/Teal/Teal/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_teal",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Orange/Orange/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 2,
        "label": "Sterilizer",
        "cells": [
          {
            "source": "Teal/Teal/Teal/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_teal",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Teal/Teal/Teal/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_teal",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Orange/Orange/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Teal/Teal/Orange/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_orange",
              "autumn": "haz_teal"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 3,
        "label": "Ward N",
        "cells": [
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 4,
        "label": "Ward N",
        "cells": [
          {
            "source": "Teal/Teal/Blue/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_blue",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 5,
        "label": "Ward Mid",
        "cells": [
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Orange/Blue/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Orange/Blue/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 6,
        "label": "Ward Mid",
        "cells": [
          {
            "source": "Teal/Teal/Blue/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_blue",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Orange/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_orange",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Orange/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_orange",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 7,
        "label": "Ward Mid",
        "cells": [
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Orange/Blue/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Orange/Blue/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 8,
        "label": "Ward S",
        "cells": [
          {
            "source": "Teal/Teal/Blue/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_blue",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 9,
        "label": "Ward S",
        "cells": [
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 10,
        "label": "Dayroom",
        "cells": [
          {
            "source": "Teal/Orange/Orange/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Orange/Orange/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Orange/Orange/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Orange/Orange/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Orange/Orange/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 11,
        "label": "South Sun",
        "cells": [
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Orange/Orange/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Orange/Orange/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 12,
        "label": "South Front",
        "cells": [
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Orange/Orange/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Orange/Orange/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          }
        ]
      }
    ],
    "complete": true
  },
  {
    "id": "DC26-05",
    "ordinal": 5,
    "title": "1920 Warner Flat — Lloyd Park & Lea Bridge Warner Streets, Walthamstow (E17) / Leyton (E10)",
    "fabric": "Early 11\" cavity brick or 9\" solid brick (U ≈ 1.6–2.0 W/m²K), purpose-built ground-floor flat with shared recessed brick entrance arch (Col 6), concrete scullery/bathroom floor at North rear, timber-joisted front bedrooms/parlour, and single-glazed casement/sash windows.",
    "columnHeader": "Col 1 (West Rain) Col 2 (West Int.) Col 3 (Centre-W) Col 4 (Centre-E) Col 5 (East Hall) Col 6 (East Arch/Wall)",
    "rows": [
      {
        "row": 1,
        "label": "Bath/WC N",
        "cells": [
          {
            "source": "Teal/Teal/Teal/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_teal",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Teal/Teal/Teal/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_teal",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Teal/Teal/Teal/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_teal",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Teal/Teal/Blue/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_blue",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Teal/Teal/Teal/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_teal",
              "autumn": "haz_teal"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 2,
        "label": "Scullery",
        "cells": [
          {
            "source": "Teal/Teal/Teal/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_teal",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Orange/Orange/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Teal/Teal/Teal/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_teal",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Teal/Teal/Orange/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_orange",
              "autumn": "haz_teal"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 3,
        "label": "Kitchen",
        "cells": [
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Orange/Orange/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Orange/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_orange",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 4,
        "label": "Living Rm",
        "cells": [
          {
            "source": "Teal/Purple/Purple/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Orange/Blue/Blue/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_blue",
              "summer": "haz_blue",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 5,
        "label": "Living Rm",
        "cells": [
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Orange/Blue/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 6,
        "label": "Corridor",
        "cells": [
          {
            "source": "Teal/Teal/Blue/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_blue",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 7,
        "label": "Bedroom 2",
        "cells": [
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 8,
        "label": "Bedroom 2",
        "cells": [
          {
            "source": "Teal/Teal/Blue/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_blue",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 9,
        "label": "Divide",
        "cells": [
          {
            "source": "Teal/Teal/Orange/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_orange",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 10,
        "label": "Front Bed",
        "cells": [
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Orange/Blue/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Orange/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_orange",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Blue/Purple/Purple/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Blue/Purple/Purple/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_blue"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 11,
        "label": "South Bay",
        "cells": [
          {
            "source": "Teal/Orange/Orange/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Orange/Orange/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Blue/Purple/Purple/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Blue/Purple/Purple/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_blue"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 12,
        "label": "South Front",
        "cells": [
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Orange/Orange/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          }
        ]
      }
    ],
    "complete": true
  },
  {
    "id": "DC26-06",
    "ordinal": 6,
    "title": "1930 Art Deco Mansion Block — Banbury House (Victoria Park), Hackney (E9)",
    "fabric": "11\" uninsulated cavity brick with painted cement render bands (U ≈ 1.5 W/m²K), steel-framed single-glazed Crittall windows (U ≈ 5.2 W/m²K — severe cold bridging and condensation), curved South-facing corner bays, concrete floor slabs, and central communal staircase.",
    "columnHeader": "Col 1 (West Rain) Col 2 (West Flat) Col 3 (Stair Core) Col 4 (Stair Core) Col 5 (East Flat) Col 6 (East Wall)",
    "rows": [
      {
        "row": 1,
        "label": "Bath/Kit N",
        "cells": [
          {
            "source": "Teal/Teal/Teal/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_teal",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Teal/Teal/Teal/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_teal",
              "autumn": "haz_teal"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 2,
        "label": "Kitchen",
        "cells": [
          {
            "source": "Teal/Teal/Teal/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_teal",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Orange/Orange/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Orange/Orange/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Teal/Teal/Orange/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_orange",
              "autumn": "haz_teal"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 3,
        "label": "Kitchen",
        "cells": [
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 4,
        "label": "Bedroom",
        "cells": [
          {
            "source": "Teal/Teal/Blue/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_blue",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 5,
        "label": "Bedroom",
        "cells": [
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Orange/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_orange",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Orange/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_orange",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 6,
        "label": "Hallway",
        "cells": [
          {
            "source": "Teal/Teal/Blue/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_blue",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 7,
        "label": "Living",
        "cells": [
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 8,
        "label": "Living",
        "cells": [
          {
            "source": "Teal/Teal/Orange/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_orange",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Orange/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_orange",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Orange/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_orange",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 9,
        "label": "Living",
        "cells": [
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Orange/Orange/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Orange/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_orange",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Orange/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_orange",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Orange/Orange/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 10,
        "label": "Curved Bay",
        "cells": [
          {
            "source": "Teal/Orange/Orange/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Orange/Orange/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Orange/Orange/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 11,
        "label": "Curved Bay",
        "cells": [
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Orange/Orange/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Orange/Orange/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 12,
        "label": "South Front",
        "cells": [
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          }
        ]
      }
    ],
    "complete": true
  },
  {
    "id": "DC26-07",
    "ordinal": 7,
    "title": "1940 Peabody Flat — Peabody Estate, Cambridge Heath, Bethnal Green (E2)",
    "fabric": "Load-bearing 13.5\"–18\" hard stock brick walk-up block (U ≈ 1.7 W/m²K), dense reinforced concrete/clinker-breeze floors (high thermal mass, cold ground contact), open access balcony/stairwell on North side, single-glazed timber/metal casements, and internal wet/scullery core.",
    "columnHeader": "Col 1 (West Rain) Col 2 (West Int.) Col 3 (Centre-W) Col 4 (Centre-E) Col 5 (East Int.) Col 6 (East Wall)",
    "rows": [
      {
        "row": 1,
        "label": "Balcony/Kit",
        "cells": [
          {
            "source": "Teal/Teal/Blue/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_blue",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Teal/Teal/Teal/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_teal",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 2,
        "label": "Scullery/WC",
        "cells": [
          {
            "source": "Teal/Teal/Teal/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_teal",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Orange/Orange/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Teal/Teal/Teal/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_teal",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Teal/Teal/Teal/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_teal",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Teal/Teal/Teal/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_teal",
              "autumn": "haz_teal"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 3,
        "label": "Kitchen",
        "cells": [
          {
            "source": "Teal/Teal/Teal/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_teal",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Orange/Orange/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 4,
        "label": "Hall/Store",
        "cells": [
          {
            "source": "Teal/Teal/Blue/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_blue",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 5,
        "label": "Bedroom",
        "cells": [
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 6,
        "label": "Bedroom",
        "cells": [
          {
            "source": "Teal/Teal/Blue/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_blue",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 7,
        "label": "Living",
        "cells": [
          {
            "source": "Teal/Purple/Purple/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Orange/Blue/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Orange/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_orange",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 8,
        "label": "Living",
        "cells": [
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Orange/Blue/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Orange/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_orange",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 9,
        "label": "Living",
        "cells": [
          {
            "source": "Teal/Teal/Orange/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_orange",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Orange/Orange/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 10,
        "label": "South Room",
        "cells": [
          {
            "source": "Teal/Orange/Orange/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Orange/Orange/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Orange/Orange/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Orange/Orange/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Orange/Orange/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 11,
        "label": "South Win",
        "cells": [
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Orange/Orange/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Orange/Orange/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 12,
        "label": "South Front",
        "cells": [
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Orange/Orange/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Orange/Orange/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          }
        ]
      }
    ],
    "complete": true
  },
  {
    "id": "DC26-08",
    "ordinal": 8,
    "title": "1950 Post-War Formica Café — E. Pellicci, Bethnal Green Road (E2)",
    "fabric": "Ground-floor commercial unit beneath Victorian brick upper floors, 9\" solid brick walls lined with impervious Vitrolite glass panelling (zero moisture buffering—severe surface condensation), open-plan fry-up counter/griddle (Rows 2–4) generating intense continuous heat (Orange) and cooking aerosol/\\(\\text{PM}_{2.5}\\) (Purple), and large South-facing single-glazed shopfront (Row 12) onto Bethnal Green Road traffic.",
    "columnHeader": "Col 1 (West Rain) Col 2 (Prep/Wash) Col 3 (Griddle/Counter) Col 4 (Griddle/Counter) Col 5 (Service Aisle) Col 6 (East Wall)",
    "rows": [
      {
        "row": 1,
        "label": "Wash-up/WC",
        "cells": [
          {
            "source": "Teal/Teal/Teal/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_teal",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Teal/Teal/Teal/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_teal",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Teal/Teal/Teal/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_teal",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Orange/Orange/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Teal/Teal/Teal/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_teal",
              "autumn": "haz_teal"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 2,
        "label": "Kitchen/Fry",
        "cells": [
          {
            "source": "Teal/Teal/Teal/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_teal",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Orange/Orange/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Orange/Orange/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Orange/Orange/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Teal/Teal/Orange/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_orange",
              "autumn": "haz_teal"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 3,
        "label": "Griddle",
        "cells": [
          {
            "source": "Teal/Teal/Orange/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_orange",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Orange/Orange/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Orange/Orange/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Orange/Orange/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Orange/Orange/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 4,
        "label": "Counter",
        "cells": [
          {
            "source": "Teal/Teal/Orange/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_orange",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Orange/Orange/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Orange/Orange/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 5,
        "label": "Booths N",
        "cells": [
          {
            "source": "Teal/Teal/Teal/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_teal",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Orange/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_orange",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Orange/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_orange",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Teal/Teal/Teal/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_teal",
              "autumn": "haz_teal"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 6,
        "label": "Booths Mid",
        "cells": [
          {
            "source": "Teal/Teal/Teal/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_teal",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Orange/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_orange",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Orange/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_orange",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Teal/Teal/Teal/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_teal",
              "autumn": "haz_teal"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 7,
        "label": "Booths Mid",
        "cells": [
          {
            "source": "Teal/Teal/Teal/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_teal",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Orange/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_orange",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Orange/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_orange",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Teal/Teal/Teal/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_teal",
              "autumn": "haz_teal"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 8,
        "label": "Booths S",
        "cells": [
          {
            "source": "Teal/Teal/Orange/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_orange",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Orange/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_orange",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Orange/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_orange",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Teal/Teal/Orange/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_orange",
              "autumn": "haz_teal"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 9,
        "label": "Front Dining",
        "cells": [
          {
            "source": "Teal/Teal/Orange/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_orange",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Orange/Orange/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Orange/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_orange",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Orange/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_orange",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Teal/Teal/Orange/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_orange",
              "autumn": "haz_teal"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 10,
        "label": "Shopfront",
        "cells": [
          {
            "source": "Teal/Orange/Orange/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Orange/Orange/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Orange/Orange/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Orange/Orange/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Blue/Purple/Purple/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_blue"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 11,
        "label": "Shopfront",
        "cells": [
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Orange/Orange/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 12,
        "label": "Bethnal Gr Rd",
        "cells": [
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Orange/Orange/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          }
        ]
      }
    ],
    "complete": true
  },
  {
    "id": "DC26-09",
    "ordinal": 9,
    "title": "1960 Social Housing Flat — Cranbrook Estate, Bethnal Green (E2)",
    "fabric": "Reinforced concrete frame with uninsulated brick/precast infill panels (U ≈ 1.4–1.8 W/m²K), exposed concrete floor/balcony slab edges creating severe linear thermal bridges (Teal condensation), large single-glazed metal/timber picture windows (U ≈ 4.8 W/m²K), and district/warm-air heating driving internal dry/stagnant air.",
    "columnHeader": "Col 1 (West Rain) Col 2 (West Int.) Col 3 (Wet Core) Col 4 (Wet Core) Col 5 (East Int.) Col 6 (East Wall)",
    "rows": [
      {
        "row": 1,
        "label": "North Win",
        "cells": [
          {
            "source": "Teal/Teal/Blue/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_blue",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Teal/Teal/Teal/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_teal",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Teal/Teal/Teal/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_teal",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Teal/Teal/Blue/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_blue",
              "autumn": "haz_teal"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 2,
        "label": "Bedroom N",
        "cells": [
          {
            "source": "Teal/Teal/Teal/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_teal",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Teal/Teal/Teal/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_teal",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Teal/Teal/Teal/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_teal",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Teal/Teal/Teal/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_teal",
              "autumn": "haz_teal"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 3,
        "label": "Bedroom N",
        "cells": [
          {
            "source": "Teal/Teal/Blue/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_blue",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Orange/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_orange",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Teal/Teal/Teal/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_teal",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Orange/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_orange",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 4,
        "label": "Kitchen Core",
        "cells": [
          {
            "source": "Teal/Teal/Blue/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_blue",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Orange/Orange/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 5,
        "label": "Hall/Core",
        "cells": [
          {
            "source": "Teal/Teal/Blue/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_blue",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 6,
        "label": "Bedroom 2",
        "cells": [
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 7,
        "label": "Bedroom 2",
        "cells": [
          {
            "source": "Teal/Teal/Blue/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_blue",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Orange/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_orange",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Orange/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_orange",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 8,
        "label": "Living",
        "cells": [
          {
            "source": "Teal/Teal/Orange/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_orange",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Orange/Blue/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Orange/Blue/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 9,
        "label": "Living",
        "cells": [
          {
            "source": "Teal/Teal/Orange/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_orange",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Orange/Orange/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Orange/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_orange",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Orange/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_orange",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Orange/Orange/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 10,
        "label": "Living S",
        "cells": [
          {
            "source": "Teal/Orange/Orange/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Orange/Orange/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Orange/Orange/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Orange/Orange/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Orange/Orange/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 11,
        "label": "Picture Win",
        "cells": [
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Orange/Orange/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 12,
        "label": "Concrete Slab",
        "cells": [
          {
            "source": "Teal/Teal/Orange/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_orange",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Orange/Orange/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Teal/Teal/Orange/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_orange",
              "autumn": "haz_teal"
            },
            "annotation": null
          }
        ]
      }
    ],
    "complete": true
  },
  {
    "id": "DC26-10",
    "ordinal": 10,
    "title": "1970 Brutalist Flat — Balfron Tower / Brownfield Estate, Poplar (E14)",
    "fabric": "Uninsulated board-marked reinforced concrete walls and slabs (U ≈ 2.2–2.8 W/m²K — extreme thermal conductivity and cold-bridge condensation), detached lift/service tower linked by concrete bridges (North entry), single-glazed horizontal pivot/sliding windows, electric storage heating, and severe summer overheating behind South glazing.",
    "columnHeader": "Col 1 (West Concrete) Col 2 (West Int.) Col 3 (Core/Bath) Col 4 (Kitchen/Core) Col 5 (East Int.) Col 6 (East Concrete)",
    "rows": [
      {
        "row": 1,
        "label": "North Entry",
        "cells": [
          {
            "source": "Teal/Teal/Teal/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_teal",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Teal/Teal/Teal/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_teal",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Teal/Teal/Teal/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_teal",
              "autumn": "haz_teal"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 2,
        "label": "Bath/Kit",
        "cells": [
          {
            "source": "Teal/Teal/Teal/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_teal",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Teal/Teal/Teal/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_teal",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Teal/Teal/Teal/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_teal",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Orange/Orange/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Teal/Teal/Teal/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_teal",
              "autumn": "haz_teal"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 3,
        "label": "Kitchen",
        "cells": [
          {
            "source": "Teal/Teal/Teal/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_teal",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Teal/Teal/Orange/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_orange",
              "autumn": "haz_teal"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 4,
        "label": "Internal Hall",
        "cells": [
          {
            "source": "Teal/Teal/Teal/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_teal",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Teal/Teal/Teal/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_teal",
              "autumn": "haz_teal"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 5,
        "label": "Bedroom 2",
        "cells": [
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Teal/Teal/Blue/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_blue",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Teal/Teal/Blue/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_blue",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 6,
        "label": "Bedroom 2",
        "cells": [
          {
            "source": "Teal/Teal/Teal/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_teal",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Teal/Teal/Teal/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_teal",
              "autumn": "haz_teal"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 7,
        "label": "Bedroom 1",
        "cells": [
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Teal/Teal/Blue/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_blue",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Teal/Teal/Blue/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_blue",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 8,
        "label": "Living",
        "cells": [
          {
            "source": "Teal/Teal/Orange/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_orange",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Orange/Blue/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Orange/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_orange",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Orange/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_orange",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Orange/Blue/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Teal/Teal/Orange/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_orange",
              "autumn": "haz_teal"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 9,
        "label": "Living",
        "cells": [
          {
            "source": "Teal/Teal/Orange/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_orange",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Orange/Orange/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Orange/Orange/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Orange/Orange/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Orange/Orange/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Teal/Teal/Orange/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_orange",
              "autumn": "haz_teal"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 10,
        "label": "Living S",
        "cells": [
          {
            "source": "Teal/Orange/Orange/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Orange/Orange/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Orange/Orange/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Orange/Orange/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Orange/Orange/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 11,
        "label": "South Win",
        "cells": [
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Orange/Orange/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 12,
        "label": "Concrete Slab",
        "cells": [
          {
            "source": "Teal/Teal/Orange/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_orange",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Orange/Orange/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Teal/Teal/Orange/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_orange",
              "autumn": "haz_teal"
            },
            "annotation": null
          }
        ]
      }
    ],
    "complete": true
  },
  {
    "id": "DC26-11",
    "ordinal": 11,
    "title": "1980s Brick Bungalow / Infill — Beckton & Cyprus Low-Rise Bungalows, Newham (E6)",
    "fabric": "Early insulated cavity brick (50mm partial-fill mineral wool, U ≈ 0.60 W/m²K), uninsulated concrete floor slab edge (Teal perimeter cold bridge), early sealed uPVC double glazing (U ≈ 2.8 W/m²K) drastically reducing trickle ventilation and causing internal humidity/VOC buildup (Purple/Teal), plus low-lying Beckton marshland ground moisture.",
    "columnHeader": "Col 1 (West Rain) Col 2 (West Int.) Col 3 (Centre-W) Col 4 (Centre-E) Col 5 (East Int.) Col 6 (East Wall)",
    "rows": [
      {
        "row": 1,
        "label": "Bath/Kit N",
        "cells": [
          {
            "source": "Teal/Teal/Teal/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_teal",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Teal/Teal/Teal/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_teal",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Teal/Teal/Teal/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_teal",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Teal/Teal/Teal/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_teal",
              "autumn": "haz_teal"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 2,
        "label": "Kitchen",
        "cells": [
          {
            "source": "Teal/Teal/Teal/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_teal",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Orange/Orange/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Teal/Teal/Teal/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_teal",
              "autumn": "haz_teal"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 3,
        "label": "Bedroom N",
        "cells": [
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 4,
        "label": "Bedroom N",
        "cells": [
          {
            "source": "Teal/Teal/Blue/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_blue",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 5,
        "label": "Central Hall",
        "cells": [
          {
            "source": "Teal/Teal/Blue/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_blue",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 6,
        "label": "Central Hall",
        "cells": [
          {
            "source": "Teal/Teal/Blue/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_blue",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 7,
        "label": "Bedroom 2",
        "cells": [
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 8,
        "label": "Living",
        "cells": [
          {
            "source": "Teal/Teal/Orange/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_orange",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Orange/Blue/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 9,
        "label": "Living",
        "cells": [
          {
            "source": "Teal/Teal/Orange/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_orange",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Orange/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_orange",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Orange/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_orange",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 10,
        "label": "Living S",
        "cells": [
          {
            "source": "Teal/Orange/Orange/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Orange/Orange/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Orange/Orange/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Orange/Orange/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Blue/Purple/Purple/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Blue/Purple/Purple/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_blue"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 11,
        "label": "South Win",
        "cells": [
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Orange/Orange/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Blue/Purple/Purple/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Blue/Purple/Purple/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_blue"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 12,
        "label": "South Front",
        "cells": [
          {
            "source": "Teal/Orange/Orange/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Orange/Orange/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          }
        ]
      }
    ],
    "complete": true
  },
  {
    "id": "DC26-12",
    "ordinal": 12,
    "title": "1990s High Street / Business Park Office — Stratford High Street Offices (E15)",
    "fabric": "Deep-plan (14.4m deep) sealed commercial office (U ≈ 0.45 W/m²K walls, U ≈ 2.6 W/m²K tinted double-glazed curtain wall), internal heat gains from desktop computers/servers/lighting (Orange) dominating the core year-round, stagnant deep-plan air / office printer VOCs & CO₂ (Purple), and heavy Stratford High Street arterial NO₂/\\(\\text{PM}_{2.5}\\) (Purple) at the South entrance.",
    "columnHeader": "Col 1 (West Rain) Col 2 (West Zone) Col 3 (Deep Core) Col 4 (Server/WC Core) Col 5 (East Zone) Col 6 (East Glazing)",
    "rows": [
      {
        "row": 1,
        "label": "North Win",
        "cells": [
          {
            "source": "Teal/Teal/Blue/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_blue",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Teal/Teal/Teal/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_teal",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 2,
        "label": "North Zone",
        "cells": [
          {
            "source": "Teal/Teal/Blue/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_blue",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Teal/Teal/Teal/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_teal",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 3,
        "label": "IT/Print Core",
        "cells": [
          {
            "source": "Teal/Teal/Blue/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_blue",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Orange/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_orange",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Orange/Orange/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Orange/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_orange",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 4,
        "label": "Deep Plan",
        "cells": [
          {
            "source": "Teal/Teal/Orange/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_orange",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Orange/Orange/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Orange/Orange/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Orange/Orange/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 5,
        "label": "Deep Plan",
        "cells": [
          {
            "source": "Teal/Teal/Orange/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_orange",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Orange/Orange/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Orange/Orange/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 6,
        "label": "Deep Plan",
        "cells": [
          {
            "source": "Teal/Teal/Orange/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_orange",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Orange/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_orange",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Orange/Orange/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Orange/Orange/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Orange/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_orange",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 7,
        "label": "Deep Plan",
        "cells": [
          {
            "source": "Teal/Teal/Orange/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_orange",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Orange/Orange/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Orange/Orange/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 8,
        "label": "Open Office",
        "cells": [
          {
            "source": "Teal/Teal/Orange/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_orange",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Orange/Orange/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Orange/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_orange",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Orange/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_orange",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Orange/Orange/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 9,
        "label": "Open Office",
        "cells": [
          {
            "source": "Teal/Teal/Orange/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_orange",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Orange/Orange/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Orange/Orange/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Orange/Orange/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Orange/Orange/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 10,
        "label": "South Zone",
        "cells": [
          {
            "source": "Teal/Orange/Orange/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Orange/Orange/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Orange/Orange/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Orange/Orange/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 11,
        "label": "Curtain Wall",
        "cells": [
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Orange/Orange/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 12,
        "label": "Stratford Rd",
        "cells": [
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Orange/Orange/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          }
        ]
      }
    ],
    "complete": true
  },
  {
    "id": "DC26-13",
    "ordinal": 13,
    "title": "2000 Contemporary Modern House — Blue House / Urban Infill, Hackney (E8)",
    "fabric": "Tight urban infill plot with insulated block/timber-frame envelope (U ≈ 0.30 W/m²K), low-E argon double glazing (U ≈ 1.6 W/m²K), acrylic render over external insulation prone to West-facing algae/moisture retention (Teal), high airtightness (~3–5 m³/h·m²) without full MVHR causing internal CO₂/cooking buildup (Purple), and large South architectural glazing causing summer overheating (Orange).",
    "columnHeader": "Col 1 (West Rain) Col 2 (West Int.) Col 3 (Centre-W) Col 4 (Centre-E) Col 5 (East Stair) Col 6 (East Wall)",
    "rows": [
      {
        "row": 1,
        "label": "Utility/WC N",
        "cells": [
          {
            "source": "Teal/Teal/Teal/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_teal",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Teal/Teal/Teal/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_teal",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Teal/Teal/Teal/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_teal",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Teal/Teal/Teal/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_teal",
              "autumn": "haz_teal"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 2,
        "label": "Kitchen",
        "cells": [
          {
            "source": "Teal/Teal/Teal/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_teal",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Orange/Orange/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 3,
        "label": "Kitchen",
        "cells": [
          {
            "source": "Teal/Teal/Blue/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_blue",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Orange/Orange/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 4,
        "label": "Dining",
        "cells": [
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 5,
        "label": "Dining",
        "cells": [
          {
            "source": "Teal/Teal/Blue/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_blue",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 6,
        "label": "Atrium/Stair",
        "cells": [
          {
            "source": "Teal/Teal/Orange/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_orange",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Orange/Blue/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 7,
        "label": "Living",
        "cells": [
          {
            "source": "Teal/Teal/Orange/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_orange",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Orange/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_orange",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 8,
        "label": "Living",
        "cells": [
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Orange/Blue/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Orange/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_orange",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 9,
        "label": "Living",
        "cells": [
          {
            "source": "Teal/Teal/Orange/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_orange",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Orange/Orange/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Orange/Orange/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Orange/Orange/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 10,
        "label": "South Living",
        "cells": [
          {
            "source": "Teal/Orange/Orange/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Orange/Orange/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Orange/Orange/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Orange/Orange/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Blue/Purple/Purple/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Blue/Purple/Purple/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_blue"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 11,
        "label": "South Glass",
        "cells": [
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Orange/Orange/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Blue/Purple/Purple/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Blue/Purple/Purple/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_blue"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 12,
        "label": "South Front",
        "cells": [
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Orange/Orange/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          }
        ]
      }
    ],
    "complete": true
  },
  {
    "id": "DC26-14",
    "ordinal": 14,
    "title": "2010 Modern High Street Shopfront — Broadway Market Shopfronts, Hackney (E8)",
    "fabric": "Stripped-back bare 9\" Victorian solid brick (exposed internal masonry increases hygroscopic damp/cold surface risk), thermally uninsulated black steel-framed shopfront glazing (U ≈ 3.2 W/m²K) on the South elevation (Row 12), commercial espresso machines/ovens (Orange + Teal steam) in the mid-counter zone, and crowded customer CO₂/street ingress (Purple).",
    "columnHeader": "Col 1 (West Bare Brick) Col 2 (Prep/Store) Col 3 (Roast/Bake) Col 4 (Espresso Bar) Col 5 (Customer Queue) Col 6 (East Bare Brick)",
    "rows": [
      {
        "row": 1,
        "label": "Rear Store/WC",
        "cells": [
          {
            "source": "Teal/Teal/Teal/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_teal",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Teal/Teal/Teal/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_teal",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Teal/Teal/Teal/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_teal",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Teal/Teal/Teal/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_teal",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Teal/Teal/Teal/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_teal",
              "autumn": "haz_teal"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 2,
        "label": "Prep Kitchen",
        "cells": [
          {
            "source": "Teal/Teal/Teal/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_teal",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Teal/Teal/Teal/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_teal",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Orange/Orange/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Teal/Teal/Teal/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_teal",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Teal/Teal/Teal/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_teal",
              "autumn": "haz_teal"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 3,
        "label": "Bake/Oven",
        "cells": [
          {
            "source": "Teal/Teal/Orange/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_orange",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Orange/Orange/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Orange/Orange/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Teal/Teal/Orange/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_orange",
              "autumn": "haz_teal"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 4,
        "label": "Espresso/Steam",
        "cells": [
          {
            "source": "Teal/Teal/Orange/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_orange",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Teal/Teal/Teal/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_teal",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Orange/Orange/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Teal/Teal/Teal/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_teal",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 5,
        "label": "Counter",
        "cells": [
          {
            "source": "Teal/Teal/Blue/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_blue",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Orange/Orange/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 6,
        "label": "Seating Mid",
        "cells": [
          {
            "source": "Teal/Teal/Blue/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_blue",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 7,
        "label": "Seating Mid",
        "cells": [
          {
            "source": "Teal/Teal/Blue/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_blue",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Orange/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_orange",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Orange/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_orange",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 8,
        "label": "Seating S",
        "cells": [
          {
            "source": "Teal/Teal/Orange/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_orange",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Orange/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_orange",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Orange/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_orange",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 9,
        "label": "Window Bench",
        "cells": [
          {
            "source": "Teal/Teal/Orange/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_teal",
              "summer": "haz_orange",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Orange/Orange/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Orange/Orange/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Orange/Orange/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Blue/Blue/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_blue",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 10,
        "label": "Steel Front",
        "cells": [
          {
            "source": "Teal/Orange/Orange/Teal",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_teal",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_teal"
            },
            "annotation": null
          },
          {
            "source": "Orange/Orange/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Orange/Orange/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Orange/Orange/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Blue/Purple/Purple/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_blue"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 11,
        "label": "Steel Front",
        "cells": [
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Orange/Orange/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          }
        ]
      },
      {
        "row": 12,
        "label": "Broadway Mkt",
        "cells": [
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Orange/Orange/Orange/Orange",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_orange",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_orange"
            },
            "annotation": null
          },
          {
            "source": "Blue/Orange/Orange/Blue",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_blue",
              "spring": "haz_orange",
              "summer": "haz_orange",
              "autumn": "haz_blue"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          },
          {
            "source": "Purple/Purple/Purple/Purple",
            "excluded": false,
            "seasonalHazards": {
              "winter": "haz_purple",
              "spring": "haz_purple",
              "summer": "haz_purple",
              "autumn": "haz_purple"
            },
            "annotation": null
          }
        ]
      }
    ],
    "complete": true
  },
  {
    "id": "DC26-15",
    "ordinal": 15,
    "title": "2020 Mixed-Use High Street / Station Development — East Village, Stratford (E15)",
    "fabric": "High-insulation brick-clad facade (U ≈ 0.18 W/m²K), triple/high-performance double glazing (U ≈ 1.1 W/m²K), high airtightness (< 3 m³/h·m²) + MVHR, severe Part O summer overheating risk (Orange) across South-facing open-plan living/kitchens (Rows 8–12) driven by district-heating pipework heat gains and low purge-ventilation acoustics near bus/station hubs, plus bus-station NO₂/brake-dust ingress (Purple) at the South street threshold.",
    "columnHeader": null,
    "rows": [],
    "complete": false
  }
];
export const SEASONAL_KEYS = ['winter','spring','summer','autumn'];
export function makeSeasonalFactoryMaps(createBlankMapDocument) {
  return SEASONAL_SOURCE_DEFINITIONS.filter(d => d.complete).map(d => {
    const doc = createBlankMapDocument({
      id: 'factory-' + d.id.toLowerCase(), sourcePresetId: d.id, isFactoryPreset: true,
      name: d.title.split(' — ')[0], period: d.title.split(' ')[0],
      buildingType: 'Seasonal hazard matrix — architectural draft', rows: 12, cols: 6, trulyEmpty: true
    });
    doc.metadata = {...doc.metadata, sourceCollection:'draught-craft-2026-12-08', sourceTitle:d.title,
      fabricAndPhysics:d.fabric, sourceColumnHeader:d.columnHeader,
      sourceRowLabels:d.rows.map(r=>r.label),
      notes:'Draft seasonal matrix; geometry, furniture and front hallway start are not supplied. Source data is independent of visual surfaces. Triangle positions are provisional: top winter, right spring, bottom summer, left autumn.'};
    doc.grid = d.rows.map(row => row.cells.map(cell => ({
      terrain:'floor_neutral', hazard:null, label:'', excluded:cell.excluded,
      seasonalHazards:cell.seasonalHazards, sourceHazardEncoding:cell.source,
      sourceAnnotation:cell.annotation || null
    })));
    doc.presentation.hazardOpacity=0.72;
    doc.startCoord=null;
    doc.createdAt=doc.updatedAt='2026-12-08T00:00:00.000Z';
    return doc;
  });
}
