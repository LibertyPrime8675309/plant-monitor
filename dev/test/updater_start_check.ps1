# Checks that the Windows updater finds the folder it is in, however it is started. Runs under Windows PowerShell 5.1, the one
# built into Windows and the one "Update Plant Database.cmd" uses, on GitHub's Windows runner (.github/workflows/checks.yml).
# dev/test/updater_check.sh tests what the updater then does, with PowerShell 7 on Linux; it cannot try the .cmd or 5.1.
#
# Why (1.58.1): on December 11, 2026 the updater stopped on Ethan's PC with "Cannot bind argument to parameter 'Path' because
# it is an empty string", double-clicked and typed alike. The folder it works from was the parameter's default, $PSScriptRoot,
# and that came out empty. Nothing had ever started the real .cmd in a test.
#
# Each start below runs the real files in a made-up Plants folder with no release zip in it, so the updater says who it is,
# finds nothing to install and stops. The installed version is set far ahead, so a zip fetched from GitHub is never applied.
$ErrorActionPreference = 'Stop'
$repo = $env:GITHUB_WORKSPACE; if (-not $repo) { $repo = (Get-Location).Path }
$tmp = [IO.Path]::GetTempPath().TrimEnd('\')
$P = Join-Path $tmp 'Plants test folder'                       # a space in the name, as "Update Plant Database.cmd" has
$away = Join-Path $tmp 'somewhere else'
foreach ($d in @($P, $away)) { if (Test-Path $d) { Remove-Item $d -Recurse -Force }; New-Item -ItemType Directory -Force -Path $d | Out-Null }
New-Item -ItemType Directory -Force -Path (Join-Path $P 'plant-database') | Out-Null
Copy-Item (Join-Path $repo 'tools\update-plant-database.ps1') $P
Copy-Item (Join-Path $repo 'tools\Update Plant Database.cmd') $P
Copy-Item (Join-Path $repo 'docker-compose.yml') (Join-Path $P 'plant-database')
Set-Content -Path (Join-Path $P 'plant-database\VERSION') -Value '999.0.0' -Encoding ASCII
Copy-Item (Join-Path $repo 'tools\update-plant-database.ps1') $away        # a copy with no plant-database beside it

$script:fails = 0
function Start-It([string]$what, [string]$from, [string]$line, [string]$mustSay, [string]$logIn) {
    $log = Join-Path $P 'update-log.txt'; if (Test-Path $log) { Remove-Item $log -Force }
    $run = Join-Path $tmp 'updater-start.cmd'
    # a small batch file, so the line is typed exactly as a person types it in cmd.exe; no keyboard, so "pause" passes
    Set-Content -Path $run -Encoding ASCII -Value @('@echo off', ('cd /d "{0}"' -f $from), ($line + ' < nul 2>&1'))
    $out = (& cmd.exe /c $run | Out-String)
    $why = @()
    if ($out -notmatch [regex]::Escape($mustSay)) { $why += ('did not say "' + $mustSay + '"') }
    if ($out -match 'Cannot bind argument') { $why += 'stopped with "Cannot bind argument"' }
    if ($logIn -and -not (Test-Path (Join-Path $logIn 'update-log.txt'))) { $why += ('wrote no update-log.txt in ' + $logIn) }
    if ($why.Count) { $script:fails++; Write-Host ("FAIL " + $what + ': ' + ($why -join '; ')); Write-Host ($out.Trim()) }
    else { Write-Host ("ok   " + $what) }
}
$cmd = Join-Path $P 'Update Plant Database.cmd'; $ps1 = Join-Path $P 'update-plant-database.ps1'
$hello = 'Plant database updater,'
Start-It 'the .cmd by its full name from another folder, as a double-click starts it' $away ('"{0}"' -f $cmd) $hello $P
Start-It 'the .cmd typed in its own folder' $P '"Update Plant Database.cmd"' $hello $P
Start-It 'the .cmd with an option' $P '"Update Plant Database.cmd" -NoDownload' $hello $P
Start-It 'the script by -File with its full name, from another folder' $away ('powershell -NoProfile -ExecutionPolicy Bypass -File "{0}"' -f $ps1) $hello $P
Start-It 'the script by -File in its own folder' $P 'powershell -NoProfile -ExecutionPolicy Bypass -File update-plant-database.ps1 -NoDownload' $hello $P
Start-It 'the script run from PowerShell' $P 'powershell -NoProfile -ExecutionPolicy Bypass -Command "& .\update-plant-database.ps1 -NoDownload"' $hello $P
Start-It 'the folder given with -ZipFolder' $away ('powershell -NoProfile -ExecutionPolicy Bypass -File "{0}" -NoDownload -ZipFolder "{1}"' -f (Join-Path $away 'update-plant-database.ps1'), $P) $hello $P
# started where there is no plant-database: it says so and leaves nothing behind
Start-It 'a copy with no plant-database beside it says so' $away 'powershell -NoProfile -ExecutionPolicy Bypass -File update-plant-database.ps1 -NoDownload' 'The app folder was not found' ''
$left = @(Get-ChildItem -Path $away | Where-Object { $_.Name -ne 'update-plant-database.ps1' })
if ($left.Count) { $script:fails++; Write-Host ("FAIL a start from the wrong place left something behind: " + (($left | ForEach-Object Name) -join ', ')) } else { Write-Host 'ok   and it leaves no folder or log there' }

# For the record, not a pass or fail: does this Windows fill $PSScriptRoot in a parameter's default? (It did not on his PC.)
$probe = Join-Path $P 'probe.ps1'
Set-Content -Path $probe -Encoding ASCII -Value @('[CmdletBinding()]', 'param([string]$A = $PSScriptRoot)', '"default=[$A] in the script=[$PSScriptRoot] PowerShell $($PSVersionTable.PSVersion)"')
Write-Host ('note ' + ((& powershell.exe -NoProfile -ExecutionPolicy Bypass -File $probe | Out-String).Trim()))

if ($script:fails) { Write-Host ("{0} failed" -f $script:fails); exit 1 }
Write-Host 'The updater found its folder every way it was started.'
exit 0
