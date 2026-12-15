# NordSecours — Hackstead: Winterfest

Adaptable, real-time, and offline-ready winter emergency platform built to help **individuals, communities, and first responders** prepare for, manage, and respond to winter emergencies.

## Key Features

- **Live Real-World Map + Offline Tactical Fallback**: Uses **OpenStreetMap (Leaflet)** with dark Polar Night tiles when online, and automatically falls back to an interactive **SVG Tactical Map** when offline.
- **Worldwide City & Country Adaptation**: Search any city globally (Open-Meteo Geocoding) or pick/auto-detect countries (`CA`, `US`, `GB`, `FR`, `BE`, `CH`, `INTL`) to adapt map coordinates, local emergency hotlines (`911`, `112`, `15`, `18`, `999`, `144`, `1414`), and temperature units (`°F` / `°C`).
- **Country-Matched Regional Languages**: Automatically selects the country's default regional language while letting users switch anytime across `en-CA`, `fr-CA`, `en-US`, `en-GB`, `fr-FR`, `fr-BE`, `nl-BE`, `de-CH`, `fr-CH`, and `it-CH`.
- **Live Weather + Precision Controls**: Automatically syncs live temperature and wind speed via Open-Meteo (no key needed), with manual sliders and `−1` / `+1` step buttons for wind-chill simulation and shelter headcount.
- **Real Data First**: Starts with zero fictional incidents, shelters, teams, or alerts — every pin, shelter capacity, team, and mutual-aid post comes from real user or responder input.
- **Shared Multi-User Sync & Server Auth**: Citizens and responders share live reports, shelters, mutual aid, and official alerts across devices via Cloudflare Workers + Cloudflare KV (`cloudflare-worker/`), with server-side responder authentication (`RESPONDER_CODE` secret + HMAC-SHA256 tokens) and local Python (`server.py`) fallback.
- **Anti-Abuse Verification & Responder Lock**: 1 confirmation/flag limit per device, community/responder trust badges, smartphone-ready responsive layout, PWA offline caching (`sw.js`), and server-verified Responders HQ access control.
- **Floating AI Guide & Voice Readout**: Floating 🤖 assistant pre-trained on all NordSecours features (works offline with clickable FAQ chips and built-in voice readout), plus `🔊 Listen` controls across alerts, map reports, wind chill, first aid, mutual aid, and SOS.
- **Preparedness, Mutual Aid & SOS**: 72h survival checklists, offline first-aid protocols, community neighbor matching, priority dispatch HQ, and country-aware SOS modal.

## Run Locally

```bash
cd B:\nordsecours-winterfest
python server.py
```

Open `http://127.0.0.1:8000` in your browser.
