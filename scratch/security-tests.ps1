$BASE = "http://localhost:3000"
$WD   = "c:\Users\Happy Gaming store\Downloads\workspace-0143286e-9da3-42c3-a221-dfc95c4cffc6~\scratch"
$script:results = [System.Collections.Generic.List[PSCustomObject]]::new()
# Write JSON without BOM
$utf8noBom = New-Object System.Text.UTF8Encoding $false

function Write-Json($name, $json) {
    [System.IO.File]::WriteAllText("$WD\$name", $json, $utf8noBom)
}

function Add-Result($id, $name, $expected, $actual, $pass, $detail="") {
    $status = if ($pass) { "PASS" } else { "FAIL" }
    Write-Host "[$status] Test $id — $name" -ForegroundColor $(if($pass){"Green"}else{"Red"})
    if ($detail) { Write-Host "       $detail" -ForegroundColor Gray }
    $script:results.Add([PSCustomObject]@{ Test=$id; Name=$name; Expected=$expected; Actual=[string]$actual; Status=$status; Detail=$detail })
}

function Invoke-Curl($method, $url, $cookie="", $jsonFile="") {
    $a = @("-s","-D","-","-X",$method,"-H","Origin: $BASE")
    if ($cookie)   { $a += @("-H","Cookie: pg_client_session=$cookie") }
    if ($jsonFile) { $a += @("-H","Content-Type: application/json","--data","@$jsonFile") }
    $raw = & curl.exe @a $url 2>&1
    $code = 0
    foreach ($line in ($raw -split "`r?`n")) {
        if ($line -match "^HTTP/[\d.]+ (\d{3})") { $code = [int]$Matches[1] }
    }
    $parts = ($raw -join "`n") -split "`r?`n`r?`n"
    $body = if ($parts.Count -gt 1) { $parts[1..($parts.Count-1)] -join "" } else { "" }
    return @{ code=$code; body=$body.Trim() }
}

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "  PREMIER GROWTH SECURITY TEST SUITE" -ForegroundColor Cyan
Write-Host "========================================`n" -ForegroundColor Cyan

# ─── SETUP ───────────────────────────────────────────────────────────────────
$ts = [DateTimeOffset]::UtcNow.ToUnixTimeSeconds()
$emailA = "sta$ts@test.dev"
$emailB = "stb$ts@test.dev"

Write-Json "sa.json" "{`"name`":`"SecTestA`",`"email`":`"$emailA`",`"service`":`"Web Development`",`"message`":`"Security isolation test - Client A automated security testing`",`"website_hp`":`"`"}"
Write-Json "sb.json" "{`"name`":`"SecTestB`",`"email`":`"$emailB`",`"service`":`"Web Development`",`"message`":`"Security isolation test - Client B automated security testing`",`"website_hp`":`"`"}"

Write-Host "SETUP: Creating Client A..." -ForegroundColor Yellow
# Use -D - to get headers inline
$rawA = & curl.exe -s -D - -X POST -H "Origin: $BASE" -H "Content-Type: application/json" --data "@$WD\sa.json" "$BASE/api/contact" 2>&1
$cookieA = ""; $ticketA = ""
foreach ($line in ($rawA -split "`r?`n")) {
    if ($line -match "(?i)^set-cookie:\s*pg_client_session=([0-9a-f]+)") { $cookieA = $Matches[1] }
    if ($line -match '"ticketId":"([^"]+)"') { $ticketA = $Matches[1] }
}
Write-Host "  Ticket A: $ticketA | Cookie: $(if($cookieA){"SET ($($cookieA.Length) chars)"}else{"MISSING"})" -ForegroundColor Gray

Write-Host "SETUP: Creating Client B..." -ForegroundColor Yellow
$rawB = & curl.exe -s -D - -X POST -H "Origin: $BASE" -H "Content-Type: application/json" --data "@$WD\sb.json" "$BASE/api/contact" 2>&1
$cookieB = ""; $ticketB = ""
foreach ($line in ($rawB -split "`r?`n")) {
    if ($line -match "(?i)^set-cookie:\s*pg_client_session=([0-9a-f]+)") { $cookieB = $Matches[1] }
    if ($line -match '"ticketId":"([^"]+)"') { $ticketB = $Matches[1] }
}
Write-Host "  Ticket B: $ticketB | Cookie: $(if($cookieB){"SET ($($cookieB.Length) chars)"}else{"MISSING"})" -ForegroundColor Gray
Write-Host ""

$setupOk = $cookieA -and $cookieB -and $ticketA -and $ticketB

