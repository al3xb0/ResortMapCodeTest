export type TileType = 'empty' | 'cabana' | 'pool' | 'path' | 'chalet';

export type PathVariant = 'straight' | 'corner' | 'crossing' | 'split' | 'end';

export interface MapCell {
  type: TileType;
  row: number;
  col: number;
  pathVariant?: PathVariant;
  rotation?: number;
  cabanaId?: string;
  available?: boolean;
}

export interface ParsedMap {
  grid: MapCell[][];
  cabanas: CabanaInfo[];
  rows: number;
  cols: number;
}

export interface CabanaInfo {
  id: string;
  row: number;
  col: number;
  available: boolean;
}

export interface GuestBooking {
  room: string;
  guestName: string;
}

export interface BookingRequest {
  room: string;
  guestName: string;
}

export interface BookingResult {
  success: boolean;
  message: string;
}
