import type { MapCell } from '../types';

interface MapTileProps {
  cell: MapCell;
  onCabanaClick: (cell: MapCell) => void;
}

export function getTileAssetPath(cell: MapCell): string {
  if (cell.type === 'path') {
    const byVariant: Record<string, string> = {
      straight: '/assets/arrowStraight.png',
      corner: '/assets/arrowCornerSquare.png',
      split: '/assets/arrowSplit.png',
      crossing: '/assets/arrowCrossing.png',
      end: '/assets/arrowEnd.png',
    };

    return byVariant[cell.pathVariant ?? 'straight'];
  }

  const byType: Record<string, string> = {
    cabana: '/assets/cabana.png',
    pool: '/assets/pool.png',
    chalet: '/assets/houseChimney.png',
    empty: '/assets/parchmentBasic.png',
  };

  return byType[cell.type] ?? '/assets/parchmentBasic.png';
}

export function MapTile({ cell, onCabanaClick }: MapTileProps) {
  const className = [
    'map-tile',
    `tile-${cell.type}`,
    cell.type === 'cabana' && cell.available === false ? 'is-booked' : '',
  ]
    .filter(Boolean)
    .join(' ');

  const tileStyle = {
    transform: cell.type === 'path' ? `rotate(${cell.rotation ?? 0}deg)` : 'none',
  };

  const handleClick = () => {
    if (cell.type === 'cabana') {
      onCabanaClick(cell);
    }
  };

  return (
    <button
      type="button"
      className={className}
      data-testid={`tile-${cell.row}-${cell.col}`}
      onClick={handleClick}
      aria-label={`${cell.type} tile`}
    >
      <img src={getTileAssetPath(cell)} alt={`${cell.type} tile`} style={tileStyle} />
    </button>
  );
}
