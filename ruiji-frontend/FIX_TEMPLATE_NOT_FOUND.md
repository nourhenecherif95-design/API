# 🔧 FIX: "Template Not Found" Error

**Problème:** Quand vous essayez d'envoyer un email groupé, erreur "Template not found"

---

## 🎯 Causes Possibles

### Cause 1: Templates Pas Encore Chargés ⏱️
**Le plus probable!** La page Mailing charge encore les données quand vous ouvrez le dialog.

**Solution:** Attendez 2-3 secondes que les templates se chargent complètement.

---

### Cause 2: Aucun Template Créé ❌
Vous n'avez aucun template dans la base de données.

**Solution:** Créez d'abord un template!

---

### Cause 3: Template ID Invalide 🔣
L'ID du template sélectionné ne correspond à rien.

**Solution:** Rafraîchissez la page et réessayez.

---

## ✅ Solution Étape par Étape

### Étape 1: Vérifier si Templates Existent

**Dans Console (F12), tapez:**
```javascript
// Vérifier templates chargés
console.log('Templates:', templates);
```

**Résultats:**

✅ **Tableau avec templates:**
```javascript
[
  {id: "abc123", name: "Welcome Email", ...},
  {id: "def456", name: "Newsletter", ...}
]
```
→ Templates existent, continuez ci-dessous.

❌ **Tableau vide:**
```javascript
[]
```
→ **Aucun template!** Créez-en un (voir Étape 2).

---

### Étape 2: Créer un Template (si nécessaire)

**Si aucun template:**

1. **Onglet "Templates"**
2. **Cliquez "Create Template"**
3. **Remplissez:**
   ```
   Name: Welcome Email
   Subject: Welcome {userName}!
   Body: Hello {userName}, welcome to our platform!
   Variables: userName, platform
   ```
4. **Cliquez "Create Template"**
5. **Attendez confirmation**

**Vérifiez dans Console:**
```javascript
console.log('Templates after create:', templates);
// Devrait montrer votre nouveau template
```

---

### Étape 3: Attendre Chargement Complet

**Important:** Après ouverture page Mailing:

1. **Attendez 2-3 secondes**
2. **Vérifiez loading a disparu**
3. **Puis cliquez ✉️ sur un template**

**Indices que c'est chargé:**
- ✅ Plus de spinner/loading
- ✅ Templates affichés dans tableau
- ✅ Stats cartes visibles

---

### Étape 4: Réessayer Envoi Groupé

Maintenant:

1. **Cliquez ✉️** à côté de votre template
2. **Sélectionnez template** dans dropdown
3. **Entrez recipients:**
   ```
   john@example.com,John,Premium
   sarah@example.com,Sarah,Basic
   ```
4. **Cliquez "Send Bulk Email"**

---

## 🔍 Debug Avancé

### Logs Console à Surveiller

**Quand vous cliquez ✉️:**
```javascript
✅ Found template: Welcome Email
📧 Sending bulk email with: {
  templateName: "Welcome Email",
  recipientsCount: 2,
  recipients: [...]
}
```

**Si erreur:**
```javascript
❌ Template not found! Available templates: [...]
```

### Que Signifient les Logs

**✅ "Found template: ..."**
→ Template trouvé, ça va marcher!

**❌ "Template not found"**
→ Template sélectionné n'existe pas dans la liste

**⚠️ "No templates available"**
→ Liste templates est vide, créez un template!

---

## 🚀 Solution Rapide (Sans Debug)

### Refresh + Attendre + Réessayer

```
1. Actualisez page (F5 ou Ctrl+R)
2. Attendez 5 secondes que tout charge
3. Vérifiez templates affichés dans tableau
4. Cliquez ✉️ sur un template
5. Envoyez email groupé
```

---

## 📝 Format Correct des Données

### Template Doit Avoir:

```json
{
  "id": "unique_id_here",
  "name": "Welcome Email",        // ← Important pour backend
  "subject": "Hello {userName}",
  "body": "Welcome message...",
  "variables": ["userName", "platform"]
}
```

### Recipients Format:

**Correct:**
```
email@domain.com,Nom,VariableValue
test@example.com,Test User,Premium
```

**Incorrect:**
```
test@example.com Test User Premium    // ← Pas d'espaces, utiliser virgules
@TestUser                              // ← Email invalide
```

---

## 💡 Astuces

### Astuce 1: Vérifier Avant Clic

Avant de cliquer ✉️, assurez-vous:
- ✅ Templates visibles dans tableau
- ✅ Au moins 1 template créé
- ✅ Page complètement chargée (plus de loading)

### Astuce 2: Utiliser Console

Gardez F12 ouvert pendant test:
```javascript
// Après clic ✉️, vérifiez:
console.log('Selected template ID:', bulkSendForm.templateId);
console.log('All templates:', templates);
console.log('Found?', templates.find(t => t.id === bulkSendForm.templateId));
```

### Astuce 3: Navigation Privée

Si problèmes persistent:
```
1. Ctrl + Shift + N (fenêtre privée)
2. http://localhost:4000
3. Connectez-vous
4. Allez dans Mailing
5. Attendez chargement complet
6. Testez envoi groupé
```

---

## ✅ Checklist Finale

Avant d'envoyer email groupé:

- [ ] Page Mailing complètement chargée
- [ ] Loading spinner disparu
- [ ] Au moins 1 template dans tableau
- [ ] Template a un nom valide
- [ ] Template ID correct
- [ ] Recipients format correct (un par ligne)
- [ ] Emails valides avec @
- [ ] Console F12 ouverte pour logs

---

## 🎯 Résumé

**Problème:** Template non trouvé car:
- Templates pas encore chargés (timing)
- Ou aucun template créé
- Ou ID incorrect

**Solutions:**
1. ✅ Attendre chargement complet (2-3 sec)
2. ✅ Créer au moins un template
3. ✅ Vérifier dans Console (F12)
4. ✅ Rafraîchir page si besoin

---

**Essayez maintenant:**
1. **F5** pour rafraîchir
2. **Attendez** chargement complet
3. **Créez template** si vide
4. **Réessayez** envoi groupé!

🚀
