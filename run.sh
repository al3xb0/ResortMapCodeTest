#!/usr/bin/env sh
set -eu

MAP_ARG="map.ascii"
BOOKINGS_ARG="bookings.json"

while [ "$#" -gt 0 ]; do
  case "$1" in
    --map)
      MAP_ARG="$2"
      shift 2
      ;;
    --bookings)
      BOOKINGS_ARG="$2"
      shift 2
      ;;
    *)
      shift
      ;;
  esac
done

npm install
npm start -- --map "$MAP_ARG" --bookings "$BOOKINGS_ARG"
