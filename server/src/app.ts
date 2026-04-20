import express from 'express';
import cors from 'cors';
import path from 'node:path';
import { parseMap } from './services/mapParser';
import { resolvePathTile } from './services/pathResolver';
import { BookingService } from './services/bookingService';
import { createMapRouter } from './routes/mapRoutes';
import { createCabanaRouter } from './routes/cabanaRoutes';
import type { GuestBooking, MapCell, ParsedMap } from './types';

interface AppOptions {
  mapAscii: string;
  guestBookings: GuestBooking[];
  staticAssetsPath: string;
}

function buildMapPayload(parsed: ParsedMap, bookingService: BookingService) {
  const typeGrid = parsed.grid.map(row => row.map(cell => cell.type));
  const cabanaLookup = new Map(bookingService.getCabanas().map(c => [c.id, c.available]));

  const grid: MapCell[][] = parsed.grid.map(row =>
    row.map(cell => {
      const nextCell: MapCell = { ...cell };

      if (nextCell.type === 'path') {
        const pathInfo = resolvePathTile(typeGrid, nextCell.row, nextCell.col);
        nextCell.pathVariant = pathInfo.variant;
        nextCell.rotation = pathInfo.rotation;
      }

      if (nextCell.type === 'cabana' && nextCell.cabanaId) {
        nextCell.available = cabanaLookup.get(nextCell.cabanaId) ?? true;
      }

      return nextCell;
    })
  );

  const cabanas = bookingService.getCabanas();

  return {
    rows: parsed.rows,
    cols: parsed.cols,
    grid,
    cabanas,
  };
}

export function createApp(options: AppOptions) {
  const parsedMap = parseMap(options.mapAscii);
  const bookingService = new BookingService(options.guestBookings, parsedMap.cabanas);

  const app = express();

  app.use(cors());
  app.use(express.json());
  app.use('/assets', express.static(options.staticAssetsPath));

  app.use(
    '/api/map',
    createMapRouter(() => buildMapPayload(parsedMap, bookingService))
  );

  app.use(
    '/api/cabanas',
    createCabanaRouter((cabanaId, room, guestName) =>
      bookingService.bookCabana(cabanaId, room, guestName)
    )
  );

  const clientDist = path.resolve(process.cwd(), 'client', 'dist');
  app.use(express.static(clientDist));

  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api/')) {
      next();
      return;
    }
    res.sendFile(path.join(clientDist, 'index.html'));
  });

  return app;
}
