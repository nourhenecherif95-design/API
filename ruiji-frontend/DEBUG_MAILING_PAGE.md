# 🔍 DEBUG MAILING PAGE VIDE

**Problème:** La page Mailing ne s'affiche pas ou est vide

---

## 🧪 Diagnostic Étape par Étape

### Étape 1: Vérifier la Console du Navigateur

**IMPORTANT:** Ouvrez la console (F12) et regardez les erreurs!

1. **Ouvrez le navigateur** sur http://localhost:400X
2. **Appuyez sur F12** (Developer Tools)
3. **Allez dans l'onglet "Console"**
4. **Actualisez la page** (F5 ou Ctrl+R)
5. **Regardez les erreurs en rouge**

**Erreurs communes:**

#### ❌ Erreur: "Failed to fetch" ou "Network Error"
```
Cause: Backend pas démarré ou inaccessible
Solution: Vérifiez que le backend tourne sur port 3000
```

#### ❌ Erreur: "401 Unauthorized"
```
Cause: Token JWT manquant ou expiré
Solution: Reconnectez-vous avec admin@company.com / password123
```

#### ❌ Erreur: "404 Not Found"
```
Cause: API calls sans /api prefix
Solution: Redémarrez le frontend pour prendre en compte .env
```

#### ❌ Erreur: "CORS Error"
```
Cause: CORS mal configuré
Solution: Vérifiez main.ts du backend
```

---

## 🔧 Solutions Possibles

### Solution 1: Nettoyer les Processus Node.js

Il y a trop de processus Node.js qui tournent! Nettoyons-les:

```powershell
# Tuer TOUS les processus Node.js
taskkill /F /IM node.exe

# Attendre 5 secondes

# Redémarrer le backend
cd "c:\Users\tekniva\Documents\pfe ruiji\ruiji-backend"
npm run start:dev

# Dans un AUTRE terminal, redémarrer le frontend
cd "c:\Users\tekniva\Documents\pfe ruiji\ruiji-frontend"
npm run dev
```

### Solution 2: Vérifier que le Backend Tourne

Testez si le backend répond:

```powershell
curl http://localhost:3000/api/mailing/stats
```

**Si pas de réponse:**
```
❌ Backend pas démarré
✅ Solution: cd ruiji-backend; npm run start:dev
```

**Si réponse JSON:**
```
✅ Backend OK
```

### Solution 3: Vérifier Connexion MongoDB

Le backend peut échouer si MongoDB n'est pas connecté.

**Dans le terminal du backend, cherchez:**
```
✅ "MongooseModule connected"
❌ "MongoServerError: connect ECONNREFUSED"
```

**Si MongoDB pas connecté:**
```powershell
# Démarrer MongoDB (si local)
net start MongoDB

# Ou vérifiez votre connexion MongoDB
```

### Solution 4: Vider le Cache du Navigateur

Parfois le navigateur garde l'ancienne version:

```
1. Dans le navigateur: Ctrl+Shift+Suppr
2. Cochez "Images et fichiers en cache"
3. Cliquez "Effacer les données"
4. Actualisez la page (F5)
```

Ou utilisez la navigation privée:
```
Ctrl+Shift+N (Chrome/Edge)
Ctrl+Shift+P (Firefox)
```

---

## 📊 Checklist Complète

Cochez chaque point:

### Backend:
- [ ] Backend démarré (`npm run start:dev`)
- [ ] Port 3000 écoute (`netstat -ano | findstr :3000`)
- [ ] MongoDB connecté (logs backend montrent "connected")
- [ ] MailingModule importé (logs montrent "MailingModule dependencies initialized")
- [ ] CORS activé (main.ts a `app.enableCors()`)

### Frontend:
- [ ] Frontend démarré (`npm run dev`)
- [ ] Port note (ex: 4002)
- [ ] `.env` a `VITE_API_URL=http://localhost:3000/api`
- [ ] `authApi.ts` a `USE_MOCK = false`
- [ ] `mailingApi.ts` a `USE_MOCK = false`

