/**
 * Procedural pixel-art texture generator for Level 1.
 * Creates crisp offscreen Canvas2D pixel textures inside Phaser's TextureManager
 * so Level 1 has rich retro-RPG visuals with zero external dependencies.
 * Every texture key is replaceable later via AssetManager spritesheets.
 */

function makeCanvas(width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  return { canvas, ctx };
}

function px(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.floor(x), Math.floor(y), Math.floor(w), Math.floor(h));
}

function ensureTexture(scene, key, width, height, drawFn) {
  if (scene.textures.exists(key)) return key;
  const { canvas, ctx } = makeCanvas(width, height);
  drawFn(ctx, width, height);
  scene.textures.addCanvas(key, canvas);
  return key;
}

function drawBuildingBase(ctx, w, h, opts) {
  const {
    roofMain,
    roofLight,
    roofDark,
    wallMain,
    wallShade,
    wallTrim,
    windowColor = '#7dd3fc',
    windowGlow = '#bae6fd',
    doorColor = '#78350f',
    doorAccent = '#d97706',
    roofHeight = 28,
    accentColor = '#f59e0b',
    badge = '',
    windows = 4
  } = opts;

  // Ground shadow
  px(ctx, 4, h - 8, w - 4, 8, 'rgba(15, 23, 42, 0.35)');

  // Wall body
  const wallY = roofHeight;
  const wallH = h - roofHeight - 6;
  px(ctx, 6, wallY, w - 12, wallH, wallMain);
  // Side shading
  px(ctx, 6, wallY, 8, wallH, wallShade);
  px(ctx, w - 14, wallY, 8, wallH, wallShade);
  // Horizontal wall bricks/siding detail
  for (let y = wallY + 8; y < wallY + wallH - 4; y += 8) {
    px(ctx, 8, y, w - 16, 1, 'rgba(15, 23, 42, 0.14)');
  }
  // Base plinth
  px(ctx, 4, wallY + wallH - 10, w - 8, 10, wallTrim);
  px(ctx, 4, wallY + wallH - 11, w - 8, 2, 'rgba(255,255,255,0.2)');

  // Slanted pixel roof with stepped overhang
  px(ctx, 2, roofHeight - 4, w - 4, 6, roofDark);
  for (let row = 0; row < roofHeight - 4; row += 2) {
    const inset = Math.floor(((roofHeight - 4 - row) / (roofHeight - 4)) * 18);
    const shade = row < 6 ? roofLight : row < roofHeight - 10 ? roofMain : roofDark;
    px(ctx, 2 + inset, row, w - 4 - inset * 2, 2, shade);
  }
  // Roof shingle highlight lines
  for (let x = 22; x < w - 22; x += 14) {
    px(ctx, x, 6, 2, roofHeight - 12, 'rgba(0,0,0,0.12)');
  }
  // Ridge beam
  px(ctx, 20, 0, w - 40, 4, roofLight);

  // Accent stripe / awning bar
  px(ctx, 8, wallY + 2, w - 16, 4, accentColor);

  // Windows (skip center where door sits)
  const doorW = 24;
  const doorH = 28;
  const doorX = Math.floor((w - doorW) / 2);
  const doorY = wallY + wallH - doorH;

  const span = w - 36;
  const step = windows > 1 ? span / (windows - 1) : 0;
  for (let i = 0; i < windows; i += 1) {
    const wx = windows === 1 ? Math.floor(w / 2 - 9) : Math.floor(18 + i * step - 9);
    // Upper row
    const wyTop = wallY + 12;
    px(ctx, wx - 2, wyTop - 2, 22, 22, wallTrim);
    px(ctx, wx, wyTop, 18, 18, windowColor);
    px(ctx, wx + 2, wyTop + 2, 6, 6, windowGlow);
    px(ctx, wx + 8, wyTop, 2, 18, 'rgba(15,23,42,0.35)');
    px(ctx, wx, wyTop + 8, 18, 2, 'rgba(15,23,42,0.35)');

    // Lower row windows flanking door
    const wyBot = wallY + wallH - 36;
    if (wyBot > wyTop + 22 && (wx + 20 < doorX - 4 || wx > doorX + doorW + 4)) {
      px(ctx, wx - 2, wyBot - 2, 22, 20, wallTrim);
      px(ctx, wx, wyBot, 18, 16, windowColor);
      px(ctx, wx + 2, wyBot + 2, 5, 5, windowGlow);
      px(ctx, wx + 8, wyBot, 2, 16, 'rgba(15,23,42,0.35)');
    }
  }

  // Door frame & awning
  px(ctx, doorX - 4, doorY - 4, doorW + 8, doorH + 4, wallTrim);
  px(ctx, doorX, doorY, doorW, doorH, doorColor);
  px(ctx, doorX + 3, doorY + 3, doorW - 6, 10, windowColor);
  px(ctx, doorX + doorW - 6, doorY + 17, 3, 3, doorAccent);
  // Steps
  px(ctx, doorX - 6, h - 8, doorW + 12, 4, '#cbd5e1');
  px(ctx, doorX - 10, h - 4, doorW + 20, 4, '#94a3b8');

  // Sign plaque above door
  if (badge) {
    ctx.font = 'bold 10px monospace';
    const textW = Math.max(44, Math.ceil(ctx.measureText(badge).width) + 12);
    const sx = Math.floor((w - textW) / 2);
    const sy = Math.max(4, roofHeight - 10);
    px(ctx, sx, sy, textW, 14, '#0f172a');
    px(ctx, sx + 1, sy + 1, textW - 2, 12, accentColor);
    px(ctx, sx + 2, sy + 2, textW - 4, 10, '#0f172a');
    ctx.fillStyle = '#fef3c7';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(badge, w / 2, sy + 7);
  }
}