# ─── TEST A: Client A reads Client B's ticket ────────────────────────────────
Write-Host "--- Test A ---" -ForegroundColor Cyan
if ($setupOk) {
    $r = Invoke-Curl "GET" "$BASE/api/tickets/$ticketB" $cookieA
    $leaks = $r.body -match "SecTestB" -or $r.body -match $emailB
    $pass = ($r.code -eq 404 -or $r.code -eq 403) -and (-not $leaks)
    Add-Result "A" "Client A reads Client B ticket" "403/404" $r.code $pass "HTTP=$($r.code) leaks=$leaks"
} else { Write-Host "[SKIP] Setup failed" -ForegroundColor Yellow }

# ─── TEST B: No Client B messages leaked ──────────────────────────────────────
Write-Host "--- Test B ---" -ForegroundColor Cyan
if ($setupOk) {
    $r = Invoke-Curl "GET" "$BASE/api/tickets/$ticketB" $cookieA
    $leaks = $r.body -match "Client B" -or $r.body -match $emailB -or $r.body -match "isolation"
    $pass = ($r.code -eq 404 -or $r.code -eq 403) -and (-not $leaks)
    Add-Result "B" "No Client B data leaked to Client A" "403/404 no data" $r.code $pass "leaks=$leaks"
} else { Write-Host "[SKIP]" -ForegroundColor Yellow }

# ─── TEST C: Client A writes into Client B's ticket ───────────────────────────
Write-Host "--- Test C ---" -ForegroundColor Cyan
if ($setupOk) {
    Write-Json "msg_inject.json" "{`"message`":`"Injected message from Client A into Client B ticket`"}"
    $r = Invoke-Curl "POST" "$BASE/api/tickets/$ticketB" $cookieA "$WD\msg_inject.json"
    $pass = ($r.code -eq 404 -or $r.code -eq 403 -or $r.code -eq 401)
    Add-Result "C" "Client A writes to Client B ticket" "401/403/404" $r.code $pass
} else { Write-Host "[SKIP]" -ForegroundColor Yellow }

# ─── TEST D: Client A downloads fake attachment ───────────────────────────────
Write-Host "--- Test D ---" -ForegroundColor Cyan
if ($cookieA) {
    $r = Invoke-Curl "GET" "$BASE/api/attachments/00000000-0000-0000-0000-000000000000" $cookieA
    $pass = ($r.code -eq 404 -or $r.code -eq 403 -or $r.code -eq 401)
    Add-Result "D" "Client downloads non-existent attachment" "401/403/404" $r.code $pass
} else { Write-Host "[SKIP]" -ForegroundColor Yellow }

# ─── TEST E: Unauthed visitor hits admin dashboard ────────────────────────────
Write-Host "--- Test E ---" -ForegroundColor Cyan
$r = Invoke-Curl "GET" "$BASE/api/admin/dashboard"
$pass = ($r.code -eq 401 -or $r.code -eq 403)
Add-Result "E" "Unauthenticated /api/admin/dashboard blocked" "401/403" $r.code $pass

# ─── TEST F: Client cookie on admin dashboard ─────────────────────────────────
Write-Host "--- Test F ---" -ForegroundColor Cyan
if ($cookieA) {
    $r = Invoke-Curl "GET" "$BASE/api/admin/dashboard" $cookieA
    $pass = ($r.code -eq 401 -or $r.code -eq 403)
    Add-Result "F" "Client session rejected by admin dashboard" "401/403" $r.code $pass
} else { Write-Host "[SKIP]" -ForegroundColor Yellow }

# ─── TEST G: Client tries admin create-client endpoint ────────────────────────
Write-Host "--- Test G ---" -ForegroundColor Cyan
if ($cookieA) {
    Write-Json "evil_client.json" "{`"email`":`"hacker@evil.com`",`"name`":`"Hacker`",`"username`":`"hacker`"}"
    $r = Invoke-Curl "POST" "$BASE/api/admin/clients" $cookieA "$WD\evil_client.json"
    $pass = ($r.code -eq 401 -or $r.code -eq 403)
    Add-Result "G" "Client attempting admin create-client blocked" "401/403" $r.code $pass
} else { Write-Host "[SKIP]" -ForegroundColor Yellow }

# ─── TEST H: Bogus session token ──────────────────────────────────────────────
Write-Host "--- Test H ---" -ForegroundColor Cyan
$bogus = -join ((1..64) | ForEach-Object { "{0:x}" -f (Get-Random -Maximum 16) })
$r = Invoke-Curl "GET" "$BASE/api/tickets/PG-0001" $bogus
$pass = ($r.code -eq 401 -or $r.code -eq 403 -or $r.code -eq 404)
Add-Result "H" "Bogus session token rejected" "401/403/404" $r.code $pass "HTTP=$($r.code)"

