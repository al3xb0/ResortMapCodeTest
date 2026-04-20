import { Router } from 'express';
import type { BookingResult } from '../types';

type BookingHandler = (cabanaId: string, room: string, guestName: string) => BookingResult;

function mapStatusCode(result: BookingResult): number {
  if (result.success) {
    return 200;
  }

  if (result.message.includes('not found')) {
    return 404;
  }

  if (result.message.includes('not available')) {
    return 409;
  }

  return 400;
}

export function createCabanaRouter(bookCabana: BookingHandler) {
  const router = Router();

  router.post('/:id/book', (req, res) => {
    const cabanaId = req.params.id;
    const room = String(req.body?.room ?? '');
    const guestName = String(req.body?.guestName ?? '');

    const result = bookCabana(cabanaId, room, guestName);
    res.status(mapStatusCode(result)).json(result);
  });

  return router;
}
