import { MapTile } from './MapTile';
import type { MapCell, MapResponse } from '../types';

interface ResortMapProps {
  mapData: MapResponse;
  onCabanaClick: (cell: MapCell) => void;
}

export function ResortMap({ mapData, onCabanaClick }: ResortMapProps) {
  return (
    <div
      className="resort-map-grid"
      data-testid="resort-map-grid"
      style={{ gridTemplateColumns: `repeat(${mapData.cols}, 40px)` }}
    >
      {mapData.grid.flat().map(cell => (
        <MapTile
          key={`${cell.row}-${cell.col}`}
          cell={cell}
          onCabanaClick={onCabanaClick}
        />
      ))}
    </div>
  );
}