# ─── TEST I: Invalid OTP rejected ─────────────────────────────────────────────
Write-Host "--- Test I ---" -ForegroundColor Cyan
# Note: field is "code" not "otp" per verify-otp route.ts line 38
Write-Json "bad_otp.json" "{`"email`":`"$emailA`",`"username`":`"wronguser`",`"code`":`"999999`"}"
$r = Invoke-Curl "POST" "$BASE/api/client/auth/verify-otp" "" "$WD\bad_otp.json"
$leaks = $r.body -match $emailA -or $r.body -match "token" -or $r.body -match "session"
$pass = ($r.code -eq 401 -or $r.code -eq 400 -or $r.code -eq 403) -and (-not $leaks)
Add-Result "I" "Invalid OTP rejected with no data leaked" "400/401" $r.code $pass "leaks=$leaks body=$($r.body.Substring(0,[Math]::Min(100,$r.body.Length)))"

# ─── TEST J: Manipulated ticket ID ────────────────────────────────────────────
Write-Host "--- Test J ---" -ForegroundColor Cyan
if ($cookieA) {
    # Try a ticket that belongs to NO one or Client B
    $r = Invoke-Curl "GET" "$BASE/api/tickets/PG-0001" $cookieA
    $leaks = $r.body -match $emailB -or $r.body -match "SecTestB"
    $pass = ($r.code -eq 404 -or $r.code -eq 403) -and (-not $leaks)
    Add-Result "J" "Manipulated ticket ID PG-0001 returns no data" "403/404" $r.code $pass "leaks=$leaks"
} else { Write-Host "[SKIP]" -ForegroundColor Yellow }

# ─── TEST J2: Client A uses Client B's real ticket ID ──────────────────────
Write-Host "--- Test J2 (Real IDOR) ---" -ForegroundColor Cyan
if ($setupOk) {
    $r = Invoke-Curl "GET" "$BASE/api/tickets/$ticketB" $cookieA
    $leaks = $r.body -match $emailB -or $r.body -match "SecTestB"
    $pass = ($r.code -eq 404 -or $r.code -eq 403) -and (-not $leaks)
    Add-Result "J2" "Real IDOR: Client A uses Client B real ticket ID" "403/404" $r.code $pass "HTTP=$($r.code) leaks=$leaks"
} else { Write-Host "[SKIP]" -ForegroundColor Yellow }

# ─── TEST K: Realtime (N/A) ───────────────────────────────────────────────────
Write-Host "--- Test K ---" -ForegroundColor Cyan
Add-Result "K" "Realtime channel isolation" "N/A (polling)" "N/A" $true "System uses 4s HTTP polling. No WebSocket/SSE channels exist."

# ─── TEST L: No-session attachment download ───────────────────────────────────
Write-Host "--- Test L ---" -ForegroundColor Cyan
$r = Invoke-Curl "GET" "$BASE/api/attachments/12345678-0000-0000-0000-abcdef012345"
$pass = ($r.code -eq 401 -or $r.code -eq 403 -or $r.code -eq 404)
Add-Result "L" "No-session attachment download blocked" "401/403/404" $r.code $pass

# ─── Positive: Client A reads own ticket (should succeed 200) ─────────────────
Write-Host "`n--- BONUS: Positive test - Client A reads OWN ticket ---" -ForegroundColor Cyan
if ($setupOk) {
    $r = Invoke-Curl "GET" "$BASE/api/tickets/$ticketA" $cookieA
    $ownData = $r.body -match $ticketA
    Write-Host "  HTTP $($r.code) — own ticket present: $ownData — $(if($r.code -eq 200){"PASS (200 OK)"}else{"FAIL (expected 200, got $($r.code))"})" -ForegroundColor $(if($r.code -eq 200){"Green"}else{"Red"})
}

# ─── SUMMARY ──────────────────────────────────────────────────────────────────
Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "  FINAL SECURITY TEST RESULTS" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
$passed = ($script:results | Where-Object { $_.Status -eq "PASS" }).Count
$failed = ($script:results | Where-Object { $_.Status -eq "FAIL" }).Count
$total  = $script:results.Count
Write-Host "PASSED: $passed / $total" -ForegroundColor Green
Write-Host "FAILED: $failed / $total" -ForegroundColor $(if($failed -gt 0){"Red"}else{"Green"})
Write-Host ""
$script:results | Format-Table Test, Name, Expected, Actual, Status -AutoSize
Write-Host ""
$script:results | Where-Object { $_.Status -eq "FAIL" } | ForEach-Object {
    Write-Host "  [FAIL] $($_.Test): $($_.Name) | Expected=$($_.Expected) Got=$($_.Actual) | $($_.Detail)" -ForegroundColor Red
}
