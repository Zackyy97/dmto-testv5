# Mise en ligne de dmto.fr : OVH + Cloudflare + Resend

Ce guide explique comment passer le site de Vercel à Cloudflare, avec :

| Quoi | Où | Prix |
|---|---|---|
| Nom de domaine **dmto.fr** + boîte **contact@dmto.fr** (Zimbra Starter) | OVHcloud | ~6 € la 1re année, puis ~9,35 €/an |
| Hébergement du site | Cloudflare Workers | Gratuit |
| Envoi des formulaires (un seul e-mail, pièces jointes comprises) | Resend | Gratuit (100 e-mails/jour) |

Le code est **déjà prêt** dans ce dépôt :

- `functions/api/contact.js` : reçoit les formulaires (contact, devis, candidature) et envoie **un seul e-mail avec tous les fichiers joints** via Resend. Le bouton « Répondre » répond directement au client.
- `js/main.js` : le site demande à `/api/contact` s'il est prêt. **Si oui**, il l'utilise. **Sinon** (site encore sur Vercel, ou clés pas encore saisies), il continue avec l'ancien envoi (Google Drive + Web3Forms). Rien ne casse pendant la migration.
- `wrangler.jsonc`, `worker.js`, `.assetsignore`, `_headers` : la configuration Cloudflare (site + envoi des formulaires + cache).

Compte environ **1 heure**, plus l'attente des DNS (de quelques minutes à 24 h).

---

## Étape 1 — OVH : le nom de domaine et la boîte mail

1. Sur **ovhcloud.com**, cherche **dmto.fr** et commande-le **au nom de la société** (DMTO SARL, avec le SIREN).
2. Dans l'espace client OVH : **Web Cloud > E-mails**. Active la boîte **Zimbra Starter** incluse avec le domaine, et crée l'adresse **contact@dmto.fr** (choisis un mot de passe solide).
3. Vérifie que la boîte marche : connecte-toi au webmail Zimbra et envoie-toi un e-mail de test.
4. Va dans **Web Cloud > Noms de domaine > dmto.fr > Zone DNS**. Note (ou fais une capture de) toutes les lignes **MX** et **TXT**. Elles servent à faire marcher la boîte mail, il faudra les retrouver dans Cloudflare à l'étape 3.

## Étape 2 — Cloudflare : mettre le site en ligne

1. Crée un compte gratuit sur **dash.cloudflare.com**.
2. **Workers & Pages > Create > Import a repository** (Importer un dépôt). Autorise GitHub et choisis **Zackyy97/dmto-testv5**.
3. Écran « Set up your application » :
   - **Project name** : `dmto-testv5` (garde ce nom : il doit être le même que dans `wrangler.jsonc`)
   - **Build command** : *(laisser vide)*
   - **Deploy command** : `npx wrangler deploy` (déjà rempli, ne pas toucher)
   - **Preview command** : `npx wrangler preview` ou `npx wrangler versions upload` (déjà rempli, ne pas toucher)
4. Clique sur **Deploy**. Le site est en ligne sur une adresse en `dmto-testv5.….workers.dev`. Ouvre-la et vérifie les pages.

À partir de là, chaque envoi sur GitHub met le site à jour tout seul, comme avec Vercel.

*Le dépôt contient `wrangler.jsonc` et `worker.js` : c'est ce qui permet à Cloudflare de servir le site et de faire tourner l'envoi des formulaires. Le fichier `.assetsignore` empêche de publier les fichiers techniques.*

## Étape 3 — Relier dmto.fr à Cloudflare

1. Dans Cloudflare : **Ajouter un domaine** > `dmto.fr` > offre **Free**.
2. Cloudflare importe les lignes DNS d'OVH. **Compare avec ta capture de l'étape 1** : toutes les lignes **MX** et **TXT** d'OVH doivent être là, identiques. Ajoute celles qui manquent. *Sans elles, contact@dmto.fr ne recevra plus rien.*
3. Cloudflare te donne **2 serveurs DNS** (du type `xxx.ns.cloudflare.com`). Dans OVH : **Noms de domaine > dmto.fr > Serveurs DNS > Modifier**, et remplace par ces 2 serveurs.
4. Attends l'e-mail de Cloudflare « dmto.fr is now active » (quelques minutes à 24 h).
5. Dans **Workers & Pages > dmto-testv5 > Settings > Domains & Routes > Add > Custom domain**, ajoute **dmto.fr** puis **www.dmto.fr**.

## Étape 4 — Resend : l'envoi des formulaires

