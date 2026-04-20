import { useState } from 'react';
import type { FormEvent } from 'react';
import type { BookingPayload } from '../types';

interface BookingModalProps {
  cabanaId: string;
  onSubmit: (payload: BookingPayload) => void;
  onClose: () => void;
  isSubmitting: boolean;
  error: string;
}

export function BookingModal({
  cabanaId,
  onSubmit,
  onClose,
  isSubmitting,
  error,
}: BookingModalProps) {
  const [room, setRoom] = useState('');
  const [guestName, setGuestName] = useState('');
  const [validationError, setValidationError] = useState('');

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!room.trim() || !guestName.trim()) {
      setValidationError('Both fields are required.');
      return;
    }

    setValidationError('');
    onSubmit({
      room: room.trim(),
      guestName: guestName.trim(),
    });
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <div className="modal-card">
        <h2>Book Cabana {cabanaId}</h2>
        <form onSubmit={handleSubmit} className="booking-form">
          <label>
            Room Number
            <input
              value={room}
              onChange={event => setRoom(event.target.value)}
              placeholder="e.g. 101"
            />
          </label>
          <label>
            Guest Name
            <input
              value={guestName}
              onChange={event => setGuestName(event.target.value)}
              placeholder="e.g. Alice Smith"
            />
          </label>

          {validationError ? <p className="error-text">{validationError}</p> : null}
          {error ? <p className="error-text">{error}</p> : null}

          <div className="modal-actions">
            <button type="button" onClick={onClose} disabled={isSubmitting}>
              Cancel
            </button>
            <button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Booking...' : 'Confirm Booking'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
