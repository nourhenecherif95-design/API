# 🔧 Comment Connecter Frontend et Backend (Mailing)

**Problème:** Le frontend utilise des données mock (fictives) au lieu de se connecter au vrai backend.

**Solution:** Changer la configuration pour connecter le frontend au backend NestJS.

---

## 📋 Étape 1: Vérifier que le Backend est en Marche

### Option A: Démarrer le Backend

Ouvre un **nouveau terminal** et tape:

```powershell
cd "c:\Users\tekniva\Documents\pfe ruiji\ruiji-backend"
npm run start:dev
```

Le backend va démarrer sur **http://localhost:3000**

Tu devrais voir:
```
[Nest]  XXXXX  |  Application is running on: http://localhost:3000
```

### Option B: Si le Backend est déjà en marche

Vérifie dans un autre terminal ou task manager si Node.js tourne sur le port 3000.

---

## 📋 Étape 2: Changer la Configuration Frontend

### Fichier à modifier: `src/api/mailingApi.ts`

**Actuellement:**
```typescript
const USE_MOCK = true;  // ❌ Utilise des fausses données
```

**Changer à:**
```typescript
const USE_MOCK = false;  // ✅ Utilise le vrai backend
```

### Fichier à modifier: `src/api/authApi.ts`

Si tu veux aussi connecter l'authentification:

**Actuellement:**
```typescript
const USE_MOCK = true;
```

**Changer à:**
```typescript
const USE_MOCK = false;
```

---

## 📋 Étape 3: Tester la Connexion

### Test 1: Vérifier les Statistics

1. Ouvre le frontend: http://localhost:4000
2. Va sur la page **Mailing**
3. Regarde les cartes de statistiques en haut
4. Si ça marche, tu verras les vraies données du backend!

### Test 2: Envoyer un Email

1. Clique sur **"Send Email"** dans le header
2. Remplis le formulaire:
   - To: `test@example.com`
   - Subject: `Test de connexion`
   - Body: `Ceci est un test`
3. Clique sur **"Send Email"**
4. Vérifie dans l'historique si l'email apparaît!

---

## 📋 Étape 4: Résoudre les Problèmes

### ❌ Erreur: "Backend not responding"

**Cause:** Le backend n'est pas démarré

**Solution:**
```powershell
cd "c:\Users\tekniva\Documents\pfe ruiji\ruiji-backend"
npm install
npm run start:dev
```

### ❌ Erreur: "CORS Error"

**Cause:** Le backend bloque les requêtes du frontend

**Solution:** Modifier `src/main.ts` dans le backend:

```typescript
app.enableCors({
  origin: 'http://localhost:4000',
  credentials: true,
});
```

### ❌ Erreur: "401 Unauthorized"

**Cause:** Problème d'authentification

**Solution:**
1. Déconnecte-toi du frontend
2. Reconnecte-toi avec tes identifiants
3. Ou vérifie que ton token JWT est valide

### ❌ Erreur: "Cannot POST /api/mailing/send"

**Cause:** Les endpoints mailing ne sont pas configurés dans le backend

**Solution:** Vérifie que `MailingModule` est importé dans `app.module.ts`:

```typescript
import { MailingModule } from './mailing/mailing.module';

@Module({
  imports: [
    // ... autres modules
    MailingModule,  // ← Ajouter cette ligne
  ],
})
export class AppModule {}
```

---

## 🔍 Debugging Commands

### Vérifier si le backend écoute sur le port 3000:

```powershell
netstat -ano | findstr :3000
```

### Tester l'endpoint directement:

```powershell
curl http://localhost:3000/api/mailing/stats
```

### Voir les logs du backend:

Regarde dans le terminal où le backend est lancé - tu verras toutes les requêtes!

---

## 📊 Endpoints à Tester

| Endpoint | URL | Méthode | Description |
|----------|-----|---------|-------------|
| Stats | `http://localhost:3000/api/mailing/stats` | GET | Statistiques |
| History | `http://localhost:3000/api/mailing/history?limit=10` | GET | Historique |
| Send | `http://localhost:3000/api/mailing/send` | POST | Envoyer email |
| Bulk | `http://localhost:3000/api/mailing/send/bulk` | POST | Envoi groupé |

---

## ✅ Checklist de Connexion

- [ ] Backend démarré sur le port 3000
- [ ] Frontend démarré sur le port 4000
- [ ] `USE_MOCK = false` dans `mailingApi.ts`
- [ ] `MailingModule` importé dans `app.module.ts`
- [ ] CORS configuré dans `main.ts`
- [ ] Base de données MongoDB connectée
- [ ] Testé avec curl ou Postman

---

## 🎯 Résumé Rapide

**Pour connecter frontend et backend:**

1. **Démarre le backend:**
   ```powershell
   cd ruiji-backend
   npm run start:dev
   ```

2. **Change le mode mock:**
   ```typescript
   // Dans src/api/mailingApi.ts
   const USE_MOCK = false;
   ```

3. **Teste:**
   - Ouvre http://localhost:4000
   - Va dans Mailing
   - Envoie un email!

---

## 🔧 Fichiers Importants

### Frontend:
- `src/api/mailingApi.ts` - API functions
- `src/api/axios.ts` - Configuration HTTP
- `.env` - URL du backend

### Backend:
- `src/mailing/mailing.controller.ts` - Endpoints
- `src/mailing/mailing.service.ts` - Logique métier
- `src/main.ts` - Configuration CORS
- `src/app.module.ts` - Import des modules

---

**Prochaine étape:** Suivre les étapes ci-dessus pour connecter! 🚀
