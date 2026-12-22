/**
 * Modular data definitions for Level 0 — The Nobody (College Campus).
 * World size: 2240 x 1600 pixels (top-down RPG campus).
 *
 * All 11 required campus locations are defined here so both CampusScene,
 * BuildingInteriorScene, and the MapPanel share a single source of truth.
 */
export const CAMPUS_WORLD = {
  width: 2240,
  height: 1600,
  spawn: { x: 1120, y: 1410 },
  introTargetId: 'webdev_club'
};

export const CAMPUS_BUILDINGS = [
  {
    id: 'main_gate',
    name: 'Main Gate',
    shortName: 'GATE',
    kind: 'landmark',
    x: 1120,
    y: 1495,
    w: 280,
    h: 54,
    roofColor: 0x475569,
    wallColor: 0x64748b,
    accentColor: 0xf5a623,
    enterable: false,
    description: 'The grand entrance where every hopeful nobody begins their LARP.'
  },
  {
    id: 'main_building',
    name: 'Main Building',
    shortName: 'MAIN HALL',
    kind: 'building',
    x: 1120,
    y: 540,
    w: 400,
    h: 170,
    roofColor: 0x3b4259,
    wallColor: 0xcbd5e1,
    accentColor: 0xf5a623,
    enterable: true,
    interiorTheme: 'hall',
    interiorNpc: {
      name: 'Dean Rao',
      role: 'Professor',
      color: 0xf59e0b,
      lines: [
        'Welcome to campus. Confidence gets you in the room; actual skill keeps you there.',
        'Explore the clubs to the west and east. I recommend stopping by the Web Development Club first.'
      ]
    },
    description: 'Lecture halls, administration desks, and notice boards bursting with posters.'
  },
  {
    id: 'central_auditorium',
    name: 'Central Auditorium',
    shortName: 'AUDITORIUM',
    kind: 'building',
    x: 1120,
    y: 230,
    w: 360,
    h: 150,
    roofColor: 0x5b2147,
    wallColor: 0xd6c7b2,
    accentColor: 0xfbbf24,
    enterable: true,
    interiorTheme: 'auditorium',
    interiorNpc: {
      name: 'Stage Manager',
      role: 'Event Coordinator',
      color: 0xec4899,
      lines: [
        'College Legend competitions happen right on this stage.',
        'Right now your Aura, Skill, and Reputation are zero. Come back when you can back up the hype!'
      ]
    },
    description: 'Where college competitions, hackathons, and legendary presentations take place.'
  },
  {
    id: 'library',
    name: 'Library',
    shortName: 'LIBRARY',
    kind: 'building',
    x: 560,
    y: 540,
    w: 250,
    h: 150,
    roofColor: 0x2c4a3e,
    wallColor: 0xd8c3a5,
    accentColor: 0x4ade80,
    enterable: true,
    interiorTheme: 'library',
    interiorNpc: {
      name: 'Librarian Meera',
      role: 'Helpful Senior',
      color: 0x34d399,
      lines: [
        'Quiet corner, endless docs, and zero judgement for reading the basics.',
        'The people who actually build things spend more time here than they admit.'
      ]
    },
    description: 'Tall bookshelves, dusty documentation manuals, and suspiciously strong AC.'
  },
  {
    id: 'canteen',
    name: 'Canteen',
    shortName: 'CANTEEN',
    kind: 'building',
    x: 1680,
    y: 540,
    w: 260,
    h: 150,
    roofColor: 0x7c3aed,
    wallColor: 0xf1d5b3,
    accentColor: 0xfb923c,
    enterable: true,
    interiorTheme: 'canteen',
    interiorNpc: {
      name: 'Raju Bhaiya',
      role: 'Canteen Legend',
      color: 0xfb923c,
      lines: [
        'Chai? Samosa? Or just eavesdropping on seniors bragging about startups?',
        'Tip: reputation spreads fastest over canteen tables.'
      ]
    },
    description: 'The true headquarters of campus rumors, chai, and last-minute team formation.'
  },
  {
    id: 'computer_lab',
    name: 'Computer Lab',
    shortName: 'CS LAB',
    kind: 'building',
    x: 560,
    y: 890,
    w: 250,
    h: 150,
    roofColor: 0x1e3a5f,
    wallColor: 0xb8c7d9,
    accentColor: 0x38bdf8,
    enterable: true,
    interiorTheme: 'lab',
    interiorNpc: {
      name: 'Lab Assistant Dev',
      role: 'Helpful Senior',
      color: 0x38bdf8,
      lines: [
        'Rows of humming PCs, glowing terminals, and one keyboard missing the Escape key.',
        'If you want to learn by doing, this is where theory becomes code.'
      ]
    },
    description: 'Dual-booted monitors, tangle of ethernet cables, and cold blue light.'
  },
  {
    id: 'webdev_club',
    name: 'Web Development Club',
    shortName: 'WEB DEV CLUB',
    kind: 'club',
    domainId: 'webDevelopment',
    x: 780,
    y: 1180,
    w: 260,
    h: 145,
    roofColor: 0x0f4c75,
    wallColor: 0xcde7f7,
    accentColor: 0x38bdf8,
    enterable: true,
    isStarterClub: true,
    interiorTheme: 'webdev',
    interiorNpc: {
      name: 'Aarav (Club Lead)',
      role: 'Club President',
      color: 0x38bdf8,
      lines: [
        'Welcome to the Web Development Club! First rule: ship something real.',
        'HTML, CSS, JavaScript, DOM, Responsive Design, Git — every skill starts at 0 until you prove it.',
        'Level 1 missions will unlock right here when Developer B integrates the club challenges!'
      ]
    },
    description: 'Suggested first stop! Learn HTML, CSS, JavaScript, DOM, Responsive Design & Git.'
  },
  {
    id: 'robotics_club',
    name: 'Robotics Club',
    shortName: 'ROBOTICS CLUB',
    kind: 'club',
    domainId: 'robotics',
    x: 1460,
    y: 1180,
    w: 260,
    h: 145,
    roofColor: 0x7c2d12,
    wallColor: 0xe6d5c3,
    accentColor: 0xfb923c,
    enterable: true,
    interiorTheme: 'robotics',
    interiorNpc: {
      name: 'Nisha (Lead)',
      role: 'Club President',
      color: 0xfb923c,
      lines: [
        'Watch your step — someone left a breadboard and three Arduinos on the floor.',
        'Robotics is a domain, not a single skill. You will master electronics, circuits, sensors, and Arduino.'
      ]
    },
    description: 'Soldering fumes, spinning servos, sensors, and Arduino prototypes.'
  },
  {
    id: 'cybersecurity_club',
    name: 'Cybersecurity Club',
    shortName: 'CYBERSEC CLUB',
    kind: 'club',
    domainId: 'cybersecurity',
    x: 1680,
    y: 890,
    w: 260,
    h: 150,
    roofColor: 0x312e81,
    wallColor: 0xc4b5fd,
    accentColor: 0xa78bfa,
    enterable: true,
    interiorTheme: 'cybersec',
    interiorNpc: {
      name: 'Kabir (CTF Capt.)',
      role: 'Club President',
      color: 0xa78bfa,
      lines: [
        'First lesson: "password123" is not a security strategy.',
        'We train networking, Linux, password security, and encryption inside safe labs.'
      ]
    },
    description: 'Dark-mode terminals, network diagrams, and Capture The Flag puzzles.'
  },
  {
    id: 'gym',
    name: 'Gym',
    shortName: 'GYM',
    kind: 'club',
    domainId: 'fitness',
    x: 270,
    y: 1180,
    w: 220,
    h: 150,
    roofColor: 0x14532d,
    wallColor: 0xcad6c5,
    accentColor: 0x4ade80,
    enterable: true,
    interiorTheme: 'gym',
    interiorNpc: {
      name: 'Coach Vikram',
      role: 'Fitness Trainer',
      color: 0x4ade80,
      lines: [
        'Aura is cool, but stamina carries you through 36-hour hackathons.',
        'Consistency beats intensity. Train strength, stamina, mobility, and consistency.'
      ]
    },
    description: 'Iron plates, jump ropes, and the quiet discipline of showing up every day.'
  },
  {
    id: 'sports_ground',
    name: 'Sports Ground',
    shortName: 'SPORTS GROUND',
    kind: 'landmark',
    domainId: 'sports',
    x: 1970,
    y: 1190,
    w: 320,
    h: 220,
    roofColor: 0x365314,
    wallColor: 0x4d7c0f,
    accentColor: 0xfacc15,
    enterable: false,
    description: 'Running track and turf pitch for reflexes, speed, and coordination training.'
  }
];

