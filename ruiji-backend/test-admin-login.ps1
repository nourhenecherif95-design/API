# Test admin login with different passwords
$baseUrl = "http://localhost:3000/api"

$passwords = @("password123", "admin123", "company123", "admin")

Write-Host "Testing admin login with different passwords..." -ForegroundColor Green

foreach ($password in $passwords) {
    Write-Host "`nTrying password: $password" -ForegroundColor Yellow
    
    $loginData = @{
        email = "admin@company.com"
        password = $password
    } | ConvertTo-Json

    try {
        $response = Invoke-RestMethod -Uri "$baseUrl/auth/login" -Method POST -Body $loginData -ContentType "application/json"
        Write-Host "✅ SUCCESS! Password '$password' works!" -ForegroundColor Green
        Write-Host "Token: $($response.accessToken.Substring(0, 30))..." -ForegroundColor Cyan
        Write-Host "User ID: $($response.user._id)" -ForegroundColor Cyan
        Write-Host "Role: $($response.user.role)" -ForegroundColor Cyan
        break
    } catch {
        Write-Host "❌ Failed with password '$password'" -ForegroundColor Red
    }
}Swagger docs available at: http://localhost:3000/api/docs
^CPS C:\Users\tekniva\Documents\pfe ruiji\ruiji-backend> websocket-test.html
websocket-test.html : Le terme «websocket-test.html» n'est pas reconnu comme nom d'applet de commande, fonction, 
fichier de script ou programme exécutable. Vérifiez l'orthographe du nom, ou si un chemin d'accès existe, vérifiez 
que le chemin d'accès est correct et réessayez.
Au caractère Ligne:1 : 1
+ websocket-test.html
+ ~~~~~~~~~~~~~~~~~~~
    + CategoryInfo          : ObjectNotFound: (websocket-test.html:String) [], CommandNotFoundException
    + FullyQualifiedErrorId : CommandNotFoundException


Suggestion [3,General]: La commande websocket-test.html est introuvable, mais elle existe à l''emplacement actuel. Par défaut, Windows PowerShell ne charge aucune commande à partir de l''emplacement actuel. Si vous approuvez cette commande, tapez « .\websocket-test.html » à la place. Pour en savoir plus, voir "get-help about_Command_Precedence".