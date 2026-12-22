/**
 * Generates crisp procedural pixel-art textures into Phaser's TextureManager.
 * Using generated textures guarantees zero broken asset paths offline or on
 * Render, while keeping keys modular so PNG sprite sheets can drop in later.
 */
export function ensurePixelTextures(scene) {
  if (scene.textures.exists('tile_grass')) return;

  // Grass tile (32x32) with subtle pixel tuft variation
  const grass = scene.make.graphics({ x: 0, y: 0, add: false });
  grass.fillStyle(0x2d5a3c, 1);
  grass.fillRect(0, 0, 32, 32);
  grass.fillStyle(0x366945, 1);
  grass.fillRect(4, 6, 4, 2);
  grass.fillRect(20, 14, 4, 2);
  grass.fillRect(10, 24, 2, 4);
  grass.fillStyle(0x244a31, 1);
  grass.fillRect(24, 4, 2, 2);
  grass.fillRect(6, 18, 2, 2);
  grass.generateTexture('tile_grass', 32, 32);
  grass.destroy();

  // Cobblestone path tile (32x32)
  const path = scene.make.graphics({ x: 0, y: 0, add: false });
  path.fillStyle(0x8c877c, 1);
  path.fillRect(0, 0, 32, 32);
  path.fillStyle(0xa39d90, 1);
  path.fillRect(2, 2, 12, 12);
  path.fillRect(18, 2, 12, 12);
  path.fillRect(10, 18, 12, 12);
  path.fillRect(0, 18, 6, 12);
  path.fillRect(26, 18, 6, 12);
  path.fillStyle(0x6e6a61, 1);
  path.fillRect(0, 15, 32, 2);
  path.fillRect(15, 0, 2, 15);
  path.generateTexture('tile_path', 32, 32);
  path.destroy();

  // Pixel tree (48x56)
  const tree = scene.make.graphics({ x: 0, y: 0, add: false });
  tree.fillStyle(0x000000, 0.28);
  tree.fillEllipse(24, 48, 34, 12);
  tree.fillStyle(0x5c3d2e, 1);
  tree.fillRect(19, 30, 10, 20);
  tree.fillStyle(0x1f4d36, 1);
  tree.fillRect(6, 14, 36, 20);
  tree.fillRect(10, 6, 28, 12);
  tree.fillStyle(0x2f7d4c, 1);
  tree.fillRect(8, 12, 32, 16);
  tree.fillRect(14, 4, 20, 10);
  tree.fillStyle(0x4ead66, 1);
  tree.fillRect(12, 8, 10, 6);
  tree.fillRect(22, 14, 8, 4);
  tree.generateTexture('prop_tree', 48, 56);
  tree.destroy();

  // Wooden bench (40x18)
  const bench = scene.make.graphics({ x: 0, y: 0, add: false });
  bench.fillStyle(0x000000, 0.25);
  bench.fillRect(2, 14, 36, 4);
  bench.fillStyle(0x3b2a1e, 1);
  bench.fillRect(4, 10, 4, 6);
  bench.fillRect(32, 10, 4, 6);
  bench.fillStyle(0x8d5b34, 1);
  bench.fillRect(2, 2, 36, 10);
  bench.fillStyle(0xb07847, 1);
  bench.fillRect(2, 2, 36, 4);
  bench.fillRect(2, 8, 36, 2);
  bench.generateTexture('prop_bench', 40, 18);
  bench.destroy();

  // Campus signboard (28x28)
  const sign = scene.make.graphics({ x: 0, y: 0, add: false });
  sign.fillStyle(0x000000, 0.25);
  sign.fillRect(6, 24, 16, 4);
  sign.fillStyle(0x4e3629, 1);
  sign.fillRect(12, 14, 4, 12);
  sign.fillStyle(0x7c5338, 1);
  sign.fillRect(2, 2, 24, 14);
  sign.fillStyle(0xf5e6c8, 1);
  sign.fillRect(4, 4, 20, 10);
  sign.fillStyle(0x475569, 1);
  sign.fillRect(6, 6, 12, 2);
  sign.fillRect(6, 10, 16, 2);
  sign.generateTexture('prop_sign', 28, 28);
  sign.destroy();

  // Lamp post (16x40)
  const lamp = scene.make.graphics({ x: 0, y: 0, add: false });
  lamp.fillStyle(0x1e293b, 1);
  lamp.fillRect(6, 10, 4, 28);
  lamp.fillRect(4, 34, 8, 4);
  lamp.fillStyle(0x334155, 1);
  lamp.fillRect(3, 4, 10, 8);
  lamp.fillStyle(0xfde68a, 1);
  lamp.fillRect(5, 6, 6, 4);
  lamp.generateTexture('prop_lamp', 16, 40);
  lamp.destroy();

  // Door interaction arrow (16x16)
  const arrow = scene.make.graphics({ x: 0, y: 0, add: false });
  arrow.fillStyle(0xf5a623, 1);
  arrow.fillRect(6, 0, 4, 8);
  arrow.fillRect(2, 6, 12, 4);
  arrow.fillRect(4, 10, 8, 3);
  arrow.fillRect(6, 13, 4, 3);
  arrow.generateTexture('ui_arrow', 16, 16);
  arrow.destroy();

  // Generate character sprites by key and shirt color
  createCharacterTexture(scene, 'char_player', 0x38bdf8, 0x1e293b, true);
}

