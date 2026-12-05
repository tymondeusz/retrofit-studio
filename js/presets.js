// 10 Chronological Building Floorplans from CSV Block All 10 Chronological.txt
export const FLOORPLAN_PRESETS = [
  {
    id: 'FP01',
    name: '1880s Victorian Mid-Terrace House',
    start: 'R5C2',
    blue: ['R1C3','R1C4','R1C5','R2C2','R5C2','R6C3','R6C4'],
    teal: ['R1C7','R2C8','R4C7','R4C11','R5C11'],
    orange: ['R2C11','R3C10','R3C11','R5C10'],
    purple: ['R1C9','R2C1','R2C5','R3C1','R6C6'],
    layout: {
      terrain: {
        // Col 1: Front Path & Street Greenery
        'R1C1': 'street', 'R2C1': 'street', 'R3C1': 'street', 'R4C1': 'street', 'R5C1': 'street', 'R6C1': 'street',
        // Col 2: Front Yard / Porch
        'R1C2': 'garden', 'R2C2': 'garden', 'R3C2': 'street', 'R4C2': 'street', 'R5C2': 'garden', 'R6C2': 'garden',
        // Col 9-10: Kitchen
        'R1C9': 'floor_kitchen', 'R1C10': 'roof',
        'R2C9': 'floor_kitchen', 'R2C10': 'floor_kitchen',
        'R3C9': 'floor_kitchen', 'R3C10': 'floor_kitchen',
        // Col 6-8, Row 3-4: Central Hallway / Stairs
        'R3C6': 'floor_hall', 'R3C7': 'floor_hall', 'R3C8': 'floor_hall',
        'R4C6': 'floor_hall', 'R4C7': 'floor_hall', 'R4C8': 'floor_hall',
        // Col 11-12: Back Yard / Garden
        'R1C11': 'garden', 'R1C12': 'garden', 'R2C11': 'garden', 'R2C12': 'garden',
        'R3C11': 'garden', 'R3C12': 'garden', 'R4C11': 'garden', 'R4C12': 'garden',
        'R5C11': 'garden', 'R5C12': 'garden', 'R6C11': 'garden', 'R6C12': 'garden',
      },
      walls: {
        // Front exterior wall (Col 3 left)
        'R1C3': { top: true, left: true }, 'R2C3': { left: true }, 'R3C3': { left: true, bottom: true },
        'R4C3': { left: true }, 'R5C3': { left: true }, 'R6C3': { left: true, bottom: true },
        // Top & Bottom Party Walls
        'R1C4': { top: true }, 'R1C5': { top: true }, 'R1C6': { top: true, left: true }, 'R1C7': { top: true }, 'R1C8': { top: true }, 'R1C9': { top: true, left: true }, 'R1C10': { top: true, right: true },
        'R6C4': { bottom: true }, 'R6C5': { bottom: true }, 'R6C6': { bottom: true }, 'R6C7': { bottom: true }, 'R6C8': { bottom: true }, 'R6C9': { bottom: true }, 'R6C10': { bottom: true, right: true },
        // Internal room dividers
        'R2C6': { left: true }, 'R2C9': { left: true },
        'R3C6': { top: true, left: true }, 'R3C7': { top: true }, 'R3C8': { top: true }, 'R3C9': { left: true }, 'R3C10': { right: true, bottom: true },
        'R4C10': { right: true }, 'R5C10': { right: true },
      },
      openings: {
        'R2C3': { left: { type: 'bay_window', flipped: false } },
        'R4C3': { left: { type: 'bay_window', flipped: false } },
        'R3C3': { left: { type: 'door', flipped: false } },
        'R3C6': { left: { type: 'door', flipped: false } },
        'R2C9': { left: { type: 'door', flipped: true } },
        'R3C10': { right: { type: 'door', flipped: false } },
      },
      fixtures: {},
      sceneObjects: [
        // Upper Living Room
        { id: 'obj-rug-1', assetId: 'rug', x: 3.45, y: 1.5, w: 2.2, h: 1.55, rotation: 0 },
        { id: 'obj-sofa-1', assetId: 'sofa', x: 3.45, y: 0.65, w: 1.85, h: 0.85, rotation: 0 },
        { id: 'obj-arm-1', assetId: 'armchair', x: 2.65, y: 1.85, w: 0.85, h: 0.85, rotation: 35 },
        { id: 'obj-arm-2', assetId: 'armchair', x: 4.15, y: 2.15, w: 0.85, h: 0.85, rotation: -35 },
        { id: 'obj-coffee-1', assetId: 'coffee_table', x: 3.45, y: 1.5, w: 1.0, h: 0.62, rotation: 0 },
        { id: 'obj-fire-1', assetId: 'fireplace', x: 4.68, y: 1.5, w: 1.1, h: 0.58, rotation: 90 },
        // Lower Parlour
        { id: 'obj-rug-2', assetId: 'rug', x: 3.45, y: 4.5, w: 2.2, h: 1.55, rotation: 0 },
        { id: 'obj-sofa-2', assetId: 'sofa', x: 3.45, y: 3.65, w: 1.85, h: 0.85, rotation: 0 },
        { id: 'obj-arm-3', assetId: 'armchair', x: 2.65, y: 4.85, w: 0.85, h: 0.85, rotation: 40 },
        { id: 'obj-fire-2', assetId: 'fireplace', x: 4.68, y: 4.5, w: 1.1, h: 0.58, rotation: 90 },
        // Dining Room & Central Hallway
        { id: 'obj-dine-1', assetId: 'dining_set', x: 6.5, y: 1.45, w: 1.5, h: 1.15, rotation: 0 },
        { id: 'obj-stairs-1', assetId: 'stairs', x: 6.95, y: 3.45, w: 1.5, h: 0.8, rotation: 0 },
        // Kitchen
        { id: 'obj-boiler-1', assetId: 'boiler', x: 8.5, y: 0.45, w: 0.6, h: 0.6, rotation: 0 },
        { id: 'obj-counter-1', assetId: 'kitchen_counter', x: 8.8, y: 1.45, w: 1.3, h: 0.55, rotation: 90 },
        { id: 'obj-stove-1', assetId: 'stove', x: 8.5, y: 2.55, w: 0.7, h: 0.6, rotation: 0 },
        // Exterior Trees & Hedges
        { id: 'obj-tree-1', assetId: 'tree', x: 11.4, y: 1.2, w: 1.05, h: 1.05, rotation: 0 },
        { id: 'obj-tree-2', assetId: 'tree', x: 11.3, y: 5.2, w: 1.15, h: 1.15, rotation: 25 },
        { id: 'obj-hedge-1', assetId: 'hedge', x: 1.5, y: 0.55, w: 1.2, h: 0.5, rotation: 90 },
        { id: 'obj-hedge-2', assetId: 'hedge', x: 1.5, y: 5.35, w: 1.2, h: 0.5, rotation: 90 },
      ],
      labels: {
        'R2C4': 'Living Room',
        'R5C4': 'Parlour',
        'R2C7': 'Dining Room',
        'R3C7': 'Hallway',
        'R2C9': 'Kitchen',
        'R1C10': 'Roof',
        'R3C11': 'Back Yard',
        'R3C1': 'Front Path',
      },
    },
  },
  {
    id: 'FP02',
    name: '1890s/1900s Victorian Board School',
    start: 'R3C1',
    blue: ['R1C4','R1C5','R1C6','R1C7','R1C8','R2C4','R6C4','R6C5','R6C6'],
    teal: ['R1C2','R2C2','R5C1','R6C1','R6C2'],
    orange: ['R5C8','R5C9','R5C10','R5C11','R6C8','R6C9','R6C10','R6C11'],
    purple: ['R1C1','R2C10','R3C1','R3C10'],
    layout: {
      terrain: {
        'R1C1':'street','R2C1':'street','R3C1':'street','R4C1':'street','R5C1':'hedge','R6C1':'hedge',
        'R1C2':'floor_hall','R2C2':'floor_hall','R5C2':'floor_hall','R6C2':'floor_hall',
        'R1C12':'garden','R2C12':'garden','R3C12':'garden','R4C12':'garden','R5C12':'garden','R6C12':'garden',
      },
      walls: {
        'R1C2':{top:'wall_party',left:'wall'},'R2C2':{left:'wall'},'R3C2':{left:'wall'},'R4C2':{left:'wall'},'R5C2':{left:'wall'},'R6C2':{bottom:'wall_party',left:'wall'},
        'R1C4':{top:'wall_party',left:'wall'},'R2C4':{left:'wall'},'R5C4':{left:'wall'},'R6C4':{bottom:'wall_party',left:'wall'},
        'R1C9':{top:'wall_party',left:'wall'},'R2C9':{left:'wall'},'R5C9':{left:'wall'},'R6C9':{bottom:'wall_party',left:'wall'},
        'R1C11':{top:'wall_party',right:'wall'},'R2C11':{right:'wall'},'R3C11':{right:'wall'},'R4C11':{right:'wall'},'R5C11':{right:'wall'},'R6C11':{bottom:'wall_party',right:'wall'},
      },
      openings: {
        'R3C2':{left:{type:'door',flipped:false}},'R3C4':{left:{type:'door',flipped:false}},'R4C9':{left:{type:'door',flipped:false}},
        'R1C6':{top:{type:'window',flipped:false}},'R6C6':{bottom:{type:'window',flipped:false}},'R5C11':{right:{type:'window',flipped:false}},
      },
      fixtures: { 'R2C10':'boiler', 'R3C6':'table', 'R5C6':'table' },
      labels: { 'R1C2':'Cloakroom', 'R3C6':'Assembly Hall', 'R2C10':'Boiler Rm', 'R5C10':'South Class' },
    },
  },
  {
    id: 'FP03',
    name: '1910s Edwardian Hospital Ward',
    start: 'R1C2',
    blue: ['R1C2','R1C6','R1C7','R1C8','R6C6','R6C7','R6C8'],
    teal: ['R1C3','R1C4','R1C5','R5C3','R5C4'],
    orange: ['R2C11','R3C11','R3C12','R4C11'],
    purple: ['R1C1','R1C9','R1C10','R2C1'],
    layout: {
      terrain: {
        'R1C1':'street','R2C1':'street','R3C1':'street','R4C1':'street','R5C1':'street','R6C1':'street',
        'R1C3':'floor_kitchen','R1C4':'floor_kitchen','R1C5':'floor_kitchen','R3C3':'floor_hall','R3C6':'floor_hall','R3C9':'floor_hall',
        'R2C11':'roof','R3C11':'roof','R4C11':'roof','R1C12':'garden','R6C12':'garden',
      },
      walls: {
        'R1C2':{top:'wall_party',left:'wall'},'R2C2':{left:'wall'},'R3C2':{left:'wall'},'R4C2':{left:'wall'},'R5C2':{left:'wall'},'R6C2':{bottom:'wall_party',left:'wall'},
        'R1C6':{top:'wall_party',left:'wall'},'R6C6':{bottom:'wall_party',left:'wall'},
        'R1C10':{top:'wall_party',right:'wall'},'R2C10':{right:'wall'},'R3C10':{right:'wall'},'R4C10':{right:'wall'},'R5C10':{right:'wall'},'R6C10':{bottom:'wall_party',right:'wall'},
      },
      openings: {
        'R1C2':{left:{type:'door',flipped:false}},'R1C6':{top:{type:'window',flipped:false}},'R1C8':{top:{type:'window',flipped:false}},
        'R6C6':{bottom:{type:'window',flipped:false}},'R3C10':{right:{type:'door',flipped:false}},
      },
      fixtures: { 'R1C4':'sink', 'R3C6':'table', 'R5C4':'sofa' },
      labels: { 'R1C4':'Sluice Rm', 'R3C6':'Nightingale Ward', 'R3C11':'Glass Veranda', 'R1C1':'Ambulance Bay' },
    },
  },
  {
    id: 'FP04',
    name: '1920s Interwar Semi-Detached House',
    start: 'R5C2',
    blue: ['R1C2','R1C3','R1C4','R1C5','R1C6','R1C7','R1C8','R5C2','R6C2','R6C3','R6C4','R6C5','R6C6','R6C7','R6C8'],
    teal: ['R2C8','R2C9','R5C11','R6C11'],
    orange: ['R4C10','R4C11','R5C10'],
    purple: ['R1C10','R3C3','R4C3'],
    layout: {
      terrain: {
        'R1C1':'hedge','R2C1':'hedge','R3C1':'street','R4C1':'street','R5C1':'street','R6C1':'hedge',
        'R2C8':'floor_kitchen','R2C9':'floor_kitchen','R3C6':'floor_hall','R4C6':'floor_hall',
        'R4C10':'roof','R5C10':'roof','R1C12':'garden','R2C12':'garden','R3C12':'garden','R4C12':'garden_path','R5C12':'garden','R6C12':'garden',
      },
      walls: {
        'R1C2':{top:'wall_party',left:'wall'},'R2C2':{left:'wall'},'R3C2':{left:'wall'},'R4C2':{left:'wall'},'R5C2':{left:'wall'},'R6C2':{bottom:'wall',left:'wall'},
        'R1C9':{top:'wall_party',right:'wall'},'R2C9':{right:'wall'},'R3C9':{right:'wall'},'R4C9':{right:'wall'},'R5C9':{right:'wall'},'R6C9':{bottom:'wall',right:'wall'},
      },
      openings: {
        'R5C2':{left:{type:'door',flipped:false}},'R2C2':{left:{type:'bay_window',flipped:false}},'R4C9':{right:{type:'door',flipped:false}},
      },
      fixtures: { 'R3C3':'fireplace', 'R4C6':'stairs', 'R2C8':'sink', 'R1C9':'stove', 'R5C10':'armchair' },
      labels: { 'R3C4':'Living Rm', 'R4C6':'Hall/Stairs', 'R2C8':'Pantry', 'R4C10':'Sunroom' },
    },
  },
  {
    id: 'FP05',
    name: '1930s Art Deco Mansion Block Flat',
    start: 'R3C1',
    blue: ['R1C3','R1C4','R1C5','R1C6','R1C7','R1C8','R6C4','R6C5','R6C6'],
    teal: ['R1C9','R1C10','R2C6','R5C9'],
    orange: ['R3C11','R4C11','R4C12','R5C11'],
    purple: ['R1C1','R1C2','R3C1','R4C1'],
    layout: {
      terrain: {
        'R1C1':'street','R2C1':'street','R3C1':'street','R4C1':'street','R5C1':'street','R6C1':'street',
        'R3C4':'floor_hall','R3C5':'floor_hall','R3C6':'floor_hall','R1C9':'floor_kitchen','R1C10':'floor_kitchen',
        'R3C11':'roof','R4C11':'roof','R5C11':'roof',
      },
      walls: {
        'R1C3':{top:'wall_party',left:'wall'},'R2C3':{left:'wall'},'R3C3':{left:'wall'},'R4C3':{left:'wall'},'R5C3':{left:'wall'},'R6C3':{bottom:'wall_party',left:'wall'},
        'R1C10':{top:'wall_party',right:'wall'},'R2C10':{right:'wall'},'R3C10':{right:'wall'},'R4C10':{right:'wall'},'R5C10':{right:'wall'},'R6C10':{bottom:'wall_party',right:'wall'},
      },
      openings: {
        'R3C3':{left:{type:'door',flipped:false}},'R1C5':{top:{type:'window',flipped:false}},'R6C5':{bottom:{type:'window',flipped:false}},'R4C10':{right:{type:'door',flipped:false}},
      },
      fixtures: { 'R2C4':'sofa', 'R3C5':'table', 'R1C9':'sink', 'R4C11':'armchair' },
      labels: { 'R2C4':'Reception', 'R3C6':'Gallery', 'R1C9':'Wet Riser', 'R4C11':'Sun Balcony' },
    },
  },
  {
    id: 'FP06',
    name: '1950s Post-War Prefab Bungalow',
    start: 'R4C1',
    blue: ['R1C2','R2C2','R3C2','R4C1','R4C2','R5C2','R6C2','R2C10','R2C11'],
    teal: ['R3C5','R3C6','R5C11','R6C11'],
    orange: ['R2C4','R2C5','R2C6','R2C7','R2C8','R3C4','R3C7','R3C8','R4C4','R4C5','R4C6','R4C7','R4C8'],
    purple: ['R1C6','R2C9','R4C9'],
    layout: {
      terrain: {
        'R1C1':'hedge','R2C1':'hedge','R3C1':'street','R4C1':'street','R5C1':'hedge','R6C1':'hedge',
        'R3C5':'floor_kitchen','R3C6':'floor_kitchen','R5C11':'garden','R6C11':'garden','R1C12':'garden','R6C12':'garden',
      },
      walls: {
        'R1C2':{top:'wall',left:'wall'},'R2C2':{left:'wall'},'R3C2':{left:'wall'},'R4C2':{left:'wall'},'R5C2':{left:'wall'},'R6C2':{bottom:'wall',left:'wall'},
        'R1C10':{top:'wall',right:'wall'},'R2C10':{right:'wall'},'R3C10':{right:'wall'},'R4C10':{right:'wall'},'R5C10':{right:'wall'},'R6C10':{bottom:'wall',right:'wall'},
      },
      openings: {
        'R4C2':{left:{type:'door',flipped:false}},'R2C2':{left:{type:'window',flipped:false}},'R5C10':{right:{type:'door',flipped:false}},
      },
      fixtures: { 'R2C6':'sofa', 'R3C6':'sink', 'R2C9':'stove' },
      labels: { 'R2C6':'Living Rm', 'R3C6':'Utility', 'R5C8':'Bedroom' },
    },
  },
  {
    id: 'FP07',
    name: '1960s High-Rise Estate Flat',
    start: 'R1C2',
    blue: ['R1C2','R1C3','R6C3','R6C4'],
    teal: ['R1C4','R1C5','R5C1','R6C5'],
    orange: ['R1C11','R2C10','R2C11','R3C10','R4C10','R5C10'],
    purple: ['R1C1','R1C6','R3C12','R5C5'],
    layout: {
      terrain: {
        'R1C1':'street','R1C2':'floor_hall','R1C3':'floor_hall','R1C4':'floor_kitchen','R1C5':'floor_kitchen',
        'R2C11':'roof','R3C11':'roof','R4C11':'roof',
      },
      walls: {
        'R1C2':{top:'wall_party',left:'wall'},'R2C2':{left:'wall'},'R3C2':{left:'wall'},'R4C2':{left:'wall'},'R5C2':{left:'wall'},'R6C2':{bottom:'wall_party',left:'wall'},
        'R1C10':{top:'wall_party',right:'wall'},'R2C10':{right:'wall'},'R3C10':{right:'wall'},'R4C10':{right:'wall'},'R5C10':{right:'wall'},'R6C10':{bottom:'wall_party',right:'wall'},
      },
      openings: {
        'R1C2':{left:{type:'door',flipped:false}},'R3C10':{right:{type:'window',flipped:false}},'R4C10':{right:{type:'window',flipped:false}},
      },
      fixtures: { 'R1C4':'sink', 'R1C6':'boiler', 'R3C6':'sofa', 'R5C5':'table' },
      labels: { 'R3C6':'Lounge', 'R5C5':'Bedroom', 'R1C4':'Kitchen', 'R3C11':'Curtain Wall' },
    },
  },
  {
    id: 'FP08',
    name: '1970s Brutalist Civic Library',
    start: 'R3C1',
    blue: ['R2C4','R2C5','R2C6','R2C7','R2C8','R3C4','R3C5','R3C6','R3C7','R3C8','R4C4','R4C5','R4C6','R4C7','R4C8'],
    teal: ['R5C2','R5C3','R5C4','R6C2','R6C3','R6C4'],
    orange: ['R2C9','R2C10','R2C11','R3C9','R3C10','R3C11','R4C9','R4C10','R4C11'],
    purple: ['R1C9','R3C1','R4C1','R6C10'],
    layout: {
      terrain: {
        'R1C1':'street','R2C1':'street','R3C1':'street','R4C1':'street','R5C1':'street','R6C1':'street',
        'R3C6':'floor_hall','R3C7':'floor_hall','R5C2':'floor_kitchen','R5C3':'floor_kitchen',
      },
      walls: {
        'R1C2':{top:'wall_party',left:'wall'},'R2C2':{left:'wall'},'R3C2':{left:'wall'},'R4C2':{left:'wall'},'R5C2':{left:'wall'},'R6C2':{bottom:'wall_party',left:'wall'},
        'R1C11':{top:'wall_party',right:'wall'},'R2C11':{right:'wall'},'R3C11':{right:'wall'},'R4C11':{right:'wall'},'R5C11':{right:'wall'},'R6C11':{bottom:'wall_party',right:'wall'},
      },
      openings: {
        'R3C2':{left:{type:'door',flipped:false}},'R4C2':{left:{type:'door',flipped:true}},'R3C11':{right:{type:'window',flipped:false}},
      },
      fixtures: { 'R3C6':'table', 'R3C8':'table', 'R5C3':'stairs' },
      labels: { 'R3C6':'Reading Rm', 'R5C3':'Archive', 'R3C10':'Atrium' },
    },
  },
  {
    id: 'FP09',
    name: '1990s Suburban Cul-de-Sac Detached',
    start: 'R4C1',
    blue: ['R1C5','R1C6','R4C1','R6C5','R6C6','R6C7'],
    teal: ['R1C7','R1C8','R5C1','R5C2','R5C3','R6C1','R6C2','R6C3'],
    orange: ['R3C11','R3C12','R4C11','R4C12','R5C11','R5C12'],
    purple: ['R1C2','R1C3','R1C4','R2C2','R2C3','R2C4'],
    layout: {
      terrain: {
        'R1C1':'street','R2C1':'street','R3C1':'street','R4C1':'street','R5C1':'hedge','R6C1':'hedge',
        'R1C2':'street','R1C3':'street','R1C4':'street','R2C2':'street','R2C3':'street','R2C4':'street',
        'R3C11':'roof','R4C11':'roof','R5C11':'roof','R1C12':'garden','R2C12':'garden','R6C12':'garden',
      },
      walls: {
        'R1C2':{top:'wall',left:'wall'},'R2C2':{left:'wall'},'R3C2':{left:'wall'},'R4C2':{left:'wall'},'R5C2':{left:'wall'},'R6C2':{bottom:'wall',left:'wall'},
        'R1C10':{top:'wall',right:'wall'},'R2C10':{right:'wall'},'R3C10':{right:'wall'},'R4C10':{right:'wall'},'R5C10':{right:'wall'},'R6C10':{bottom:'wall',right:'wall'},
      },
      openings: {
        'R4C2':{left:{type:'door',flipped:false}},'R4C10':{right:{type:'door',flipped:false}},
      },
      fixtures: { 'R2C3':'boiler', 'R4C6':'stairs', 'R3C7':'table', 'R4C11':'armchair' },
      labels: { 'R2C3':'Garage', 'R3C7':'Dining', 'R4C11':'Conservatory' },
    },
  },
  {
    id: 'FP10',
    name: '2020s Modern High-Street Shop & Flat Above',
    start: 'R4C1',
    blue: ['R1C3','R4C1','R6C4','R6C5'],
    teal: ['R1C6','R1C7','R3C11','R4C11','R5C11'],
    orange: ['R2C2','R3C2','R4C2','R5C2'],
    purple: ['R1C5','R1C9','R2C9','R3C9'],
    layout: {
      terrain: {
        'R1C1':'street','R2C1':'street','R3C1':'street','R4C1':'street','R5C1':'street','R6C1':'street',
        'R2C2':'floor_hall','R3C2':'floor_hall','R4C2':'floor_hall','R5C2':'floor_hall',
        'R1C6':'floor_kitchen','R1C7':'floor_kitchen',
      },
      walls: {
        'R1C2':{top:'wall_party',left:'wall'},'R2C2':{left:'wall'},'R3C2':{left:'wall'},'R4C2':{left:'wall'},'R5C2':{left:'wall'},'R6C2':{bottom:'wall_party',left:'wall'},
        'R1C10':{top:'wall_party',right:'wall'},'R2C10':{right:'wall'},'R3C10':{right:'wall'},'R4C10':{right:'wall'},'R5C10':{right:'wall'},'R6C10':{bottom:'wall_party',right:'wall'},
      },
      openings: {
        'R4C2':{left:{type:'door',flipped:false}},'R2C2':{left:{type:'window',flipped:false}},'R3C2':{left:{type:'window',flipped:false}},
      },
      fixtures: { 'R3C5':'table', 'R1C6':'sink', 'R1C9':'stove', 'R5C8':'sofa' },
      labels: { 'R3C5':'Shopfloor', 'R5C8':'Upper Flat', 'R1C6':'Kitchenette' },
    },
  },
];
