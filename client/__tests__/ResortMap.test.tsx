import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { ResortMap } from '../src/components/ResortMap';
import type { MapResponse } from '../src/types';

const MAP_DATA: MapResponse = {
  rows: 2,
  cols: 3,
  grid: [
    [
      { type: 'empty', row: 0, col: 0 },
      { type: 'path', row: 0, col: 1, pathVariant: 'straight', rotation: 90 },
      { type: 'chalet', row: 0, col: 2 },
    ],
    [
      { type: 'cabana', row: 1, col: 0, cabanaId: '1-0', available: true },
      { type: 'pool', row: 1, col: 1 },
      { type: 'cabana', row: 1, col: 2, cabanaId: '1-2', available: false },
    ],
  ],
  cabanas: [
    { id: '1-0', row: 1, col: 0, available: true },
    { id: '1-2', row: 1, col: 2, available: false },
  ],
};

describe('ResortMap', () => {
  it('renders all map tiles', () => {
    render(<ResortMap mapData={MAP_DATA} onCabanaClick={() => {}} />);

    expect(screen.getAllByTestId(/tile-/)).toHaveLength(6);
  });

  it('uses grid columns based on map data', () => {
    render(<ResortMap mapData={MAP_DATA} onCabanaClick={() => {}} />);

    const map = screen.getByTestId('resort-map-grid');
    expect(map).toHaveStyle({ gridTemplateColumns: 'repeat(3, 40px)' });
  });

  it('renders unavailable cabanas with booked style', () => {
    render(<ResortMap mapData={MAP_DATA} onCabanaClick={() => {}} />);

    expect(screen.getByTestId('tile-1-2')).toHaveClass('is-booked');
  });

  it('passes cabana click through', () => {
    const onCabanaClick = vi.fn();
    render(<ResortMap mapData={MAP_DATA} onCabanaClick={onCabanaClick} />);

    fireEvent.click(screen.getByTestId('tile-1-0'));
    expect(onCabanaClick).toHaveBeenCalledTimes(1);
    expect(onCabanaClick.mock.calls[0][0].cabanaId).toBe('1-0');
  });
});