1. Crée un compte gratuit sur **resend.com**.
2. **Domains > Add Domain** > `dmto.fr`, région **Europe (eu-west-1)**.
3. Resend affiche des lignes DNS à ajouter (DKIM, SPF du sous-domaine d'envoi…). Si Resend propose de les ajouter **automatiquement dans Cloudflare**, accepte. Sinon, copie-les une par une dans **Cloudflare > dmto.fr > DNS**.
   *Ces lignes ne touchent pas aux lignes MX d'OVH : la boîte contact@dmto.fr continue de marcher.*
4. Attends que le domaine passe en **Verified** dans Resend.
5. **API Keys > Create API Key** : nom `site-dmto`, permission **Sending access**, domaine **dmto.fr**. Copie la clé (elle commence par `re_`). **Elle ne s'affiche qu'une fois.** Ne l'envoie à personne, ne la colle pas dans le code.

## Étape 5 — Donner les réglages au site

Dans Cloudflare : **Workers & Pages > dmto-testv5 > Settings > Variables and Secrets > Add**, ajoute :

| Nom | Type | Valeur |
|---|---|---|
| `RESEND_API_KEY` | **Secret** (chiffré) | la clé `re_…` de l'étape 4 |
| `MAIL_TO` | Texte | `contact@dmto.fr` |
| `MAIL_FROM` | Texte | `Site DMTO <site@dmto.fr>` |

`site@dmto.fr` n'a pas besoin d'exister comme boîte : il sert seulement d'expéditeur. Pour envoyer à plusieurs adresses, sépare-les par une virgule dans `MAIL_TO`.

Clique sur **Deploy** (ou **Save and deploy**) : Cloudflare applique les réglages tout de suite. Ils sont conservés à chaque mise à jour du site (`keep_vars` dans `wrangler.jsonc`).

## Étape 6 — Tester

1. Ouvre **https://dmto.fr/api/contact**. Tu dois voir `{"ready":true}`.
   (`{"ready":false}` = un des 3 réglages de l'étape 5 manque.)
2. Ouvre **https://dmto.fr/devis.html?test**, remplis le formulaire et joins **2 fichiers** (un PDF et une photo).
3. Dans contact@dmto.fr, tu dois recevoir **un seul e-mail** dont l'objet commence par **[TEST]**, avec **les 2 fichiers joints**. Regarde aussi les spams.
4. Clique sur **Répondre** : l'adresse du client doit se remplir toute seule.
5. Fais pareil avec **recrutement.html?test** (un CV en PDF).

En mode `?test`, si quelque chose échoue, la vraie raison technique s'affiche sous le message d'erreur.

## Étape 7 — Finir le passage

Quand les tests sont bons :

- Mettre partout l'adresse **dmto.fr** à la place de `dmto-testv5.vercel.app` (liens Google, partage, sitemap, robots.txt) et afficher **contact@dmto.fr** sur le site à la place de l'adresse iCloud.
- Retirer l'ancien envoi (Google Drive + Web3Forms) devenu inutile.
- Supprimer le projet sur Vercel.

---

### Limites à connaître

- **Fichiers** : 5 maximum (devis) ou 2 (candidature), **10 Mo au total**, formats PDF, JPG, PNG, WEBP, DOC, DOCX. Resend accepte jusqu'à 40 Mo par e-mail, donc on a de la marge.
- **Resend gratuit** : 100 e-mails par jour, 3 000 par mois.
- **Cloudflare gratuit** : largement suffisant pour un site comme celui-ci.

### En cas de problème

| Ce que tu vois | Cause probable |
|---|---|
| `/api/contact` affiche une page 404 | Le site n'est pas sur Cloudflare (encore sur Vercel ?), ou `worker.js` / `wrangler.jsonc` manquent. |
| `{"ready":false}` | Il manque `RESEND_API_KEY`, `MAIL_TO` ou `MAIL_FROM` dans Variables and Secrets. |
| Erreur « Resend 403 » en mode `?test` | Le domaine n'est pas encore « Verified » dans Resend, ou `MAIL_FROM` n'utilise pas `@dmto.fr`. |
| L'e-mail n'arrive pas | Regarde les spams, puis **Resend > Emails** pour voir s'il est parti. |
| contact@dmto.fr ne reçoit plus rien | Les lignes MX d'OVH manquent dans Cloudflare (étape 3). |

---

## Pour les moteurs de recherche et les agents IA

| Adresse | À quoi ça sert |
|---|---|
| `/llms.txt`, `/llms-full.txt` | Résumé et contenu complet du site pour les IA |
| `/openapi.json` | Spécification de l'API (OpenAPI 3.1) |
| `/api` | API JSON : entreprise, services, zone, recrutement, demandes de devis |
| `/mcp` | Serveur MCP (Claude, ChatGPT…) |
| `/a2a`, `/.well-known/agent-card.json` | Agent A2A et sa fiche |
| `js/webmcp.js` | Outils WebMCP dans le navigateur |

Les données (téléphone, horaires, services, zone) viennent de `functions/api/data.js`.
Si elles changent : modifier `data.js`, les pages HTML et `llms.txt` / `llms-full.txt`.
Les données structurées Google des pages sont générées à partir de `data.js`.

Limites : 5 envois par minute et par adresse IP (formulaires, API, MCP, A2A), réponse 429.
Stockage des clés d'idempotence : KV `dmto-idempotency` (24 h).