export function ensureLevel1Textures(scene) {
  // ── Ground tiles (32×32) ───────────────────────────────────────
  ensureTexture(scene, 'l1-grass-a', 32, 32, (ctx) => {
    px(ctx, 0, 0, 32, 32, '#82a15b');
    px(ctx, 4, 6, 2, 4, '#94b56a');
    px(ctx, 6, 8, 2, 2, '#94b56a');
    px(ctx, 20, 18, 2, 4, '#6a8748');
    px(ctx, 14, 26, 2, 3, '#94b56a');
    px(ctx, 26, 4, 2, 2, '#a3c278');
  });

  ensureTexture(scene, 'l1-grass-b', 32, 32, (ctx) => {
    px(ctx, 0, 0, 32, 32, '#7d9e58');
    px(ctx, 8, 10, 2, 2, '#f5f0dc');
    px(ctx, 9, 11, 2, 2, '#eab308');
    px(ctx, 24, 22, 2, 2, '#c084fc');
    px(ctx, 25, 23, 1, 1, '#fef08a');
    px(ctx, 2, 24, 3, 2, '#648344');
    px(ctx, 18, 6, 2, 4, '#90b068');
  });

  ensureTexture(scene, 'l1-path', 32, 32, (ctx) => {
    // Warm cream sandstone university walkway (Refs 1 & 5)
    px(ctx, 0, 0, 32, 32, '#cbbda0');
    px(ctx, 0, 0, 15, 15, '#dbd0b7');
    px(ctx, 17, 0, 15, 15, '#d2c5ab');
    px(ctx, 0, 17, 15, 15, '#d2c5ab');
    px(ctx, 17, 17, 15, 15, '#dfd4bc');
    px(ctx, 1, 1, 13, 1, 'rgba(255,252,240,0.45)');
    px(ctx, 18, 18, 13, 1, 'rgba(255,252,240,0.45)');
    px(ctx, 15, 0, 2, 32, '#9c8e73');
    px(ctx, 0, 15, 32, 2, '#9c8e73');
  });

  ensureTexture(scene, 'l1-plaza', 32, 32, (ctx) => {
    // Warm limestone courtyard plaza (Refs 1 & 5)
    px(ctx, 0, 0, 32, 32, '#bfb6a4');
    px(ctx, 1, 1, 14, 14, '#ddd6c7');
    px(ctx, 17, 1, 14, 14, '#d3cbb9');
    px(ctx, 1, 17, 14, 14, '#d3cbb9');
    px(ctx, 17, 17, 14, 14, '#e3dccd');
    px(ctx, 15, 0, 2, 32, '#928876');
    px(ctx, 0, 15, 32, 2, '#928876');
  });

  ensureTexture(scene, 'l1-track', 32, 32, (ctx) => {
    px(ctx, 0, 0, 32, 32, '#a9483a');
    px(ctx, 0, 0, 32, 2, '#f5f0dc');
    px(ctx, 0, 30, 32, 2, 'rgba(255,255,255,0.3)');
    px(ctx, 6, 12, 2, 2, '#8d3a2e');
    px(ctx, 22, 20, 2, 2, '#c75948');
  });

  // ── Props (Autumn University Palette — Refs 1, 2, 5) ───────────
  const drawRoundTree = (key, dark, mid, light, hi, accent) => {
    ensureTexture(scene, key, 48, 64, (ctx) => {
      px(ctx, 8, 52, 32, 10, 'rgba(28, 18, 12, 0.32)');
      // Outlined trunk
      px(ctx, 19, 36, 10, 22, '#2d1c14');
      px(ctx, 20, 36, 8, 21, '#6b4226');
      px(ctx, 22, 36, 2, 21, '#8c5a37');
      // Crisp dark-outlined rounded canopy
      px(ctx, 6, 18, 36, 22, '#261c14');
      px(ctx, 8, 20, 32, 18, dark);
      px(ctx, 4, 24, 40, 12, '#261c14');
      px(ctx, 6, 24, 36, 12, mid);
      px(ctx, 10, 10, 28, 20, mid);
      px(ctx, 12, 6, 24, 14, light);
      px(ctx, 16, 8, 12, 8, hi);
      px(ctx, 12, 22, 3, 3, accent);
      px(ctx, 30, 16, 3, 3, accent);
      px(ctx, 20, 26, 3, 3, hi);
    });
  };

  drawRoundTree('l1-tree', '#3b5c2d', '#547f3b', '#76a44e', '#99c469', '#d4e99a');
  drawRoundTree('l1-tree-autumn', '#7f2d14', '#b44a1c', '#dc6c27', '#f3983e', '#fde68a');
  drawRoundTree('l1-tree-gold', '#855814', '#b9821a', '#e2ad2e', '#f7cf54', '#fef9c3');

  // Conifer pine tree (Ref 1 & 5)
  ensureTexture(scene, 'l1-tree-pine', 44, 68, (ctx) => {
    px(ctx, 10, 56, 24, 8, 'rgba(28, 18, 12, 0.3)');
    px(ctx, 18, 44, 8, 16, '#3d2518');
    px(ctx, 6, 34, 32, 12, '#1d3b2b');
    px(ctx, 8, 32, 28, 12, '#26533b');
    px(ctx, 10, 22, 24, 12, '#2d6346');
    px(ctx, 12, 12, 20, 12, '#3a7a56');
    px(ctx, 16, 4, 12, 10, '#4f996e');
    px(ctx, 18, 6, 6, 4, '#6fb88a');
  });

  // Trimmed dark-green hedge & purple flower bush (Ref 5)
  ensureTexture(scene, 'l1-hedge', 36, 24, (ctx) => {
    px(ctx, 2, 16, 32, 6, 'rgba(28,18,12,0.28)');
    px(ctx, 2, 4, 32, 16, '#1f331c');
    px(ctx, 4, 6, 28, 12, '#365b2d');
    px(ctx, 6, 6, 24, 6, '#4f7c3c');
    px(ctx, 8, 8, 8, 3, '#71a355');
  });

  ensureTexture(scene, 'l1-flowers', 32, 24, (ctx) => {
    px(ctx, 2, 16, 28, 6, 'rgba(28,18,12,0.22)');
    px(ctx, 4, 8, 24, 10, '#365b2d');
    px(ctx, 6, 6, 20, 8, '#4f7c3c');
    px(ctx, 8, 8, 4, 4, '#a855f7');
    px(ctx, 16, 6, 4, 4, '#c084fc');
    px(ctx, 22, 10, 4, 4, '#e879f9');
    px(ctx, 12, 12, 4, 3, '#d8b4fe');
  });

  ensureTexture(scene, 'l1-lamp', 16, 48, (ctx) => {
    px(ctx, 4, 42, 8, 4, 'rgba(15,23,42,0.32)');
    px(ctx, 7, 10, 2, 34, '#334155');
    px(ctx, 5, 40, 6, 4, '#475569');
    px(ctx, 4, 4, 8, 8, '#0f172a');
    px(ctx, 5, 5, 6, 6, '#fde68a');
    px(ctx, 6, 6, 4, 4, '#fef9c3');
  });

  ensureTexture(scene, 'l1-bench', 48, 24, (ctx) => {
    px(ctx, 4, 18, 40, 4, 'rgba(15,23,42,0.28)');
    px(ctx, 6, 12, 4, 8, '#334155');
    px(ctx, 38, 12, 4, 8, '#334155');
    px(ctx, 2, 6, 44, 4, '#92400e');
    px(ctx, 2, 11, 44, 5, '#b45309');
    px(ctx, 2, 6, 44, 1, '#f59e0b');
  });

  ensureTexture(scene, 'l1-fountain', 96, 96, (ctx) => {
    // Base basin
    px(ctx, 8, 12, 80, 76, '#64748b');
    px(ctx, 4, 16, 88, 68, '#94a3b8');
    px(ctx, 12, 20, 72, 60, '#0284c7');
    px(ctx, 16, 24, 64, 52, '#38bdf8');
    // Water ripples
    px(ctx, 22, 32, 18, 2, '#bae6fd');
    px(ctx, 56, 60, 18, 2, '#bae6fd');
    px(ctx, 30, 66, 12, 2, '#e0f2fe');
    // Center pedestal
    px(ctx, 38, 36, 20, 26, '#cbd5e1');
    px(ctx, 42, 24, 12, 18, '#e2e8f0');
    px(ctx, 46, 18, 4, 10, '#e0f2fe');
    px(ctx, 40, 22, 16, 4, '#bae6fd');
  });

  ensureTexture(scene, 'l1-noticeboard', 48, 48, (ctx) => {
    px(ctx, 6, 42, 36, 4, 'rgba(15,23,42,0.3)');
    px(ctx, 8, 28, 4, 16, '#5c3a21');
    px(ctx, 36, 28, 4, 16, '#5c3a21');
    px(ctx, 4, 6, 40, 26, '#78350f');
    px(ctx, 7, 9, 34, 20, '#d97706');
    // Pinned flyers
    px(ctx, 10, 12, 8, 10, '#fef3c7');
    px(ctx, 20, 11, 9, 12, '#dbeafe');
    px(ctx, 31, 14, 7, 10, '#dcfce7');
    px(ctx, 13, 12, 2, 2, '#ef4444');
    px(ctx, 24, 11, 2, 2, '#ef4444');
  });

  // ── 10 Iconic Campus Buildings ─────────────────────────────────
  ensureTexture(scene, 'bldg-main', 224, 128, (ctx) => {
    drawBuildingBase(ctx, 224, 128, {
      roofMain: '#7f1d1d',
      roofLight: '#b91c1c',
      roofDark: '#450a0a',
      wallMain: '#e7e5e4',
      wallShade: '#d6d3d1',
      wallTrim: '#78716c',
      windowColor: '#38bdf8',
      accentColor: '#f59e0b',
      badge: 'MAIN BUILDING',
      windows: 6,
      roofHeight: 32
    });
    // Clock emblem
    px(ctx, 102, 8, 20, 20, '#451a03');
    px(ctx, 104, 10, 16, 16, '#fef3c7');
    px(ctx, 111, 12, 2, 6, '#0f172a');
    px(ctx, 111, 17, 5, 2, '#0f172a');
  });

  ensureTexture(scene, 'bldg-library', 176, 116, (ctx) => {
    drawBuildingBase(ctx, 176, 116, {
      roofMain: '#334155',
      roofLight: '#475569',
      roofDark: '#1e293b',
      wallMain: '#d6b48c',
      wallShade: '#b8926a',
      wallTrim: '#6b4c32',
      windowColor: '#fef08a',
      windowGlow: '#fef9c3',
      accentColor: '#fbbf24',
      badge: 'LIBRARY',
      windows: 4
    });
  });

  ensureTexture(scene, 'bldg-canteen', 168, 112, (ctx) => {
    drawBuildingBase(ctx, 168, 112, {
      roofMain: '#c2410c',
      roofLight: '#ea580c',
      roofDark: '#7c2d12',
      wallMain: '#fef3c7',
      wallShade: '#fde68a',
      wallTrim: '#9a3412',
      windowColor: '#fed7aa',
      accentColor: '#f97316',
      badge: 'CANTEEN',
      windows: 4
    });
    // Striped café awning
    for (let x = 14; x < 154; x += 16) {
      px(ctx, x, 36, 8, 8, '#ef4444');
      px(ctx, x + 8, 36, 8, 8, '#fff7ed');
    }
  });

  ensureTexture(scene, 'bldg-lab', 176, 116, (ctx) => {
    drawBuildingBase(ctx, 176, 116, {
      roofMain: '#0f766e',
      roofLight: '#14b8a6',
      roofDark: '#115e59',
      wallMain: '#cbd5e1',
      wallShade: '#94a3b8',
      wallTrim: '#334155',
      windowColor: '#22d3ee',
      windowGlow: '#a5f3fc',
      accentColor: '#2dd4bf',
      badge: 'COMPUTER LAB',
      windows: 4
    });
  });

  ensureTexture(scene, 'bldg-webdev', 176, 116, (ctx) => {
    drawBuildingBase(ctx, 176, 116, {
      roofMain: '#1d4ed8',
      roofLight: '#3b82f6',
      roofDark: '#1e3a8a',
      wallMain: '#dbeafe',
      wallShade: '#bfdbfe',
      wallTrim: '#1e40af',
      windowColor: '#38bdf8',
      windowGlow: '#e0f2fe',
      accentColor: '#38bdf8',
      badge: 'WEB DEV CLUB',
      windows: 4
    });
  });

  ensureTexture(scene, 'bldg-robotics', 176, 116, (ctx) => {
    drawBuildingBase(ctx, 176, 116, {
      roofMain: '#9a3412',
      roofLight: '#f97316',
      roofDark: '#431407',
      wallMain: '#e5e7eb',
      wallShade: '#d1d5db',
      wallTrim: '#374151',
      windowColor: '#fdba74',
      windowGlow: '#ffedd5',
      accentColor: '#fb923c',
      badge: 'ROBOTICS CLUB',
      windows: 4
    });
    // Roof antenna
    px(ctx, 150, -2, 2, 16, '#475569');
    px(ctx, 148, 0, 6, 4, '#ef4444');
  });

  ensureTexture(scene, 'bldg-cyber', 176, 116, (ctx) => {
    drawBuildingBase(ctx, 176, 116, {
      roofMain: '#2e1065',
      roofLight: '#5b21b6',
      roofDark: '#1e1b4b',
      wallMain: '#334155',
      wallShade: '#1e293b',
      wallTrim: '#0f172a',
      windowColor: '#a78bfa',
      windowGlow: '#ddd6fe',
      doorColor: '#1e1b4b',
      doorAccent: '#a78bfa',
      accentColor: '#8b5cf6',
      badge: 'CYBERSEC CLUB',
      windows: 4
    });
  });

  ensureTexture(scene, 'bldg-gym', 176, 116, (ctx) => {
    drawBuildingBase(ctx, 176, 116, {
      roofMain: '#14532d',
      roofLight: '#16a34a',
      roofDark: '#052e16',
      wallMain: '#dcfce7',
      wallShade: '#bbf7d0',
      wallTrim: '#166534',
      windowColor: '#4ade80',
      windowGlow: '#dcfce7',
      accentColor: '#22c55e',
      badge: 'FITNESS GYM',
      windows: 4
    });
  });

  ensureTexture(scene, 'bldg-auditorium', 248, 138, (ctx) => {
    drawBuildingBase(ctx, 248, 138, {
      roofMain: '#4c1d95',
      roofLight: '#7c3aed',
      roofDark: '#2e1065',
      wallMain: '#f5f0e1',
      wallShade: '#e4dac2',
      wallTrim: '#78350f',
      windowColor: '#fbbf24',
      windowGlow: '#fef3c7',
      doorColor: '#7f1d1d',
      doorAccent: '#facc15',
      accentColor: '#f5a623',
      badge: 'AUDITORIUM',
      windows: 6,
      roofHeight: 36
    });
    // Red carpet runner at entrance
    px(ctx, 112, 126, 24, 12, '#dc2626');
    px(ctx, 114, 126, 2, 12, '#facc15');
    px(ctx, 132, 126, 2, 12, '#facc15');
    // Golden dome crest
    px(ctx, 108, 2, 32, 8, '#f59e0b');
    px(ctx, 116, 0, 16, 4, '#fde047');
  });

  // ── Character Sprites (24×32 pixel art) ─────────────────────────
  // Player evolves visually across 4 tiers (0..3)!
  const playerConfigs = [
    { key: 'player-tier-0', shirt: '#64748b', pants: '#334155', hair: '#1f2937', trim: '#94a3b8', aura: false, badge: false, broad: false },
    { key: 'player-tier-1', shirt: '#2563eb', pants: '#1e293b', hair: '#1f2937', trim: '#38bdf8', aura: false, badge: true, broad: false },
    { key: 'player-tier-2', shirt: '#0f766e', pants: '#1e293b', hair: '#111827', trim: '#f5a623', aura: true, badge: true, broad: true },
    { key: 'player-tier-3', shirt: '#4c1d95', pants: '#0f172a', hair: '#111827', trim: '#facc15', aura: true, badge: true, broad: true }
  ];

  playerConfigs.forEach((cfg) => {
    ensureTexture(scene, cfg.key, 24, 34, (ctx) => {
      drawCharacterSprite(ctx, cfg);
    });
  });

  // Quest indicator icons
  ensureTexture(scene, 'icon-quest-available', 16, 20, (ctx) => {
    px(ctx, 2, 2, 12, 16, '#78350f');
    px(ctx, 3, 3, 10, 14, '#facc15');
    px(ctx, 7, 5, 2, 6, '#0f172a');
    px(ctx, 7, 13, 2, 2, '#0f172a');
  });

  ensureTexture(scene, 'icon-quest-done', 16, 16, (ctx) => {
    px(ctx, 2, 2, 12, 12, '#065f46');
    px(ctx, 3, 3, 10, 10, '#4ade80');
    px(ctx, 5, 8, 2, 2, '#052e16');
    px(ctx, 7, 9, 2, 2, '#052e16');
    px(ctx, 9, 7, 2, 2, '#052e16');
    px(ctx, 10, 5, 2, 2, '#052e16');
  });

  // Pre-build ambient student sprite helper textures
  const studentPalettes = [
    { key: 'student-0', shirt: '#ef4444', pants: '#1e293b', hair: '#27272a' },
    { key: 'student-1', shirt: '#10b981', pants: '#334155', hair: '#451a03' },
    { key: 'student-2', shirt: '#8b5cf6', pants: '#1e293b', hair: '#111827' },
    { key: 'student-3', shirt: '#f59e0b', pants: '#1e3a8a', hair: '#3b1d0c' }
  ];
  studentPalettes.forEach((pal) => {
    ensureTexture(scene, pal.key, 24, 34, (ctx) => drawCharacterSprite(ctx, pal));
  });
}