### Navigateur:
- [ ] URL correcte (http://localhost:400X)
- [ ] Connecté avec admin@company.com / password123
- [ ] Console (F12) ouverte
- [ ] Pas d'erreurs en rouge dans Console
- [ ] Network tab montre requêtes vers localhost:3000

---

## 🎯 Test Rapide de Diagnostic

### Test A: Backend Répond-il?

```powershell
# Test direct
curl http://localhost:3000/api/mailing/stats
```

**Résultats possibles:**

✅ **JSON retourné:** Backend fonctionne  
❌ **Failed to fetch:** Backend pas démarré  
❌ **404:** Problème de routing (manque /api)  
❌ **401:** Problème d'authentification  

### Test B: Frontend Appelle-t-il la Bonne URL?

**Dans le navigateur (F12 → Network):**

1. Allez sur page Mailing
2. Onglet "Network" (Réseau)
3. Cherchez les requêtes
4. Cliquez sur une requête mailing
5. Regardez l'URL:

**Doit être:**
```
http://localhost:3000/api/mailing/stats ✅
```

**Pas:**
```
http://localhost:3000/mailing/stats ❌
```

### Test C: Authentification Fonctionne-t-elle?

**Dans Console (F12):**
```javascript
// Vérifiez si token existe
console.log(localStorage.getItem('tokens'));
```

**Si null:**
```
❌ Pas authentifié → Connectez-vous!
```

**Si objet JSON:**
```
✅ Token présent → Vérifiez qu'il n'est pas expiré
```

---

## 🔍 Erreurs Spécifiques et Solutions

### Erreur 1: Page Blanche / Vide

**Causes possibles:**
1. Erreur JavaScript dans React
2. Composant ne se monte pas
3. Données pas chargées

**Debug:**
```
1. F12 → Console
2. Cherchez erreurs rouges
3. Regardez l'onglet "Sources"
4. Mettez des breakpoints dans MailingPage.tsx
```

### Erreur 2: Loading Infini

**Symptômes:**
- Spinner tourne indéfiniment
- Message "Loading..."

**Causes:**
1. API calls échouent silencieusement
2. Promises jamais résolues
3. Erreurs non catchées

**Solution:**
```javascript
// Dans MailingPage.tsx, vérifiez fetchMailingData()
try {
  const [templates, history, stats] = await Promise.all([...]);
} catch (error) {
  console.error('Error:', error); // ← Doit afficher l'erreur
  toast({ title: 'Error', description: error.message });
}
```

### Erreur 3: "Cannot read property of undefined"

**Cause:** Données pas dans le bon format

**Solution:**
```javascript
// Dans MailingPage.tsx ligne 75-77:
setTemplates(templatesData.templates || []);  // ← Ajouter fallback
setHistory(historyData.history || []);
setStats(statsData || null);
```

---

## 🚀 Reset Complet (Solution Nucléaire)

Si rien ne marche, reset complet:

### Étape 1: Tout Tuer
```powershell
taskkill /F /IM node.exe
```

### Étape 2: Nettoyer Cache
```powershell
# Frontend
cd "c:\Users\tekniva\Documents\pfe ruiji\ruiji-frontend"
Remove-Item -Recurse -Force .vite

# Backend (optionnel)
cd "c:\Users\tekniva\Documents\pfe ruiji\ruiji-backend"
Remove-Item -Recurse -Force dist
```

### Étape 3: Redémarrer Backend
```powershell
cd "c:\Users\tekniva\Documents\pfe ruiji\ruiji-backend"
npm run start:dev
```

### Étape 4: Redémarrer Frontend
```powershell
cd "c:\Users\tekniva\Documents\pfe ruiji\ruiji-frontend"
npm run dev
```

### Étape 5: Test Final
```
1. Ouvrir http://localhost:400X
2. Login: admin@company.com / password123
3. Aller dans Mailing
4. Si erreurs → F12 Console
```

---

## 📞 Commandes Utiles

### Vérifier Ports:
```powershell
netstat -ano | findstr :3000  # Backend
netstat -ano | findstr :4000  # Frontend (ou 4001, 4002)
```

### Tester Endpoints:
```powershell
# Stats
curl http://localhost:3000/api/mailing/stats

# Templates
curl http://localhost:3000/api/mailing/templates

# History
curl http://localhost:3000/api/mailing/history?limit=10
```

### Logs Backend:
```
Cherchez dans terminal backend:
✅ "Nest application successfully started"
✅ "MailingController mapped routes"
❌ "Error: MongoServerError"
❌ "Error: listen EADDRINUSE"
```

---

## ✅ Signes que Ça Marche

### Dans Console Navigateur:
```
✓ Login successful
✓ Token received
✓ Stats loaded
✓ Templates loaded
✓ History loaded
```

### Dans Network Tab (F12):
```
GET /api/mailing/stats      200 OK
GET /api/mailing/templates  200 OK
GET /api/mailing/history    200 OK
```

### Dans UI:
```
✅ 4 cartes statistiques affichées
✅ Templates listée dans tableau
✅ Historique visible dans onglet History
✅ Boutons Send Email fonctionnent
```

---

## 🎯 PROCHAINE ACTION

**Dites-moi quelle erreur vous voyez dans F12 Console!**

Copiez-collez l'erreur exacte ici et je vous donnerai la solution précise!

Ou essayez le reset complet ci-dessus puis testez à nouveau!
