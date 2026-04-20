import { describe, it, expect } from 'vitest';
import { resolvePathTile } from '../src/services/pathResolver';
import type { TileType } from '../src/types';

function makeGrid(rows: string[]): TileType[][] {
  const charToType: Record<string, TileType> = {
    '#': 'path',
    '.': 'empty',
    'W': 'cabana',
    'p': 'pool',
    'c': 'chalet',
  };
  return rows.map(row =>
    row.split('').map(ch => charToType[ch] || 'empty')
  );
}

describe('resolvePathTile', () => {
  it('returns "end" for a path with only one neighbor', () => {
    const grid = makeGrid([
      '...',
      '.#.',
      '.#.',
    ]);
    const result = resolvePathTile(grid, 1, 1);
    expect(result.variant).toBe('end');
  });

  it('returns "straight" horizontal for path with left and right neighbors', () => {
    const grid = makeGrid([
      '...',
      '###',
      '...',
    ]);
    const result = resolvePathTile(grid, 1, 1);
    expect(result.variant).toBe('straight');
    expect(result.rotation).toBe(90);
  });

  it('returns "straight" vertical for path with top and bottom neighbors', () => {
    const grid = makeGrid([
      '.#.',
      '.#.',
      '.#.',
    ]);
    const result = resolvePathTile(grid, 1, 1);
    expect(result.variant).toBe('straight');
    expect(result.rotation).toBe(0);
  });

  it('returns "corner" for L-shaped path (top + right)', () => {
    const grid = makeGrid([
      '.#.',
      '.##',
      '...',
    ]);
    const result = resolvePathTile(grid, 1, 1);
    expect(result.variant).toBe('corner');
    expect(result.rotation).toBe(0);
  });

  it('returns "corner" for L-shaped path (right + bottom)', () => {
    const grid = makeGrid([
      '...',
      '.##',
      '.#.',
    ]);
    const result = resolvePathTile(grid, 1, 1);
    expect(result.variant).toBe('corner');
    expect(result.rotation).toBe(90);
  });

  it('returns "corner" for L-shaped path (bottom + left)', () => {
    const grid = makeGrid([
      '...',
      '##.',
      '.#.',
    ]);
    const result = resolvePathTile(grid, 1, 1);
    expect(result.variant).toBe('corner');
    expect(result.rotation).toBe(180);
  });

  it('returns "corner" for L-shaped path (left + top)', () => {
    const grid = makeGrid([
      '.#.',
      '##.',
      '...',
    ]);
    const result = resolvePathTile(grid, 1, 1);
    expect(result.variant).toBe('corner');
    expect(result.rotation).toBe(270);
  });

  it('returns "split" for T-junction (top + right + bottom)', () => {
    const grid = makeGrid([
      '.#.',
      '.##',
      '.#.',
    ]);
    const result = resolvePathTile(grid, 1, 1);
    expect(result.variant).toBe('split');
    expect(result.rotation).toBe(0);
  });

  it('returns "split" for T-junction (right + bottom + left)', () => {
    const grid = makeGrid([
      '...',
      '###',
      '.#.',
    ]);
    const result = resolvePathTile(grid, 1, 1);
    expect(result.variant).toBe('split');
    expect(result.rotation).toBe(90);
  });

  it('returns "split" for T-junction (bottom + left + top)', () => {
    const grid = makeGrid([
      '.#.',
      '##.',
      '.#.',
    ]);
    const result = resolvePathTile(grid, 1, 1);
    expect(result.variant).toBe('split');
    expect(result.rotation).toBe(180);
  });

  it('returns "split" for T-junction (left + top + right)', () => {
    const grid = makeGrid([
      '.#.',
      '###',
      '...',
    ]);
    const result = resolvePathTile(grid, 1, 1);
    expect(result.variant).toBe('split');
    expect(result.rotation).toBe(270);
  });

  it('returns "crossing" for 4-way intersection', () => {
    const grid = makeGrid([
      '.#.',
      '###',
      '.#.',
    ]);
    const result = resolvePathTile(grid, 1, 1);
    expect(result.variant).toBe('crossing');
    expect(result.rotation).toBe(0);
  });

  it('returns "end" with correct rotation pointing up', () => {
    const grid = makeGrid([
      '.#.',
      '.#.',
      '...',
    ]);
    const result = resolvePathTile(grid, 1, 1);
    expect(result.variant).toBe('end');
    expect(result.rotation).toBe(180);
  });

  it('returns "end" with correct rotation pointing right', () => {
    const grid = makeGrid([
      '...',
      '.##',
      '...',
    ]);
    const result = resolvePathTile(grid, 1, 1);
    expect(result.variant).toBe('end');
    expect(result.rotation).toBe(270);
  });

  it('returns "end" with correct rotation pointing down', () => {
    const grid = makeGrid([
      '...',
      '.#.',
      '.#.',
    ]);
    const result = resolvePathTile(grid, 1, 1);
    expect(result.variant).toBe('end');
    expect(result.rotation).toBe(0);
  });

  it('returns "end" with correct rotation pointing left', () => {
    const grid = makeGrid([
      '...',
      '##.',
      '...',
    ]);
    const result = resolvePathTile(grid, 1, 1);
    expect(result.variant).toBe('end');
    expect(result.rotation).toBe(90);
  });

  it('handles isolated path tile (no neighbors) as end with 0 rotation', () => {
    const grid = makeGrid([
      '...',
      '.#.',
      '...',
    ]);
    const result = resolvePathTile(grid, 1, 1);
    expect(result.variant).toBe('end');
    expect(result.rotation).toBe(0);
  });

  it('handles edge-of-grid path tile', () => {
    const grid = makeGrid([
      '#.',
      '..',
    ]);
    const result = resolvePathTile(grid, 0, 0);
    expect(result.variant).toBe('end');
  });
});
