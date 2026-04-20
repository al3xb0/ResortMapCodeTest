import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { MapTile, getTileAssetPath } from '../src/components/MapTile';
import type { MapCell } from '../src/types';

describe('getTileAssetPath', () => {
  it('maps basic tile types to assets', () => {
    expect(getTileAssetPath({ type: 'cabana' } as MapCell)).toBe('/assets/cabana.png');
    expect(getTileAssetPath({ type: 'pool' } as MapCell)).toBe('/assets/pool.png');
    expect(getTileAssetPath({ type: 'chalet' } as MapCell)).toBe('/assets/houseChimney.png');
    expect(getTileAssetPath({ type: 'empty' } as MapCell)).toBe('/assets/parchmentBasic.png');
  });

  it('maps path variants to correct assets', () => {
    expect(getTileAssetPath({ type: 'path', pathVariant: 'straight' } as MapCell)).toBe('/assets/arrowStraight.png');
    expect(getTileAssetPath({ type: 'path', pathVariant: 'corner' } as MapCell)).toBe('/assets/arrowCornerSquare.png');
    expect(getTileAssetPath({ type: 'path', pathVariant: 'split' } as MapCell)).toBe('/assets/arrowSplit.png');
    expect(getTileAssetPath({ type: 'path', pathVariant: 'crossing' } as MapCell)).toBe('/assets/arrowCrossing.png');
    expect(getTileAssetPath({ type: 'path', pathVariant: 'end' } as MapCell)).toBe('/assets/arrowEnd.png');
  });
});

describe('MapTile', () => {
  it('renders image with expected alt text', () => {
    const cell: MapCell = { type: 'cabana', row: 2, col: 3, cabanaId: '2-3', available: true };
    render(<MapTile cell={cell} onCabanaClick={() => {}} />);

    expect(screen.getByAltText('cabana tile')).toBeInTheDocument();
  });

  it('applies rotation style for path tiles', () => {
    const cell: MapCell = { type: 'path', row: 1, col: 1, pathVariant: 'corner', rotation: 90 };
    render(<MapTile cell={cell} onCabanaClick={() => {}} />);

    const img = screen.getByAltText('path tile');
    expect(img).toHaveStyle({ transform: 'rotate(90deg)' });
  });

  it('calls onCabanaClick when available cabana is clicked', () => {
    const onCabanaClick = vi.fn();
    const cell: MapCell = { type: 'cabana', row: 2, col: 3, cabanaId: '2-3', available: true };
    render(<MapTile cell={cell} onCabanaClick={onCabanaClick} />);

    fireEvent.click(screen.getByTestId('tile-2-3'));
    expect(onCabanaClick).toHaveBeenCalledWith(cell);
  });

  it('calls onCabanaClick when unavailable cabana is clicked', () => {
    const onCabanaClick = vi.fn();
    const cell: MapCell = { type: 'cabana', row: 2, col: 3, cabanaId: '2-3', available: false };
    render(<MapTile cell={cell} onCabanaClick={onCabanaClick} />);

    fireEvent.click(screen.getByTestId('tile-2-3'));
    expect(onCabanaClick).toHaveBeenCalledWith(cell);
  });

  it('adds booked class for unavailable cabana', () => {
    const cell: MapCell = { type: 'cabana', row: 2, col: 3, cabanaId: '2-3', available: false };
    render(<MapTile cell={cell} onCabanaClick={() => {}} />);

    expect(screen.getByTestId('tile-2-3')).toHaveClass('is-booked');
  });
});