export function createCharacterTexture(
  scene,
  key,
  shirtColor,
  pantsColor = 0x1f2937,
  hasBackpack = false
) {
  const drawFrame = (texKey, stepOffset) => {
    if (scene.textures.exists(texKey)) return;

    const g = scene.make.graphics({ x: 0, y: 0, add: false });
    const bob = stepOffset === 0 ? 0 : -1;

    // Shadow
    g.fillStyle(0x000000, 0.32);
    g.fillEllipse(12, 29, 18, 6);
    // Optional backpack accent
    if (hasBackpack) {
      g.fillStyle(0xf5a623, 1);
      g.fillRect(5, 14 + bob, 14, 9);
    }
    // Shoes / legs (stride offset for walk1/walk2)
    const leftLegY = 22 + (stepOffset === 1 ? -2 : 0);
    const rightLegY = 22 + (stepOffset === -1 ? -2 : 0);
    g.fillStyle(pantsColor, 1);
    g.fillRect(7, leftLegY, 4, 7);
    g.fillRect(13, rightLegY, 4, 7);
    g.fillStyle(0x0f172a, 1);
    g.fillRect(7, leftLegY + 5, 4, 2);
    g.fillRect(13, rightLegY + 5, 4, 2);
    // Shirt / torso
    g.fillStyle(shirtColor, 1);
    g.fillRect(6, 13 + bob, 12, 10);
    // Arms (subtle swing)
    g.fillStyle(0xf1c27d, 1);
    g.fillRect(4, 14 + bob + (stepOffset === 1 ? 1 : 0), 2, 7);
    g.fillRect(18, 14 + bob + (stepOffset === -1 ? 1 : 0), 2, 7);
    // Head
    g.fillStyle(0xf1c27d, 1);
    g.fillRect(7, 4 + bob, 10, 9);
    // Hair
    g.fillStyle(0x1f1612, 1);
    g.fillRect(6, 2 + bob, 12, 4);
    g.fillRect(6, 4 + bob, 2, 3);
    g.fillRect(16, 4 + bob, 2, 3);
    // Eyes
    g.fillStyle(0x0f172a, 1);
    g.fillRect(9, 8 + bob, 2, 2);
    g.fillRect(13, 8 + bob, 2, 2);

    g.generateTexture(texKey, 24, 32);
    g.destroy();
  };

  drawFrame(key, 0);
  drawFrame(`${key}_idle`, 0);
  drawFrame(`${key}_walk1`, 1);
  drawFrame(`${key}_walk2`, -1);
  return key;
}
