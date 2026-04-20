import { describe, it, expect } from 'vitest';
import { parseMap } from '../src/services/mapParser';

const SIMPLE_MAP = [
  '...',
  '.W.',
  '...',
].join('\n');

const MAP_WITH_ALL_TYPES = [
  '.c..',
  '.##.',
  '.Wp.',
  '....',
].join('\n');

const MULTI_CABANA_MAP = [
  '.....',
  '.WWW.',
  '.WpW.',
  '.WWW.',
  '.....',
].join('\n');

describe('parseMap', () => {
  it('parses grid dimensions correctly', () => {
    const result = parseMap(SIMPLE_MAP);
    expect(result.rows).toBe(3);
    expect(result.cols).toBe(3);
    expect(result.grid.length).toBe(3);
    expect(result.grid[0].length).toBe(3);
  });

  it('identifies empty tiles', () => {
    const result = parseMap(SIMPLE_MAP);
    expect(result.grid[0][0].type).toBe('empty');
    expect(result.grid[0][1].type).toBe('empty');
  });

  it('identifies cabana tiles with IDs', () => {
    const result = parseMap(SIMPLE_MAP);
    const cabanaCell = result.grid[1][1];
    expect(cabanaCell.type).toBe('cabana');
    expect(cabanaCell.cabanaId).toBe('1-1');
    expect(cabanaCell.available).toBe(true);
  });

  it('identifies all tile types', () => {
    const result = parseMap(MAP_WITH_ALL_TYPES);
    expect(result.grid[0][1].type).toBe('chalet');
    expect(result.grid[1][1].type).toBe('path');
    expect(result.grid[1][2].type).toBe('path');
    expect(result.grid[2][1].type).toBe('cabana');
    expect(result.grid[2][2].type).toBe('pool');
    expect(result.grid[0][0].type).toBe('empty');
  });

  it('extracts cabanas list', () => {
    const result = parseMap(MULTI_CABANA_MAP);
    expect(result.cabanas.length).toBe(8);
    result.cabanas.forEach(c => {
      expect(c.available).toBe(true);
      expect(c.id).toMatch(/^\d+-\d+$/);
    });
  });

  it('sets correct row/col on each cell', () => {
    const result = parseMap(MAP_WITH_ALL_TYPES);
    for (let r = 0; r < result.rows; r++) {
      for (let c = 0; c < result.cols; c++) {
        expect(result.grid[r][c].row).toBe(r);
        expect(result.grid[r][c].col).toBe(c);
      }
    }
  });

  it('handles empty map', () => {
    const result = parseMap('');
    expect(result.rows).toBe(0);
    expect(result.cols).toBe(0);
    expect(result.grid).toEqual([]);
    expect(result.cabanas).toEqual([]);
  });

  it('treats unknown characters as empty', () => {
    const result = parseMap('X');
    expect(result.grid[0][0].type).toBe('empty');
  });

  it('handles rows of different lengths by padding', () => {
    const unevenMap = '..\n.W.\n.';
    const result = parseMap(unevenMap);
    expect(result.cols).toBe(3);
    expect(result.grid[0].length).toBe(3);
    expect(result.grid[2].length).toBe(3);
  });

  it('parses the real map format correctly', () => {
    const realMapSnippet = [
      '.#.WWWWWWWWWWWWWW...',
      '.#.WWWppppppppWWW...',
      '.#.WWWppppppppWWW...',
      '.#.WWWppppppppWWW...',
      '.#.WWWWWWWWWWWWWWW..',
    ].join('\n');
    const result = parseMap(realMapSnippet);
    const cabanas = result.cabanas;
    expect(cabanas.length).toBeGreaterThan(0);
    const pools = result.grid.flat().filter(c => c.type === 'pool');
    expect(pools.length).toBe(24);
  });
});
