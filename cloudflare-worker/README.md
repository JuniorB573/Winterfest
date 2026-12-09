# Cloudflare Worker pour l'Assistant NordSecours

Ce Worker protège votre clé API côté serveur (jamais visible dans le code client GitHub) et répond aux questions sur NordSecours.

## Déploiement en 3 commandes

```bash
cd cloudflare-worker
npx wrangler login
npx wrangler secret put AI_API_KEY
npx wrangler deploy
```

Une fois déployé, Cloudflare affiche votre URL (ex : `https://nordsecours-ai.<votre-sous-domaine>.workers.dev`).

1. Vous pouvez coller cette URL dans l'icône `⚙️` du robot flottant dans l'application, **ou**
2. La renseigner dans `DEFAULT_CLOUDFLARE_WORKER_URL` dans `src/assistantKnowledge.js` pour qu'elle soit active pour tous vos utilisateurs.
