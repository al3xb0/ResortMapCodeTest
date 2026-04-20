import type { MapCell, ParsedMap, CabanaInfo, TileType } from '../types';

const CHAR_TO_TYPE: Record<string, TileType> = {
  '.': 'empty',
  'W': 'cabana',
  'p': 'pool',
  '#': 'path',
  'c': 'chalet',
};

export function parseMap(ascii: string): ParsedMap {
  if (!ascii.trim()) {
    return { grid: [], cabanas: [], rows: 0, cols: 0 };
  }

  const lines = ascii.split('\n');
  const maxCols = Math.max(...lines.map(l => l.length));
  const cabanas: CabanaInfo[] = [];

  const grid: MapCell[][] = lines.map((line, row) => {
    const cells: MapCell[] = [];
    for (let col = 0; col < maxCols; col++) {
      const ch = col < line.length ? line[col] : '.';
      const type = CHAR_TO_TYPE[ch] || 'empty';
      const cell: MapCell = { type, row, col };

      if (type === 'cabana') {
        cell.cabanaId = `${row}-${col}`;
        cell.available = true;
        cabanas.push({ id: cell.cabanaId, row, col, available: true });
      }

      cells.push(cell);
    }
    return cells;
  });

  return { grid, cabanas, rows: grid.length, cols: maxCols };
}
