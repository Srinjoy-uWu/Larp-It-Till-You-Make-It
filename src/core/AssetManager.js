/**
 * Lightweight shared asset registry for resolving asset URLs consistently
 * across local dev and Render static hosting (respects Vite relative base).
 */
export class AssetManager {
  constructor() {
    this.basePath = './assets';
    this.manifest = new Map();
  }

  resolve(relativePath) {
    const clean = String(relativePath).replace(/^\/+/, '');
    return `${this.basePath}/${clean}`;
  }

  register(key, relativePath, metadata = {}) {
    this.manifest.set(key, {
      key,
      url: this.resolve(relativePath),
      ...metadata
    });
  }

  get(key) {
    return this.manifest.get(key) || null;
  }

  list() {
    return [...this.manifest.values()];
  }
}
