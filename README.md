# NordSecours — Hackstead: Winterfest

Bilingual (**English default + French**) all-in-one winter emergency services platform designed to help **individuals, communities, and first responders** prepare for, manage, and respond to winter emergencies.

## Key Features

- **Bilingual EN / FR (`EN` default)**: Instant language toggle in the header (`EN / FR`), including all checklists, first aid protocols, map markers, mutual aid posts, and responder HQ.
- **Country Identification & Local Emergency Numbers**: Auto-detects country via browser locale/timezone or GPS (`CA`, `US`, `FR`, `BE`, `CH`, `GB`, `INTL`) and adapts local emergency numbers (`911`, `112`, `15`, `18`, `999`, `211`, `811`, `144`, `1414`...) as well as temperature units (`°F` / `°C`).
- **Interactive Tactical Map**: Locate heated shelters with live occupancy, report black ice / blocked roads / power outages / isolated neighbors, toggle snow/ice radar, pan & zoom. Works 100% offline.
- **Preparedness & First Aid**: Interactive 72h winter checklists (home, car, go-bag), real-time wind chill risk calculator, and offline first-aid protocols (hypothermia, frostbite, CO poisoning, vehicle stranded in snow).
- **Community Mutual Aid**: Post urgent requests or offers (snow clearing, generators, 4x4 rides) and match volunteers.
- **First Responders HQ**: Priority-sorted dispatch queue, unit assignment, shelter capacity tracking, and official alert banner broadcasting.
- **Emergency SOS**: Country-aware direct call/SMS numbers, offline medical ID card, and GPS SOS message generator.

## Run Locally

With Python 3 (zero Node.js or external dependencies required):

```bash
cd B:\nordsecours-winterfest
python server.py
```

Then open `http://127.0.0.1:8000` in your browser.
