# NAVORA — Unified Navigation & Campus Guide

NAVORA brings the two original projects together as one website:
- **NAVORA navigation:** browser location permission, place search, interactive OpenStreetMap, route planning, live location tracking and saved places.
- **CampusGuide:** campus place search, category shortcuts, sample indoor directions with a step-free option, sample student timetable and visitor shortcuts.

## Requirements
- Python 3.10 or newer
- Node.js and npm
- Internet access for place search, map tiles and public route services

## Run locally on Windows (VS Code)

### 1. Start the backend
Open a terminal at the project root:

```powershell
cd backend
py -m venv venv
.\venv\Scripts\python.exe -m pip install -r requirements.txt
Copy-Item .env.example .env
.\venv\Scripts\python.exe app.py
```

The API runs at `http://127.0.0.1:5000`. Check `http://127.0.0.1:5000/api/health`.

### 2. Start the frontend
Open a second VS Code terminal at the project root:

```powershell
cd frontend
npm.cmd install
npm.cmd run dev
```

Open the Vite URL printed in the terminal, normally `http://localhost:5173/`.

Keep both terminals running. The frontend uses the backend for geocoding and route requests.

## Notes and limitations
- Allow location access in the browser to use current-location and live-navigation features. Geolocation works on `localhost` and secure HTTPS sites.
- Global place search uses OpenStreetMap Nominatim. The interactive map uses OpenStreetMap tiles. Global route calculation currently supports **driving only** through the configured public OSRM endpoint. Walking and cycling are not enabled by this backend provider.
- Campus indoor directions use a small illustrative campus graph and approximate walking minutes. Campus place names, rooms, graph connections and timetable entries are sample data, not verified campus information. Update `frontend/src/data/campus.json` and the graph in `frontend/src/CampusHub.jsx` before using it for a real institution.
- The indoor campus route is a separate sample wayfinding feature; it is not GPS positioning and is not drawn over the global map.
- Public geocoding and routing services have usage limits and may occasionally be unavailable. Do not send excessive automated requests.
