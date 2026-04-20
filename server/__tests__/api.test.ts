import request from 'supertest';
import { describe, it, expect, beforeEach } from 'vitest';
import { createApp } from '../src/app';

const TEST_MAP = [
  '.....',
  '.###.',
  '.#W#.',
  '.###.',
  '.....',
].join('\n');

const TEST_BOOKINGS = [
  { room: '101', guestName: 'Alice Smith' },
  { room: '102', guestName: 'Bob Jones' },
];

describe('API', () => {
  const cabanaId = '2-2';

  let app: ReturnType<typeof createApp>;

  beforeEach(() => {
    app = createApp({
      mapAscii: TEST_MAP,
      guestBookings: TEST_BOOKINGS,
      staticAssetsPath: process.cwd(),
    });
  });

  it('GET /api/map returns map payload', async () => {
    const response = await request(app).get('/api/map');

    expect(response.status).toBe(200);
    expect(response.body.rows).toBe(5);
    expect(response.body.cols).toBe(5);
    expect(Array.isArray(response.body.grid)).toBe(true);
    expect(Array.isArray(response.body.cabanas)).toBe(true);
    expect(response.body.cabanas.length).toBe(1);
  });

  it('GET /api/map includes resolved path tiles', async () => {
    const response = await request(app).get('/api/map');
    const pathCells = response.body.grid.flat().filter((cell: any) => cell.type === 'path');

    expect(pathCells.length).toBeGreaterThan(0);
    expect(pathCells[0]).toHaveProperty('pathVariant');
    expect(pathCells[0]).toHaveProperty('rotation');
  });

  it('POST /api/cabanas/:id/book books cabana for valid guest', async () => {
    const response = await request(app)
      .post(`/api/cabanas/${cabanaId}/book`)
      .send({ room: '101', guestName: 'Alice Smith' });

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
  });

  it('booking updates map availability immediately', async () => {
    await request(app)
      .post(`/api/cabanas/${cabanaId}/book`)
      .send({ room: '101', guestName: 'Alice Smith' });

    const mapResponse = await request(app).get('/api/map');
    const cabana = mapResponse.body.cabanas.find((c: any) => c.id === cabanaId);

    expect(cabana.available).toBe(false);
  });

  it('returns 400 for invalid room/name', async () => {
    const response = await request(app)
      .post(`/api/cabanas/${cabanaId}/book`)
      .send({ room: '101', guestName: 'Wrong Name' });

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
  });

  it('returns 409 for already booked cabana', async () => {
    await request(app)
      .post(`/api/cabanas/${cabanaId}/book`)
      .send({ room: '101', guestName: 'Alice Smith' });

    const response = await request(app)
      .post(`/api/cabanas/${cabanaId}/book`)
      .send({ room: '102', guestName: 'Bob Jones' });

    expect(response.status).toBe(409);
    expect(response.body.success).toBe(false);
  });

  it('returns 404 for non-existent cabana', async () => {
    const response = await request(app)
      .post('/api/cabanas/99-99/book')
      .send({ room: '101', guestName: 'Alice Smith' });

    expect(response.status).toBe(404);
    expect(response.body.success).toBe(false);
  });

  it('returns 400 when fields are missing', async () => {
    const response = await request(app)
      .post(`/api/cabanas/${cabanaId}/book`)
      .send({ room: '' });

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
  });
});
