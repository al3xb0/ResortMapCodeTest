import fs from 'node:fs';
import path from 'node:path';
import yargs from 'yargs';
import { hideBin } from 'yargs/helpers';
import { createApp } from './app';
import type { GuestBooking } from './types';

const argv = yargs(hideBin(process.argv))
  .option('map', {
    type: 'string',
    default: 'map.ascii',
    describe: 'Path to map ASCII file',
  })
  .option('bookings', {
    type: 'string',
    default: 'bookings.json',
    describe: 'Path to guest bookings JSON file',
  })
  .option('port', {
    type: 'number',
    default: 3001,
    describe: 'Backend server port',
  })
  .strict()
  .parseSync();

const mapPath = path.resolve(process.cwd(), argv.map);
const bookingsPath = path.resolve(process.cwd(), argv.bookings);
const assetsPath = path.resolve(process.cwd(), 'assets');

const mapAscii = fs.readFileSync(mapPath, 'utf-8');
const guestBookings = JSON.parse(fs.readFileSync(bookingsPath, 'utf-8')) as GuestBooking[];

const app = createApp({
  mapAscii,
  guestBookings,
  staticAssetsPath: assetsPath,
});

app.listen(argv.port, () => {
  console.log(`Server listening on http://localhost:${argv.port}`);
});
