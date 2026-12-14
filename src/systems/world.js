// The world grid: one typed array of tile IDs, row-major (TC-06). Single source of truth for terrain.

import { T, TILES } from '../data/tiles.js';
import { WORLD } from '../config.js';

export class World {
  /**
   * @param {number} cols
   * @param {number} rows
   * @param {Uint8Array} [tiles] existing data, copied by reference
   */
  constructor(cols = WORLD.cols, rows = WORLD.rows, tiles) {
    this.cols = cols;
    this.rows = rows;
    this.tiles = tiles ?? new Uint8Array(cols * rows);
  }

  inBounds(c, r) {
    return c >= 0 && r >= 0 && c < this.cols && r < this.rows;
  }

  /** Tile ID at (c, r). Outside the grid reads as bedrock and never throws (FR-WLD-01). */
  get(c, r) {
    if (!this.inBounds(c, r)) return T.BEDROCK;
    return this.tiles[r * this.cols + c];
  }

  /** Set a tile; silently ignores positions outside the grid. */
  set(c, r, id) {
    if (this.inBounds(c, r)) this.tiles[r * this.cols + c] = id;
  }

  isSolid(c, r) {
    return TILES[this.get(c, r)].solid;
  }

  clone() {
    return new World(this.cols, this.rows, this.tiles.slice());
  }
}

/** Depth in meters of a row (FR-WLD-01). */
export function depthOfRow(row) {
  return row - WORLD.skyRows;
}