export const CAMPUS_SIGNBOARDS = [
  {
    id: 'sign_welcome',
    x: 1120,
    y: 1320,
    title: 'Campus Directory',
    text: 'NORTH: Main Building & Auditorium · WEST: Library, CS Lab, Gym & Web Dev Club · EAST: Canteen, Cybersec, Robotics & Sports Ground.'
  },
  {
    id: 'sign_starter',
    x: 925,
    y: 1295,
    title: 'Web Dev Club →',
    text: 'Beginner-friendly! Join the Web Development Club to start turning zero skills into real projects.'
  },
  {
    id: 'sign_sports',
    x: 1805,
    y: 1290,
    title: 'Sports Ground',
    text: 'Open track for morning runs, reflex drills, and college sports tryouts.'
  },
  {
    id: 'sign_auditorium',
    x: 960,
    y: 350,
    title: 'Central Auditorium',
    text: 'Home of the College Legend Competition. Build Aura, Skills, and Projects to qualify.'
  }
];

export const CAMPUS_NPCS = [
  {
    id: 'npc_senior_maya',
    name: 'Maya',
    role: 'Helpful Senior',
    x: 1020,
    y: 1325,
    shirtColor: 0x38bdf8,
    patrol: null,
    lines: [
      'First day? Same vibe — I arrived knowing literally nothing.',
      'Head left to the Web Development Club. Just press E at the doorway to step inside!'
    ]
  },
  {
    id: 'npc_arrogant_rohan',
    name: 'Rohan',
    role: 'Arrogant Senior',
    x: 1250,
    y: 1260,
    shirtColor: 0xef4444,
    patrol: null,
    lines: [
      'Oh, another fresher calling themselves a "full-stack founder"?',
      'Prove it when you actually ship something. Until then, keep farming theory.'
    ]
  },
  {
    id: 'npc_walker_1',
    name: 'Ananya',
    role: 'Friendly Classmate',
    x: 980,
    y: 920,
    shirtColor: 0xa78bfa,
    patrol: { axis: 'x', min: 830, max: 1360, speed: 55 },
    lines: [
      'Have you seen the Robotics Club yet? Their little rover bumped into three chairs already.',
      'Still cooler than my blank resume though.'
    ]
  },
  {
    id: 'npc_walker_2',
    name: 'Siddharth',
    role: 'Rival Student',
    x: 1340,
    y: 730,
    shirtColor: 0xfacc15,
    patrol: { axis: 'x', min: 880, max: 1460, speed: 68 },
    lines: [
      'I am grinding HTML and Linux before mid-sems.',
      'See you at the Central Auditorium competition — if you make it past zero.'
    ]
  },
  {
    id: 'npc_walker_3',
    name: 'Kiran',
    role: 'Friendly Classmate',
    x: 1120,
    y: 800,
    shirtColor: 0x4ade80,
    patrol: { axis: 'y', min: 690, max: 1090, speed: 48 },
    lines: [
      'The Canteen has great chai and terrible Wi-Fi.',
      'Use the Map button in the top HUD if you want a bird-eye view of campus!'
    ]
  },
  {
    id: 'npc_prof_sharma',
    name: 'Prof. Sharma',
    role: 'Professor',
    x: 1120,
    y: 660,
    shirtColor: 0xf59e0b,
    patrol: null,
    lines: [
      'Every expert you admire once stared at a blank editor.',
      'Press E near any building door to explore inside.'
    ]
  }
];

