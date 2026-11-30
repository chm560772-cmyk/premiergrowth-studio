$BASE = "http://localhost:3000"

# Create Client A
$rA = Invoke-WebRequest -Uri "$BASE/api/contact" -Method POST `
    -Body '{"name":"DebugA","email":"debuga@x.dev","service":"Web Development","message":"debug isolation test A message here","website_hp":""}' `
    -ContentType "application/json" -Headers @{Origin=$BASE} -UseBasicParsing -SessionVariable sessA
$dA = $rA.Content | ConvertFrom-Json
$ticketA = $dA.ticketId
Write-Host "Ticket A: $ticketA"

$cookieA = ($sessA.Cookies.GetCookies($BASE) | Where-Object { $_.Name -eq "pg_client_session" }).Value
Write-Host "Cookie A: $(if ($cookieA) { 'SET len=' + $cookieA.Length } else { 'MISSING' })"

# Create Client B
$rB = Invoke-WebRequest -Uri "$BASE/api/contact" -Method POST `
    -Body '{"name":"DebugB","email":"debugb@x.dev","service":"Web Development","message":"debug isolation test B message here","website_hp":""}' `
    -ContentType "application/json" -Headers @{Origin=$BASE} -UseBasicParsing -SessionVariable sessB
$dB = $rB.Content | ConvertFrom-Json
$ticketB = $dB.ticketId
Write-Host "Ticket B: $ticketB"

# Test: Client A's cookie accessing Ticket B
Write-Host "`nAttempting GET /api/tickets/$ticketB with Client A session..."
try {
    $r = Invoke-WebRequest -Uri "$BASE/api/tickets/$ticketB" -Method GET `
        -Headers @{ Origin = $BASE; Cookie = "pg_client_session=$cookieA" } `
        -UseBasicParsing -ErrorAction Stop
    Write-Host "HTTP $($r.StatusCode) - Body: $($r.Content.Substring(0, [Math]::Min(300, $r.Content.Length)))"
} catch {
    $code = [int]$_.Exception.Response.StatusCode
    $stream = $_.Exception.Response.GetResponseStream()
    $reader = New-Object System.IO.StreamReader($stream)
    $body = $reader.ReadToEnd()
    Write-Host "HTTP $code - Body: $body"
}

# Also verify Client A CAN read their OWN ticket
Write-Host "`nAttempting GET /api/tickets/$ticketA with Client A session (should succeed)..."
try {
    $r = Invoke-WebRequest -Uri "$BASE/api/tickets/$ticketA" -Method GET `
        -Headers @{ Origin = $BASE; Cookie = "pg_client_session=$cookieA" } `
        -UseBasicParsing -ErrorAction Stop
    $own = $r.Content | ConvertFrom-Json
    Write-Host "HTTP $($r.StatusCode) - ticketId=$($own.ticket.ticketId)"
} catch {
    $code = [int]$_.Exception.Response.StatusCode
    Write-Host "HTTP $code - FAIL (should have succeeded for own ticket)"
}
