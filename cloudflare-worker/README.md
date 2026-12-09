# Cloudflare Worker pour l'Assistant NordSecours

Ce Worker protège votre clé API côté serveur (jamais visible dans le code client GitHub) et répond aux questions sur NordSecours.

1. Collez le contenu de `worker.js` dans votre Worker sur [dash.cloudflare.com](https://dash.cloudflare.com).
2. Dans **Settings → Variables and Secrets**, ajoutez le secret `AI_API_KEY` (votre clé Gemini ou OpenAI).
3. Renseignez l'URL `.workers.dev` obtenue dans `DEFAULT_CLOUDFLARE_WORKER_URL` dans `src/assistantKnowledge.js`.
