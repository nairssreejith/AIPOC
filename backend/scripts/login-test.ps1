param(
    [string]$Email = "admin@gmail.com",
    [string]$Password = "password",
    [string]$BaseUrl = "http://localhost:5099"
)

$body = @{
    email = $Email
    password = $Password
} | ConvertTo-Json

$response = Invoke-RestMethod -Method Post -Uri "$BaseUrl/api/auth/login" -ContentType "application/json" -Body $body
$response | ConvertTo-Json -Depth 5
