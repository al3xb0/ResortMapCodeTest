import { Router } from 'express';

type MapPayloadGetter = () => unknown;

export function createMapRouter(getMapPayload: MapPayloadGetter) {
  const router = Router();

  router.get('/', (_req, res) => {
    res.status(200).json(getMapPayload());
  });

  return router;
}
