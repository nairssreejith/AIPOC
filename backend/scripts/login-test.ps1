param(
    [string]$Email = "admin@gmail.com",
    [string]$Password,
    [string]$BaseUrl = "http://localhost:5099"
)

if (-not $PSBoundParameters.ContainsKey('Password')) {
    $securePassword = Read-Host -Prompt "Enter password" -AsSecureString
    $Password = [System.Net.NetworkCredential]::new("", $securePassword).Password
}

$body = @{
    email = $Email
    password = $Password
} | ConvertTo-Json

$response = Invoke-RestMethod -Method Post -Uri "$BaseUrl/api/auth/login" -ContentType "application/json" -Body $body
$response | ConvertTo-Json -Depth 5
