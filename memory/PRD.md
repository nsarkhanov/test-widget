# Smart Room Detail Page - PRD

## Original Problem Statement
Build an expanded Room Detail Page for enterprise smart room management. Compact tile-based layout where all devices fit in a single grid area. Dynamic sizing: fewer devices = bigger tiles, more = compact.

## Architecture
- Frontend: React 19 + Tailwind CSS + Shadcn UI
- Backend: FastAPI + MongoDB (Motor)
- Data: Mock/seeded for Room 6

## Device Limits Per Room
- Thermostats: max 4
- Windows: max 4
- Air Quality: max 2
- Person Detection: max 2
- Water Leak: max 2
- Noise: max 1

## What's Been Implemented (Apr 6, 2026)
- v2: Compact tile-based layout replacing sprawling full-page design
- Backend with arrays for all sensor types (occupancy_sensors, water_leak_sensors, air_quality_sensors)
- Dynamic DeviceGrid with responsive column logic based on device count
- Compact header with glassmorphism, quick stats, expandable alerts
- Thermostat tiles with slider, mode buttons, auto toggle
- Air quality tiles with bento metric grid
- Small sensor tiles: windows, water leak, occupancy, noise, booking
- System panels with tabbed Activity Logs + Automations
- All tests passing (Backend 100%, Frontend 100%)

## Prioritized Backlog
### P1 - Future
- Real-time WebSocket updates
- Historical data charts
- Multi-room overview page

### P2 - Nice to Have
- Dark mode toggle
- Push notifications
- Export logs to CSV
