# ✅ BULK EMAIL ERROR FIXED!

**Problème:** Erreur 400 (Bad Request) lors de l'envoi d'email groupé

---

## 🔧 Ce Qui a Été Corrigé

### Problème Trouvé:

Le backend attend **`templateName`** (le NOM du template) mais le frontend envoyait **`templateId`**.

**Backend DTO (SendBulkEmailDto):**
```typescript
class SendBulkEmailDto {
  @IsString()
  templateName: string;  // ← Backend veut le NOM
  
  @IsArray()
  recipients: RecipientDto[];
}
```

**Avant (Frontend):**
```typescript
await mailingApi.sendBulkEmail({
  templateId: "691b86b8ce90133a896036f2",  // ❌ ID incorrect
  recipients: [...]
});
```

**Après (Frontend):**
```typescript
const selectedTemplate = templates.find(t => t.id === bulkSendForm.templateId);

await mailingApi.sendBulkEmail({
  templateName: selectedTemplate.name,  // ✅ Nom correct
  recipients: [...]
});
```

---

## 📝 Fichiers Modifiés

### 1. `src/api/mailingApi.ts`
**Ligne 43-49:** Interface `BulkSendPayload` mise à jour
```diff
export interface BulkSendPayload {
-  templateId: string;
+  templateName: string;  // Template name (required by backend)
  recipients: {
    email: string;
    variables?: Record<string, any>;
  }[];
}
```

### 2. `src/pages/MailingPage.tsx`
**Lignes 228-280:** Fonction `handleBulkSend` corrigée

Ajouts:
- ✅ Recherche le template sélectionné pour obtenir son nom
- ✅ Vérifie que le template existe
- ✅ Utilise `templateName` au lieu de `templateId`
- ✅ Log console pour debug

---

## 🚀 Comment Tester Maintenant

### Étape 1: Actualiser la Page
```
Appuyez sur F5 ou Ctrl+R
```

### Étape 2: Créer un Template (si pas encore fait)
```
1. Onglet "Templates"
2. "Create Template"
3. Remplissez:
   - Name: Welcome Email
   - Subject: Welcome {userName}!
   - Body: Hello {userName}, welcome to {platform}!
   - Variables: userName, platform
4. Cliquez "Create Template"
```

### Étape 3: Envoyer Email Groupé
```
1. Cliquez l'icône ✉️ à côté du template créé
2. Dans le dialog "Bulk Send Email":
   - Select Template: Choisissez votre template
   - Recipients: Entrez plusieurs emails
     ```
     john@example.com,John,Premium
     sarah@example.com,Sarah,Basic
     mike@example.com,Mike,Free
     ```
3. Cliquez "Send Bulk Email"
```

### Étape 4: Vérifier Succès
**Messages attendus:**
- ✅ Toast vert: "Bulk email sent to X recipients"
- ✅ L'email apparaît dans l'historique
- ✅ Stats mises à jour

**Dans Console (F12):**
```
📧 Sending bulk email with: {
  templateName: "Welcome Email",
  recipients: [...]
}
```

---

## 🔍 Format des Recipients

### Format Correct:
```
email,name,variable_value
john@example.com,John,Premium
sarah@example.com,Sarah,Basic
```

### Options:

**Juste email:**
```
test@example.com
```

**Email + nom:**
```
test@example.com,Test User
```

**Email + nom + variable:**
```
test@example.com,Test User,Premium
```

**Multiple lignes:**
```
alice@example.com,Alice,CEO
bob@example.com,Bob,CTO
charlie@example.com,Charlie,CFO
```

---

## 🐛 Debugging si Erreur Persiste

### Dans Console (F12), cherchez:

**Log d'envoi:**
```
📧 Sending bulk email with: {...}
```

**Vérifiez:**
- ✅ `templateName` est présent (pas templateId)
- ✅ `recipients` est un tableau avec emails valides
- ✅ Chaque recipient a un email valide

### Erreurs Possibles:

#### Erreur: "Template not found"
**Cause:** Template sélectionné n'existe plus

**Solution:**
```
1. Fermez le dialog Bulk Send
2. Réouvrez-le
3. Resélectionnez le template
```

#### Erreur: "Invalid email"
**Cause:** Email mal formaté dans la liste

**Solution:**
```
Vérifiez format: email@domain.com
Pas d'espaces, doit contenir @
```

#### Erreur: "Template variables mismatch"
**Cause:** Template a des variables non fournies

**Solution:**
```
1. Vérifiez variables du template
2. Fournissez valeurs dans recipients
   Ex: {userName, platform} → inclure les deux
```

---

## ✅ Checklist Finale

Avant de tester:

- [ ] Page actualisée (F5)
- [ ] Au moins un template créé
- [ ] Template a un nom unique
- [ ] Recipients format correct (un par ligne)
- [ ] Emails valides avec @
- [ ] Console F12 ouverte pour logs

---

## 🎯 Résumé

**Problème:** Backend voulait `templateName`, frontend envoyait `templateId`

**Solution:** 
1. ✅ Interface mise à jour: `templateId` → `templateName`
2. ✅ Code trouve le template et utilise son nom
3. ✅ Logs ajoutés pour debug

**Résultat:** L'envoi groupé devrait fonctionner maintenant! 🎉

---

**Testez maintenant en actualisant la page (F5)!** 🚀