export const CAMPUS_TREES = [
  { x: 180, y: 260 }, { x: 340, y: 240 }, { x: 520, y: 240 }, { x: 740, y: 240 },
  { x: 1500, y: 240 }, { x: 1700, y: 250 }, { x: 1920, y: 260 }, { x: 2060, y: 390 },
  { x: 160, y: 520 }, { x: 260, y: 690 }, { x: 180, y: 860 }, { x: 310, y: 950 },
  { x: 160, y: 1410 }, { x: 400, y: 1430 }, { x: 640, y: 1430 }, { x: 870, y: 1420 },
  { x: 1360, y: 1420 }, { x: 1590, y: 1430 }, { x: 1840, y: 1430 }, { x: 2080, y: 1430 },
  { x: 2080, y: 640 }, { x: 2050, y: 870 }, { x: 960, y: 760 }, { x: 1280, y: 760 },
  { x: 960, y: 1050 }, { x: 1280, y: 1050 }, { x: 420, y: 720 }, { x: 1860, y: 720 }
];

export const CAMPUS_BENCHES = [
  { x: 980, y: 840 },
  { x: 1260, y: 840 },
  { x: 980, y: 990 },
  { x: 1260, y: 990 },
  { x: 1010, y: 1370 },
  { x: 1230, y: 1370 }
];

export const CAMPUS_LAMPS = [
  { x: 1010, y: 1120 }, { x: 1230, y: 1120 },
  { x: 1010, y: 690 }, { x: 1230, y: 690 },
  { x: 750, y: 720 }, { x: 1490, y: 720 },
  { x: 750, y: 1040 }, { x: 1490, y: 1040 }
];

export const LEVEL0_MISSION_DEFS = [
  {
    id: 'level0_explore_webdev',
    domainId: 'webDevelopment',
    title: 'Visit the Web Development Club',
    description: 'Walk west from the main plaza and press E at the Web Development Club doorway.',
    rewards: {
      aura: 0,
      reputation: 0,
      skills: []
    }
  }
];
