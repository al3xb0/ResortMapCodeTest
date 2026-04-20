import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import App from '../src/App';
import type { MapResponse } from '../src/types';

vi.mock('../src/api', () => ({
  fetchMap: vi.fn(),
  bookCabana: vi.fn(),
}));

import { fetchMap, bookCabana } from '../src/api';

const MAP_DATA: MapResponse = {
  rows: 2,
  cols: 2,
  grid: [
    [
      { type: 'cabana', row: 0, col: 0, cabanaId: '0-0', available: true },
      { type: 'cabana', row: 0, col: 1, cabanaId: '0-1', available: false },
    ],
    [
      { type: 'pool', row: 1, col: 0 },
      { type: 'empty', row: 1, col: 1 },
    ],
  ],
  cabanas: [
    { id: '0-0', row: 0, col: 0, available: true },
    { id: '0-1', row: 0, col: 1, available: false },
  ],
};

describe('App booking flow', () => {
  beforeEach(() => {
    vi.mocked(fetchMap).mockResolvedValue(MAP_DATA);
    vi.mocked(bookCabana).mockResolvedValue({ success: true, message: 'Cabana booked.' });
  });

  it('loads and renders map', async () => {
    render(<App />);

    expect(screen.getByLabelText(/loading resort map/i)).toBeInTheDocument();
    expect(await screen.findByText(/resort cabana map/i)).toBeInTheDocument();
  });

  it('shows not available message for unavailable cabana click', async () => {
    render(<App />);
    await screen.findByText(/resort cabana map/i);

    fireEvent.click(screen.getByTestId('tile-0-1'));

    expect(screen.getByText(/not available/i)).toBeInTheDocument();
  });

  it('opens booking modal for available cabana and submits booking', async () => {
    render(<App />);
    await screen.findByText(/resort cabana map/i);

    fireEvent.click(screen.getByTestId('tile-0-0'));

    expect(screen.getByText(/book cabana/i)).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/room number/i), {
      target: { value: '101' },
    });
    fireEvent.change(screen.getByLabelText(/guest name/i), {
      target: { value: 'Alice Smith' },
    });
    fireEvent.click(screen.getByRole('button', { name: /confirm booking/i }));

    await waitFor(() => {
      expect(bookCabana).toHaveBeenCalledWith('0-0', {
        room: '101',
        guestName: 'Alice Smith',
      });
    });

    expect(await screen.findByText(/booking confirmed/i)).toBeInTheDocument();
  });

  it('shows API error in modal when booking fails', async () => {
    vi.mocked(bookCabana).mockRejectedValueOnce(new Error('Invalid room number or guest name.'));

    render(<App />);
    await screen.findByText(/resort cabana map/i);

    fireEvent.click(screen.getByTestId('tile-0-0'));

    fireEvent.change(screen.getByLabelText(/room number/i), {
      target: { value: '101' },
    });
    fireEvent.change(screen.getByLabelText(/guest name/i), {
      target: { value: 'Wrong Name' },
    });
    fireEvent.click(screen.getByRole('button', { name: /confirm booking/i }));

    expect(await screen.findByText(/invalid room number or guest name/i)).toBeInTheDocument();
  });
});
