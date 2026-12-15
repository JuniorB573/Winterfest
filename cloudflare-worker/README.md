# Cloudflare Worker pour NordSecours (Sync multi-utilisateurs + Secouristes + IA)

Ce Worker assure :
- **Synchronisation partagée entre tous les utilisateurs** via **Cloudflare KV** (`NORDSECOURS_KV`).
- **Authentification secouriste côté serveur** via un secret Cloudflare (`RESPONDER_CODE`) + jetons signés HMAC-SHA256.
- **Assistant IA** via `GEMINI_API_KEY`.

## Configuration sur Cloudflare Dashboard

1. **Code du Worker** : collez [worker.js](./worker.js) dans **Workers & Pages → votre Worker → `</> Edit code` → Deploy**.
2. **Base partagée (KV gratuit)** :
   - Dans le menu Cloudflare à gauche : **Storage & Databases → KV** → **Create a namespace** (ex. `nordsecours-state`).
   - Retournez sur votre Worker → **Settings → Bindings → + Add → KV namespace** :
     - **Variable name** : `NORDSECOURS_KV`
     - **KV namespace** : sélectionnez `nordsecours-state`
3. **Code secret Secouristes** :
   - Dans **Settings → Variables and Secrets → + Add** :
     - **Type** : `Secret`
     - **Key** : `RESPONDER_CODE`
     - **Value** : choisissez votre code secret secouriste (jamais visible dans le code GitHub).
4. Cliquez sur **Deploy** pour activer les changements.
