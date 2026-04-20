import type {
  BookingResult,
  CabanaInfo,
  GuestBooking,
} from '../types';

export class BookingService {
  private readonly guests: GuestBooking[];
  private readonly cabanas: Map<string, CabanaInfo>;

  constructor(guests: GuestBooking[], cabanas: CabanaInfo[]) {
    this.guests = guests;
    this.cabanas = new Map(cabanas.map(c => [c.id, { ...c }]));
  }

  validateGuest(room: string, guestName: string): boolean {
    const normalizedRoom = room.trim();
    const normalizedName = guestName.trim().toLowerCase();

    if (!normalizedRoom || !normalizedName) {
      return false;
    }

    return this.guests.some(g => {
      return (
        g.room.trim() === normalizedRoom &&
        g.guestName.trim().toLowerCase() === normalizedName
      );
    });
  }

  bookCabana(cabanaId: string, room: string, guestName: string): BookingResult {
    const cabana = this.cabanas.get(cabanaId);

    if (!cabana) {
      return {
        success: false,
        message: 'Cabana not found.',
      };
    }

    if (!room.trim() || !guestName.trim()) {
      return {
        success: false,
        message: 'Room number and guest name are required.',
      };
    }

    if (!this.validateGuest(room, guestName)) {
      return {
        success: false,
        message: 'Invalid room number or guest name.',
      };
    }

    if (!cabana.available) {
      return {
        success: false,
        message: 'Cabana is not available.',
      };
    }

    cabana.available = false;

    return {
      success: true,
      message: `Cabana ${cabanaId} successfully booked.`,
    };
  }

  getCabanas(): CabanaInfo[] {
    return Array.from(this.cabanas.values()).map(c => ({ ...c }));
  }
}
