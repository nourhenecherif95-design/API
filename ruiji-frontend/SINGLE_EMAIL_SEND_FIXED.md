# ✅ SINGLE EMAIL SEND FIXED!

**Problème:** Erreur 400 lors de l'envoi d'email simple (pas groupé)

---

## 🔧 Correction Appliquée

### Problème Trouvé:

Le backend utilise **`templateName`** mais le frontend envoyait **`templateId`** pour les emails simples aussi!

**Backend DTO (SendEmailDto):**
```typescript
class SendEmailDto {
  @IsString()
  templateName: string;  // ← Backend veut le NOM
  
  @IsEmail()
  to: string;  // ← Un seul email (pas tableau)
  
  @IsObject()
  variables?: Record<string, string>;
}
```

### Corrections Appliquées:

#### 1. Interface `SendEmailPayload` (`src/api/mailingApi.ts`)
```diff
export interface SendEmailPayload {
-  templateId?: string;
+  templateName?: string;  // Template name (required by backend)
  to: string[];
  ...
}
```

#### 2. Fonction `handleSendEmail` (`src/pages/MailingPage.tsx`)

**Avant:**
```typescript
const payload: any = {
  to: sendEmailForm.to.split(',').map(e => e.trim()).filter(Boolean), // ← Tableau
  subject: sendEmailForm.subject,
  body: sendEmailForm.body,
};

if (sendEmailForm.templateId) {
  payload.templateId = sendEmailForm.templateId;  // ❌ ID incorrect
}
```

**Après:**
```typescript
// Trouve le template sélectionné
let selectedTemplate;
if (sendEmailForm.templateId) {
  selectedTemplate = templates.find(t => t.id === sendEmailForm.templateId);
  
  if (!selectedTemplate) {
    toast({ title: 'Error', description: 'Selected template not found' });
    return;
  }
}

const payload: any = {
  to: sendEmailForm.to.split(',').map(e => e.trim()).filter(Boolean)[0], // ← Premier email seulement
  subject: sendEmailForm.subject,
  body: sendEmailForm.body,
};

// Utilise templateName au lieu de templateId
if (selectedTemplate) {
  payload.templateName = selectedTemplate.name;  // ✅ Nom correct
}
```

---

## 🚀 Comment Tester Maintenant

### Étape 1: Actualiser la Page
```
Appuyez sur F5 ou Ctrl+R
```

### Étape 2: Ouvrir Dialog "Send Email"
```
1. Allez dans Mailing
2. Cliquez ✉️ à côté d'un template
3. OU cliquez "Send Email" button
```

### Étape 3: Remplir Formulaire

**Option A: Avec Template**
```
To: john@example.com
Subject: Welcome! (ou laissé vide si template a subject)
Body: Hello John! (ou laissé vide si template a body)
Select Template: Welcome Email ← Choisissez un template
```

**Option B: Sans Template**
```
To: john@example.com
Subject: Welcome to Ruiji!
Body: Hello John, welcome aboard!
```

### Étape 4: Envoyer
```
Cliquez "Send Email"
```

### Étape 5: Vérifier Succès
**Messages attendus:**
- ✅ Toast vert: "Email sent successfully"
- ✅ Email apparaît dans historique
- ✅ Stats mises à jour

**Dans Console (F12):**
```javascript
📧 Sending email with: {
  to: "john@example.com",
  templateName: "Welcome Email",
  subject: "...",
  body: "..."
}
```

---

## 📊 Format des Champs

### Champ "To":
**Correct:**
```
single@email.com          ← Un seul email
email1@email.com,email2@email.com  ← Multiple (utilise premier)
```

**Incorrect:**
```
                         ← Vide
invalid-email             ← Pas de @
```

### Champ "CC" et "BCC":
**Correct:**
```
cc1@email.com,cc2@email.com
```

**Optionnel:** Peut être vide

---

## 🔍 Debugging si Erreur Persiste

### Dans Console (F12), cherchez:

**Log d'envoi:**
```javascript
📧 Sending email with: {...}
```

**Vérifiez:**
- ✅ `templateName` est présent (pas templateId)
- ✅ `to` est une chaîne (premier email)
- ✅ Si template sélectionné, il existe dans la liste

### Erreurs Possibles:

#### Erreur: "Selected template not found"
**Cause:** Template sélectionné n'existe plus

**Solution:**
```
1. Fermez dialog
2. Réouvrez
3. Resélectionnez template
```

#### Erreur: "Invalid email"
**Cause:** Email mal formaté

**Solution:**
```
Vérifiez format: email@domain.com
Doit contenir @ et domaine valide
```

#### Erreur: "Template variables mismatch"
**Cause:** Template a des variables non fournies

**Solution:**
```
1. Vérifiez variables du template
2. Fournissez valeurs dans body ou variables
```

---

## ✅ Différences: Single vs Bulk

### Single Email (✉️):
```typescript
{
  templateName: "Welcome Email",
  to: "john@example.com",  // ← Un seul
  subject: "...",
  body: "..."
}
```

### Bulk Email (✉️ avec multiple):
```typescript
{
  templateName: "Welcome Email",
  recipients: [            // ← Multiple recipients
    { email: "a@b.com", variables: {...} },
    { email: "c@d.com", variables: {...} }
  ]
}
```

---

## 🎯 Résumé

**Problème:** Backend voulait `templateName`, frontend envoyait `templateId`

**Solutions:**
1. ✅ Interface mise à jour: `templateId` → `templateName`
2. ✅ Code trouve template et utilise son nom
3. ✅ `to` converti en premier email (string)
4. ✅ Logs console ajoutés pour debug
5. ✅ Validation template ajouté

**Résultat:** L'envoi d'email simple devrait fonctionner maintenant! 🎉

---

## ✅ Checklist Finale

Avant de tester:

- [ ] Page actualisée (F5)
- [ ] Au moins un template créé
- [ ] Template a un nom unique
- [ ] Email destinataire valide (avec @)
- [ ] Console F12 ouverte pour logs
- [ ] Backend tourne (port 3000)

---

**Testez maintenant en actualisant la page (F5)!** 🚀

Envoyez un email simple à: `test@example.com`
