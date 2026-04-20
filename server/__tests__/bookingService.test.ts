import { describe, it, expect, beforeEach } from 'vitest';
import { BookingService } from '../src/services/bookingService';
import type { GuestBooking, CabanaInfo } from '../src/types';

const GUESTS: GuestBooking[] = [
  { room: '101', guestName: 'Alice Smith' },
  { room: '102', guestName: 'Bob Jones' },
  { room: '103', guestName: 'Carol White' },
];

const CABANAS: CabanaInfo[] = [
  { id: '11-3', row: 11, col: 3, available: true },
  { id: '11-4', row: 11, col: 4, available: true },
  { id: '11-5', row: 11, col: 5, available: true },
];

describe('BookingService', () => {
  let service: BookingService;

  beforeEach(() => {
    service = new BookingService(GUESTS, CABANAS);
  });

  describe('validateGuest', () => {
    it('returns true for valid room + name combo', () => {
      expect(service.validateGuest('101', 'Alice Smith')).toBe(true);
    });

    it('returns false for wrong name', () => {
      expect(service.validateGuest('101', 'Wrong Name')).toBe(false);
    });

    it('returns false for wrong room', () => {
      expect(service.validateGuest('999', 'Alice Smith')).toBe(false);
    });

    it('returns false for mismatched room and name', () => {
      expect(service.validateGuest('101', 'Bob Jones')).toBe(false);
    });

    it('is case-insensitive on guest name', () => {
      expect(service.validateGuest('101', 'alice smith')).toBe(true);
      expect(service.validateGuest('101', 'ALICE SMITH')).toBe(true);
    });

    it('trims whitespace from inputs', () => {
      expect(service.validateGuest(' 101 ', '  Alice Smith  ')).toBe(true);
    });
  });

  describe('bookCabana', () => {
    it('books an available cabana with valid guest', () => {
      const result = service.bookCabana('11-3', '101', 'Alice Smith');
      expect(result.success).toBe(true);
      expect(result.message).toContain('booked');
    });

    it('marks cabana as unavailable after booking', () => {
      service.bookCabana('11-3', '101', 'Alice Smith');
      const cabanas = service.getCabanas();
      const booked = cabanas.find(c => c.id === '11-3');
      expect(booked?.available).toBe(false);
    });

    it('rejects booking for non-existent cabana', () => {
      const result = service.bookCabana('99-99', '101', 'Alice Smith');
      expect(result.success).toBe(false);
      expect(result.message).toContain('not found');
    });

    it('rejects booking for already booked cabana', () => {
      service.bookCabana('11-3', '101', 'Alice Smith');
      const result = service.bookCabana('11-3', '102', 'Bob Jones');
      expect(result.success).toBe(false);
      expect(result.message).toContain('not available');
    });

    it('rejects booking with invalid guest credentials', () => {
      const result = service.bookCabana('11-3', '101', 'Wrong Name');
      expect(result.success).toBe(false);
      expect(result.message).toContain('Invalid');
    });

    it('rejects booking with missing room', () => {
      const result = service.bookCabana('11-3', '', 'Alice Smith');
      expect(result.success).toBe(false);
    });

    it('rejects booking with missing name', () => {
      const result = service.bookCabana('11-3', '101', '');
      expect(result.success).toBe(false);
    });

    it('allows different guests to book different cabanas', () => {
      const r1 = service.bookCabana('11-3', '101', 'Alice Smith');
      const r2 = service.bookCabana('11-4', '102', 'Bob Jones');
      expect(r1.success).toBe(true);
      expect(r2.success).toBe(true);
    });
  });

  describe('getCabanas', () => {
    it('returns all cabanas with availability status', () => {
      const cabanas = service.getCabanas();
      expect(cabanas.length).toBe(3);
      expect(cabanas.every(c => c.available === true)).toBe(true);
    });

    it('reflects booked status after booking', () => {
      service.bookCabana('11-3', '101', 'Alice Smith');
      const cabanas = service.getCabanas();
      expect(cabanas.find(c => c.id === '11-3')?.available).toBe(false);
      expect(cabanas.find(c => c.id === '11-4')?.available).toBe(true);
    });
  });
});
