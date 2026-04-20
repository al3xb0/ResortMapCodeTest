import type { TileType, PathVariant } from '../types';

export interface PathTileInfo {
  variant: PathVariant;
  rotation: number;
}

export function resolvePathTile(
  typeGrid: TileType[][],
  row: number,
  col: number
): PathTileInfo {
  const rows = typeGrid.length;
  const cols = typeGrid[0]?.length ?? 0;

  const up = row > 0 && typeGrid[row - 1][col] === 'path';
  const right = col < cols - 1 && typeGrid[row][col + 1] === 'path';
  const down = row < rows - 1 && typeGrid[row + 1][col] === 'path';
  const left = col > 0 && typeGrid[row][col - 1] === 'path';

  const count = [up, right, down, left].filter(Boolean).length;

  if (count === 4) {
    return { variant: 'crossing', rotation: 0 };
  }

  if (count === 3) {
    if (!left) return { variant: 'split', rotation: 0 };
    if (!up) return { variant: 'split', rotation: 90 };
    if (!right) return { variant: 'split', rotation: 180 };
    return { variant: 'split', rotation: 270 };
  }

  if (count === 2) {
    if (up && down) return { variant: 'straight', rotation: 0 };
    if (left && right) return { variant: 'straight', rotation: 90 };
    if (up && right) return { variant: 'corner', rotation: 0 };
    if (right && down) return { variant: 'corner', rotation: 90 };
    if (left && down) return { variant: 'corner', rotation: 180 };
    return { variant: 'corner', rotation: 270 }; 
  }

  if (count === 1) {
    if (down) return { variant: 'end', rotation: 0 };
    if (right) return { variant: 'end', rotation: 270 };
    if (up) return { variant: 'end', rotation: 180 };
    return { variant: 'end', rotation: 90 }; 
  }

  return { variant: 'end', rotation: 0 };
}
