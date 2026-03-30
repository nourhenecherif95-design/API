# 🚀 Démarrage Rapide - Frontend + Backend Connectés

## ✅ Configuration Actuelle

**Frontend:**
- ✅ `USE_MOCK = false` dans `mailingApi.ts`
- ✅ URL du backend: `http://localhost:3000`
- ✅ CORS configuré pour accepter le frontend
- ✅ Prêt à se connecter au backend!

**Backend:**
- ✅ `MailingModule` importé dans `AppModule`
- ✅ CORS activé pour `http://localhost:4000`
- ✅ Endpoints mailing prêts
- ✅ MongoDB connecté

---

## 🔥 Démarrer les Deux Serveurs

### Terminal 1: Backend

```powershell
cd "c:\Users\tekniva\Documents\pfe ruiji\ruiji-backend"
npm run start:dev
```

**Tu devrais voir:**
```
[Nest]  XXXXX  |  Application is running on: http://localhost:3000
```

### Terminal 2: Frontend

```powershell
cd "c:\Users\tekniva\Documents\pfe ruiji\ruiji-frontend"
npm run dev
```

**Tu devrais voir:**
```
VITE v5.4.19  ready in 793 ms
➜  Local:   http://localhost:4000/
```

---

## 🎯 Tester la Connexion

### Test 1: Statistics (GET)

Ouvre ton navigateur et teste:
```
http://localhost:3000/api/mailing/stats
```

**Si ça marche:** Tu verras un JSON avec les statistiques  
**Si erreur 404:** Le endpoint n'existe pas  
**Si erreur de connexion:** Le backend n'est pas démarré

### Test 2: Frontend

1. Ouvre **http://localhost:4000**
2. Connecte-toi (si nécessaire)
3. Va sur **Mailing** dans le sidebar
4. Regarde les **cartes de statistiques** en haut

**Si les stats s'affichent:** ✅ Ça marche!  
**Si erreur:** ❌ Voir section debugging ci-dessous

---

## 📧 Envoyer un Email (Test)

### Option 1: Via l'Interface

1. Clique sur **"Send Email"** (bouton en haut)
2. Remplis:
   - To: `test@example.com`
   - Subject: `Test de connexion`
   - Body: `Ceci est un test depuis le frontend`
3. Clique sur **"Send Email"**
4. Vérifie dans l'**Historique** si l'email apparaît!

### Option 2: Via PowerShell (Test direct)

```powershell
$body = @{
    to = @("test@example.com")
    subject = "Test API"
    body = "Test depuis PowerShell"
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:3000/api/mailing/send" `
    -Method POST `
    -Body $body `
    -ContentType "application/json"
```

---

## 🔍 Debugging

### ❌ Erreur: "Failed to fetch" ou "Network Error"

**Cause:** Backend pas démarré ou mauvaise URL

**Solution:**
1. Vérifie que le backend tourne: http://localhost:3000/api/mailing/stats
2. Vérifie `.env` dans le frontend:
   ```
   VITE_API_URL=http://localhost:3000
   ```

### ❌ Erreur: "CORS Error" dans la console

**Cause:** Problème de configuration CORS

**Solution:**
Le CORS est déjà bien configuré dans `src/main.ts` ligne 21-25:
```typescript
app.enableCors({
  origin: ['http://localhost:4000', 'http://localhost:4200', 'http://localhost:5173'],
  credentials: true,
});
```

### ❌ Erreur: "401 Unauthorized"

**Cause:** Token JWT expiré ou manquant

**Solution:**
1. Déconnecte-toi du frontend
2. Reconnecte-toi avec email/mot de passe
3. Ou utilise: `admin@netwatch.io` / `admin123`

### ❌ Erreur: "404 Not Found"

**Cause:** Endpoint n'existe pas

**Solution:**
Vérifie que `MailingModule` est dans `app.module.ts`:
```typescript
import { MailingModule } from './mailing/mailing.module';

@Module({
  imports: [
    // ...
    MailingModule,  // ← Cette ligne doit exister
  ],
})
```

### ❌ Erreur: MongoDB connection failed

**Cause:** MongoDB pas démarré

**Solution:**
```powershell
# Si tu utilises MongoDB local
mongod

# Ou vérifie le service MongoDB
```

---

## 📊 Vérifier que ça Marche

### Dans le Frontend (http://localhost:4000):

1. ✅ Les **statistiques** s'affichent (4 cartes en haut)
2. ✅ L'**historique** montre les emails envoyés
3. ✅ Envoyer un email **fonctionne**
4. ✅ L'historique **se met à jour** après envoi

### Dans le Terminal Backend:

Tu devrais voir les logs comme:
```
[GET] /api/mailing/stats
[POST] /api/mailing/send
[GET] /api/mailing/history
```

Chaque requête du frontend apparaît ici!

---

## 🎯 Checklist Finale

- [ ] Backend démarré (`npm run start:dev`)
- [ ] Frontend démarré (`npm run dev`)
- [ ] `USE_MOCK = false` dans `src/api/mailingApi.ts`
- [ ] MongoDB connecté
- [ ] http://localhost:3000/api/mailing/stats fonctionne
- [ ] http://localhost:4000 affiche les stats
- [ ] Un email test a été envoyé avec succès
- [ ] L'historique montre l'email envoyé

---

## 🔧 En cas de Problème

### Redémarrage complet:

```powershell
# 1. Tuer tous les serveurs Node
taskkill /F /IM node.exe

# 2. Redémarrer le backend
cd "c:\Users\tekniva\Documents\pfe ruiji\ruiji-backend"
npm run start:dev

# 3. Dans un autre terminal, redémarrer le frontend
cd "c:\Users\tekniva\Documents\pfe ruiji\ruiji-frontend"
npm run dev
```

### Nettoyer le cache:

```powershell
# Frontend
cd "c:\Users\tekniva\Documents\pfe ruiji\ruiji-frontend"
Remove-Item -Recurse -Force node_modules
npm install

# Backend (si nécessaire)
cd "c:\Users\tekniva\Documents\pfe ruiji\ruiji-backend"
Remove-Item -Recurse -Force node_modules
npm install
```

---

## 📞 Points Importants

1. **Les deux serveurs doivent tourner en même temps**
2. **Frontend:** port 4000
3. **Backend:** port 3000
4. **MongoDB:** doit être connecté
5. **Token JWT:** requis pour toutes les requêtes

---

## ✅ Résumé

**Pour connecter:**
1. Démarre le backend
2. Démarre le frontend
3. Va sur http://localhost:4000
4. Navigue vers Mailing
5. Profite! 🎉

**Tout est prêt!** La configuration est déjà faite, il suffit juste de démarrer les serveurs! 🚀
