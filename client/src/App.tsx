import { useEffect, useRef, useState } from 'react';
import { bookCabana, fetchMap } from './api';
import { BookingModal } from './components/BookingModal';
import { Confirmation } from './components/Confirmation';
import { MapLegend } from './components/MapLegend';
import { ResortMap } from './components/ResortMap';
import type { BookingPayload, MapCell, MapResponse } from './types';

export default function App() {
  const [mapData, setMapData] = useState<MapResponse | null>(null);
  const [toast, setToast] = useState<string>('');
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [error, setError] = useState<string>('');
  const [selectedCabana, setSelectedCabana] = useState<MapCell | null>(null);
  const [bookingError, setBookingError] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [confirmationMessage, setConfirmationMessage] = useState<string>('');

  const loadMap = async () => {
    const data = await fetchMap();
    setMapData(data);
  };

  useEffect(() => {
    let mounted = true;

    loadMap()
      .then(() => {
        if (!mounted) {
          return;
        }
      })
      .catch((err: Error) => {
        if (!mounted) {
          return;
        }

        setError(err.message);
      });

    return () => {
      mounted = false;
    };
  }, []);

  const showToast = (msg: string) => {
    setToast(msg);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(''), 3000);
  };

  const handleCabanaClick = (cell: MapCell) => {
    if (cell.available === false) {
      showToast('This cabana is not available.');
      return;
    }

    setBookingError('');
    setSelectedCabana(cell);
  };

  const handleBookingSubmit = async (payload: BookingPayload) => {
    if (!selectedCabana?.cabanaId) {
      return;
    }

    try {
      setIsSubmitting(true);
      setBookingError('');
      const result = await bookCabana(selectedCabana.cabanaId, payload);
      // Optimistically mark the cabana as booked before the re-fetch arrives
      const bookedId = selectedCabana.cabanaId;
      setMapData(prev => {
        if (!prev) return prev;
        return {
          ...prev,
          grid: prev.grid.map(row =>
            row.map(cell =>
              cell.cabanaId === bookedId ? { ...cell, available: false } : cell
            )
          ),
        };
      });
      setSelectedCabana(null);
      setConfirmationMessage(result.message);
      await loadMap();
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Booking failed.';
      setBookingError(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (error) {
    return (
      <main className="app-shell">
        <h1>Resort Cabana Map</h1>
        <div className="error-card" role="alert">
          <strong>Unable to load the map</strong>
          <p>{error}</p>
        </div>
      </main>
    );
  }

  if (!mapData) {
    return (
      <main className="app-shell">
        <h1>Resort Cabana Map</h1>
        <div className="loading-skeleton" aria-label="Loading resort map…">
          {Array.from({ length: 12 }, (_, r) => (
            <div key={r} className="skeleton-row">
              {Array.from({ length: 20 }, (_, c) => (
                <div key={c} className="skeleton-tile" />
              ))}
            </div>
          ))}
        </div>
      </main>
    );
  }

  return (
    <main className="app-shell">
      <h1>Resort Cabana Map</h1>
      {confirmationMessage ? (
        <Confirmation
          message={confirmationMessage}
          onClose={() => setConfirmationMessage('')}
        />
      ) : null}
      <ResortMap mapData={mapData} onCabanaClick={handleCabanaClick} />
      <MapLegend />
      {toast ? <div className="toast-notification" role="status">{toast}</div> : null}
      {selectedCabana?.cabanaId ? (
        <BookingModal
          cabanaId={selectedCabana.cabanaId}
          onSubmit={handleBookingSubmit}
          onClose={() => setSelectedCabana(null)}
          isSubmitting={isSubmitting}
          error={bookingError}
        />
      ) : null}
    </main>
  );
}
