import type { BookingPayload, BookingResult, MapResponse } from './types';

export async function fetchMap(): Promise<MapResponse> {
  const response = await fetch('/api/map');
  if (!response.ok) {
    throw new Error('Failed to load map.');
  }
  return response.json() as Promise<MapResponse>;
}

export async function bookCabana(
  cabanaId: string,
  payload: BookingPayload
): Promise<BookingResult> {
  const response = await fetch(`/api/cabanas/${cabanaId}/book`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  const result = (await response.json()) as BookingResult;

  if (!response.ok) {
    throw new Error(result.message || 'Booking failed.');
  }

  return result;
}
