import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { BookingModal } from '../src/components/BookingModal';

describe('BookingModal', () => {
  it('renders room and guest name inputs', () => {
    render(
      <BookingModal
        cabanaId="2-3"
        onClose={() => {}}
        onSubmit={() => {}}
        isSubmitting={false}
        error=""
      />
    );

    expect(screen.getByLabelText(/room number/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/guest name/i)).toBeInTheDocument();
  });

  it('calls onSubmit with form values', () => {
    const onSubmit = vi.fn();
    render(
      <BookingModal
        cabanaId="2-3"
        onClose={() => {}}
        onSubmit={onSubmit}
        isSubmitting={false}
        error=""
      />
    );

    fireEvent.change(screen.getByLabelText(/room number/i), {
      target: { value: '101' },
    });
    fireEvent.change(screen.getByLabelText(/guest name/i), {
      target: { value: 'Alice Smith' },
    });
    fireEvent.click(screen.getByRole('button', { name: /confirm booking/i }));

    expect(onSubmit).toHaveBeenCalledWith({ room: '101', guestName: 'Alice Smith' });
  });

  it('shows validation error when fields are empty', () => {
    const onSubmit = vi.fn();
    render(
      <BookingModal
        cabanaId="2-3"
        onClose={() => {}}
        onSubmit={onSubmit}
        isSubmitting={false}
        error=""
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /confirm booking/i }));

    expect(screen.getByText(/both fields are required/i)).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('shows backend error when provided', () => {
    render(
      <BookingModal
        cabanaId="2-3"
        onClose={() => {}}
        onSubmit={() => {}}
        isSubmitting={false}
        error="Invalid room number or guest name."
      />
    );

    expect(screen.getByText(/invalid room number or guest name/i)).toBeInTheDocument();
  });
});
