/**
 * Level 1 College Campus Layout (2240 × 1536, 70×48 tiles at 32px).
 * Contains all 10 required locations connected around a central plaza.
 */

export const CAMPUS_SIZE = {
  width: 2240,
  height: 1536,
  tileSize: 32
};

export const CAMPUS_SPAWN = {
  x: 1120,
  y: 860
};

export const CAMPUS_BUILDINGS = [
  {
    id: 'main_building',
    label: 'Main Building',
    subtitle: 'Administration & Faculty',
    texture: 'bldg-main',
    x: 1120,
    y: 230,
    w: 224,
    h: 128,
    accent: '#f59e0b',
    doorX: 1120,
    doorY: 318
  },
  {
    id: 'auditorium',
    label: 'Central Auditorium',
    subtitle: 'College Legend Finale',
    texture: 'bldg-auditorium',
    x: 1120,
    y: 520,
    w: 248,
    h: 138,
    accent: '#f5a623',
    doorX: 1120,
    doorY: 612,
    isFinale: true
  },
  {
    id: 'library',
    label: 'Library',
    subtitle: 'Quiet Study & References',
    texture: 'bldg-library',
    x: 420,
    y: 260,
    w: 176,
    h: 116,
    accent: '#fbbf24',
    doorX: 420,
    doorY: 344
  },
  {
    id: 'computer_lab',
    label: 'Computer Lab',
    subtitle: 'Practice & Project Showcase',
    texture: 'bldg-lab',
    x: 760,
    y: 260,
    w: 176,
    h: 116,
    accent: '#2dd4bf',
    doorX: 760,
    doorY: 344
  },
  {
    id: 'canteen',
    label: 'Canteen',
    subtitle: 'Rumors, Tea & Reputation',
    texture: 'bldg-canteen',
    x: 1480,
    y: 260,
    w: 168,
    h: 112,
    accent: '#f97316',
    doorX: 1480,
    doorY: 342
  },
  {
    id: 'webdev_club',
    label: 'Web Development Club',
    subtitle: 'HTML · CSS · JS · DOM · Git',
    texture: 'bldg-webdev',
    x: 340,
    y: 650,
    w: 176,
    h: 116,
    accent: '#38bdf8',
    domainId: 'webDevelopment',
    doorX: 340,
    doorY: 734
  },
  {
    id: 'robotics_club',
    label: 'Robotics Club',
    subtitle: 'Electronics · Circuits · Arduino',
    texture: 'bldg-robotics',
    x: 340,
    y: 1050,
    w: 176,
    h: 116,
    accent: '#fb923c',
    domainId: 'robotics',
    doorX: 340,
    doorY: 1134
  },
  {
    id: 'cyber_club',
    label: 'Cybersecurity Club',
    subtitle: 'Networks · Linux · Crypto',
    texture: 'bldg-cyber',
    x: 1900,
    y: 650,
    w: 176,
    h: 116,
    accent: '#a78bfa',
    domainId: 'cybersecurity',
    doorX: 1900,
    doorY: 734
  },
  {
    id: 'gym',
    label: 'Gym',
    subtitle: 'Strength · Stamina · Mobility',
    texture: 'bldg-gym',
    x: 1900,
    y: 1050,
    w: 176,
    h: 116,
    accent: '#4ade80',
    domainId: 'fitness',
    doorX: 1900,
    doorY: 1134
  }
];

export const SPORTS_GROUND_RECT = {
  id: 'sports_ground',
  label: 'Sports Ground',
  x: 780,
  y: 1100,
  w: 680,
  h: 300,
  accent: '#facc15',
  domainId: 'sports'
};

export const CAMPUS_PATHS = [
  // Central north-south avenue
  { x: 1056, y: 290, w: 128, h: 830 },
  // Upper east-west walkway connecting Library, Computer Lab, Main Building, Canteen
  { x: 380, y: 340, w: 1140, h: 80 },
  // Central plaza east-west avenue connecting Web Dev <-> Fountain <-> Cyber
  { x: 310, y: 740, w: 1620, h: 84 },
  // Lower avenue connecting Robotics <-> Sports Ground <-> Gym
  { x: 310, y: 1120, w: 1620, h: 72 },
  // Side north-south links
  { x: 300, y: 740, w: 80, h: 420 },
  { x: 1860, y: 740, w: 80, h: 420 },
  // Plaza connectors
  { x: 1020, y: 700, w: 200, h: 200, isPlaza: true }
];

export const CAMPUS_FOUNTAIN = { x: 1120, y: 780 };

export const CAMPUS_TREES = [
  { x: 150, y: 180 }, { x: 250, y: 140 }, { x: 600, y: 160 }, { x: 940, y: 160 },
  { x: 1300, y: 160 }, { x: 1700, y: 160 }, { x: 1960, y: 180 }, { x: 2080, y: 320 },
  { x: 150, y: 460 }, { x: 560, y: 510 }, { x: 840, y: 540 }, { x: 1400, y: 540 },
  { x: 1660, y: 510 }, { x: 2080, y: 520 }, { x: 140, y: 860 }, { x: 620, y: 920 },
  { x: 1620, y: 920 }, { x: 2090, y: 860 }, { x: 160, y: 1290 }, { x: 480, y: 1340 },
  { x: 1700, y: 1340 }, { x: 2040, y: 1320 }, { x: 960, y: 1460 }, { x: 1280, y: 1460 }
];

export const CAMPUS_LAMPS = [
  { x: 1030, y: 690 }, { x: 1210, y: 690 }, { x: 1030, y: 880 }, { x: 1210, y: 880 },
  { x: 520, y: 730 }, { x: 760, y: 730 }, { x: 1480, y: 730 }, { x: 1720, y: 730 },
  { x: 620, y: 1110 }, { x: 1620, y: 1110 }, { x: 920, y: 340 }, { x: 1320, y: 340 }
];

export const CAMPUS_BENCHES = [
  { x: 960, y: 790 }, { x: 1280, y: 790 },
  { x: 1440, y: 390 }, { x: 1560, y: 390 },
  { x: 690, y: 1260 }, { x: 1550, y: 1260 }
];

export const CAMPUS_NOTICEBOARDS = [
  { x: 1000, y: 650, id: 'board_plaza' },
  { x: 1240, y: 650, id: 'board_finale' }
];

export const AMBIENT_STUDENT_PATHS = [
  { sprite: 'student-0', points: [{ x: 480, y: 775 }, { x: 960, y: 775 }], speed: 46 },
  { sprite: 'student-1', points: [{ x: 1280, y: 775 }, { x: 1780, y: 775 }], speed: 42 },
  { sprite: 'student-2', points: [{ x: 1100, y: 380 }, { x: 1100, y: 680 }], speed: 38 },
  { sprite: 'student-3', points: [{ x: 560, y: 380 }, { x: 1420, y: 380 }], speed: 50 },
  { sprite: 'student-0', points: [{ x: 480, y: 1155 }, { x: 760, y: 1155 }], speed: 40 },
  { sprite: 'student-2', points: [{ x: 1480, y: 1155 }, { x: 1780, y: 1155 }], speed: 44 }
];
