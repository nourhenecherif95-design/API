# ============================================
# Test complet de l'API d'authentification NestJS
# ============================================

$baseUrl = "http://localhost:3000/api/auth"

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Test API d'authentification NestJS" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan

# ============================================
# 1. LOGIN (Admin)
# ============================================
Write-Host "`n[1/6] Login comme admin..." -ForegroundColor Yellow
try {
    $login = Invoke-RestMethod -Uri "$baseUrl/login" -Method POST `
        -ContentType "application/json" `
        -Body '{"email":"admin@test.com","password":"password123"}'
    
    Write-Host "✅ Connecté!" -ForegroundColor Green
    Write-Host "   Token: $($login.accessToken.Substring(0, 50))..." -ForegroundColor Gray
    Write-Host "   Role: $($login.user.role)" -ForegroundColor Gray
    $token = $login.accessToken
} catch {
    Write-Host "❌ Erreur de login: $_" -ForegroundColor Red
    exit
}

# ============================================
# 2. GET CURRENT USER (/me)
# ============================================
Write-Host "`n[2/6] Récupération de l'utilisateur courant (/me)..." -ForegroundColor Yellow
try {
    $me = Invoke-RestMethod -Uri "$baseUrl/me" -Method GET `
        -Headers @{Authorization="Bearer $token"}
    
    Write-Host "✅ Utilisateur récupéré!" -ForegroundColor Green
    Write-Host "   Nom: $($me.user.name)" -ForegroundColor Gray
    Write-Host "   Email: $($me.user.email)" -ForegroundColor Gray
    Write-Host "   Role: $($me.user.role)" -ForegroundColor Gray
} catch {
    Write-Host "❌ Erreur: $_" -ForegroundColor Red
}

# ============================================
# 3. CREATE TECHNICIAN
# ============================================
Write-Host "`n[3/6] Création d'un technicien..." -ForegroundColor Yellow
try {
    $tech = Invoke-RestMethod -Uri "$baseUrl/users" -Method POST `
        -Headers @{Authorization="Bearer $token"; "Content-Type"="application/json"} `
        -Body '{"name":"Technician Test","email":"technician@test.com","password":"password123","role":"TECHNICIAN"}'
    
    Write-Host "✅ Technicien créé!" -ForegroundColor Green
    Write-Host "   Message: $($tech.message)" -ForegroundColor Gray
} catch {
    if ($_.Exception.Response.StatusCode -eq 409) {
        Write-Host "⚠️  Le technicien existe déjà" -ForegroundColor Yellow
    } else {
        Write-Host "❌ Erreur: $_" -ForegroundColor Red
    }
}

# ============================================
# 4. CREATE MANAGER
# ============================================
Write-Host "`n[4/6] Création d'un manager..." -ForegroundColor Yellow
try {
    $manager = Invoke-RestMethod -Uri "$baseUrl/users" -Method POST `
        -Headers @{Authorization="Bearer $token"; "Content-Type"="application/json"} `
        -Body '{"name":"Manager Test","email":"manager@test.com","password":"password123","role":"MANAGER"}'
    
    Write-Host "✅ Manager créé!" -ForegroundColor Green
    Write-Host "   Message: $($manager.message)" -ForegroundColor Gray
} catch {
    if ($_.Exception.Response.StatusCode -eq 409) {
        Write-Host "⚠️  Le manager existe déjà" -ForegroundColor Yellow
    } else {
        Write-Host "❌ Erreur: $_" -ForegroundColor Red
    }
}

# ============================================
# 5. GET ALL USERS
# ============================================
Write-Host "`n[5/6] Liste de tous les utilisateurs..." -ForegroundColor Yellow
try {
    $users = Invoke-RestMethod -Uri "$baseUrl/users" -Method GET `
        -Headers @{Authorization="Bearer $token"}
    
    Write-Host "✅ $($users.users.Count) utilisateurs trouvés:" -ForegroundColor Green
    foreach ($user in $users.users) {
        Write-Host "   - $($user.name) ($($user.role))" -ForegroundColor Gray
    }
} catch {
    Write-Host "❌ Erreur: $_" -ForegroundColor Red
}

# ============================================
# 6. REFRESH TOKEN
# ============================================
Write-Host "`n[6/6] Test du refresh token..." -ForegroundColor Yellow
try {
    $refresh = Invoke-RestMethod -Uri "$baseUrl/refresh" -Method POST `
        -ContentType "application/json" `
        -Body "{`"refreshToken`":`"$($login.refreshToken)`"}"
    
    Write-Host "✅ Token rafraîchi!" -ForegroundColor Green
    Write-Host "   Nouveau token: $($refresh.accessToken.Substring(0, 50))..." -ForegroundColor Gray
} catch {
    Write-Host "❌ Erreur: $_" -ForegroundColor Red
}

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "  Tests terminés!" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