export function ensureNpcTexture(scene, key, palette) {
  return ensureTexture(scene, key, 24, 34, (ctx) => {
    drawCharacterSprite(ctx, palette);
  });
}

function drawCharacterSprite(ctx, opts) {
  const {
    shirt = '#3b82f6',
    pants = '#1e293b',
    hair = '#1f2937',
    skin = '#f1c27d',
    trim = null,
    aura = false,
    badge = false,
    broad = false
  } = opts;

  if (aura) {
    px(ctx, 2, 3, 20, 29, 'rgba(250, 204, 21, 0.16)');
    px(ctx, 4, 1, 16, 32, 'rgba(250, 204, 21, 0.12)');
  }

  // Soft ground shadow
  px(ctx, 5, 29, 14, 4, 'rgba(15, 23, 42, 0.38)');

  // Shoes
  px(ctx, 7, 27, 4, 3, '#0f172a');
  px(ctx, 13, 27, 4, 3, '#0f172a');

  // Legs / pants
  px(ctx, 7, 21, 4, 6, pants);
  px(ctx, 13, 21, 4, 6, pants);

  // Torso
  const bodyX = broad ? 4 : 6;
  const bodyW = broad ? 16 : 12;
  px(ctx, bodyX, 13, bodyW, 9, shirt);
  if (trim) {
    px(ctx, bodyX + Math.floor(bodyW / 2) - 1, 13, 2, 9, trim);
    px(ctx, bodyX, 20, bodyW, 2, trim);
  }
  if (badge) {
    px(ctx, bodyX + bodyW - 4, 15, 2, 2, '#facc15');
  }

  // Arms & hands
  const armL = broad ? 2 : 4;
  const armR = broad ? 20 : 18;
  px(ctx, armL, 14, 2, 6, shirt);
  px(ctx, armR, 14, 2, 6, shirt);
  px(ctx, armL, 19, 2, 2, skin);
  px(ctx, armR, 19, 2, 2, skin);

  // Head
  px(ctx, 7, 4, 10, 9, skin);
  // Hair
  px(ctx, 6, 2, 12, 4, hair);
  px(ctx, 6, 4, 2, 4, hair);
  px(ctx, 16, 4, 2, 3, hair);
  // Eyes
  px(ctx, 9, 8, 2, 2, '#0f172a');
  px(ctx, 13, 8, 2, 2, '#0f172a');
  // Subtle mouth
  px(ctx, 11, 11, 2, 1, '#92400e');
}
