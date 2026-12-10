<#
.SYNOPSIS
  Prints a packing slip on your label printer for every new paid Purify order.

.DESCRIPTION
  Purify's print helper (docs/shop/print-helper.md). It runs on the Windows PC your label
  printer is plugged into, asks purifyapp.net every minute for paid orders that have not
  shipped, and prints each one's packing slip once, as a 4 x 6 inch label.

  First time, in PowerShell:
    powershell -ExecutionPolicy Bypass -File "$HOME\Downloads\purify-print-helper.ps1" -Setup

  After that it starts by itself when you sign in to Windows. Other commands:
    -Status              is it running, which printer, the last lines of its log
    -Test                print a sample label (no real order)
    -Once                check for new orders now, once
    -Reprint EIK-XXXX    print one order's slip again
    -Uninstall           stop it and remove it from this PC

  Nothing here buys postage. The key it uses is kept encrypted to your Windows account;
  deleting PRINT_HELPER_TOKEN in Render cuts it off at once.
#>
[CmdletBinding()]
param(
  [switch]$Setup,
  [switch]$Run,
  [switch]$Once,
  [switch]$Test,
  [string]$Reprint,
  [switch]$Status,
  [switch]$Uninstall
)

$ErrorActionPreference = 'Stop'
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
Add-Type -AssemblyName System.Drawing

$Site = 'https://purifyapp.net'
$Folder = Join-Path $env:LOCALAPPDATA 'PurifyPrint'
$ConfigFile = Join-Path $Folder 'config.json'
$PrintedFile = Join-Path $Folder 'printed.json'
$LogFile = Join-Path $Folder 'log.txt'
$TaskName = 'Purify label printer'
$CheckEverySeconds = 60

function Write-Log([string]$Text) {
  if (-not (Test-Path $Folder)) { New-Item -ItemType Directory -Path $Folder | Out-Null }
  $line = '{0}  {1}' -f (Get-Date -Format 'yyyy-MM-dd HH:mm:ss'), $Text
  Add-Content -Path $LogFile -Value $line -Encoding UTF8
  $all = @(Get-Content -Path $LogFile -Encoding UTF8)
  if ($all.Count -gt 1000) { $all | Select-Object -Last 1000 | Set-Content -Path $LogFile -Encoding UTF8 }
  Write-Host $line
}

# What went wrong, in words: the website's two refusals by name, anything else as Windows says it.
function Get-Reason($ErrorRecord) {
  $code = 0
  try { $code = [int]$ErrorRecord.Exception.Response.StatusCode } catch { $code = 0 }
  if ($code -eq 401) { return 'the key does not match PRINT_HELPER_TOKEN on the website.' }
  if ($code -eq 503) { return 'PRINT_HELPER_TOKEN is not set on the website yet (Render, Environment).' }
  return $ErrorRecord.Exception.Message
}

function Read-Config {
  if (-not (Test-Path $ConfigFile)) { throw 'Not set up yet. Run this with -Setup first.' }
  $saved = Get-Content -Raw -Path $ConfigFile | ConvertFrom-Json
  $secure = ConvertTo-SecureString $saved.key
  $bstr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure)
  try { $key = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($bstr) }
  finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($bstr) }
  $site = $Site
  if ($saved.site) { $site = $saved.site }
  return [PSCustomObject]@{ Printer = $saved.printer; Key = $key; Site = $site }
}

# The ids already printed. Callers wrap it in @() so none, one or many all read as a list.
function Read-Printed {
  if (-not (Test-Path $PrintedFile)) { return }
  $raw = Get-Content -Raw -Path $PrintedFile
  if (-not $raw -or -not $raw.Trim()) { return }
  return @($raw | ConvertFrom-Json | ForEach-Object { [string]$_ })
}

function Save-Printed($Ids) {
  $keep = @($Ids | Select-Object -Last 2000)
  ConvertTo-Json -InputObject $keep | Set-Content -Path $PrintedFile -Encoding UTF8
}

# The orders to print: paid, not shipped, from the last 14 days, oldest first ({ id, number }).
# Callers wrap it in @() so none, one or many all read as a list.
function Get-Queue($Config) {
  $answer = Invoke-RestMethod -Uri ($Config.Site + '/api/print/queue') -Headers @{ Authorization = 'Bearer ' + $Config.Key } -Method Get -TimeoutSec 30
  return @($answer.orders)
}

# One order's slip as a picture in a temporary file.
function Get-Label($Config, [string]$Id) {
  $file = Join-Path $env:TEMP ('purify-label-' + [guid]::NewGuid().ToString() + '.png')
  Invoke-WebRequest -Uri ($Config.Site + '/api/print/label/' + $Id) -Headers @{ Authorization = 'Bearer ' + $Config.Key } -OutFile $file -UseBasicParsing -TimeoutSec 60
  return $file
}

# Prints the picture on the label printer, fitted to its page (4 x 6 inches when it offers that size).
function Send-ToPrinter([string]$File, [string]$Printer) {
  $script:LabelPicture = [System.Drawing.Image]::FromFile($File)
  try {
    $doc = New-Object System.Drawing.Printing.PrintDocument
    $doc.PrinterSettings.PrinterName = $Printer
    if (-not $doc.PrinterSettings.IsValid) { throw ('Windows has no printer named "' + $Printer + '".') }
    $doc.DocumentName = 'Purify packing slip'
    $fourBySix = $doc.PrinterSettings.PaperSizes | Where-Object { [Math]::Abs($_.Width - 400) -le 15 -and [Math]::Abs($_.Height - 600) -le 15 } | Select-Object -First 1
    if ($fourBySix) { $doc.DefaultPageSettings.PaperSize = $fourBySix }
    $doc.DefaultPageSettings.Landscape = $false
    $doc.DefaultPageSettings.Margins = New-Object System.Drawing.Printing.Margins(0, 0, 0, 0)
    $doc.OriginAtMargins = $false
    $doc.add_PrintPage({
        param($sender, $e)
        $picture = $script:LabelPicture
        $page = $e.PageBounds
        $scale = [Math]::Min($page.Width / $picture.Width, $page.Height / $picture.Height)
        $w = $picture.Width * $scale
        $h = $picture.Height * $scale
        $x = ($page.Width - $w) / 2 - $e.PageSettings.HardMarginX
        $y = ($page.Height - $h) / 2 - $e.PageSettings.HardMarginY
        $e.Graphics.DrawImage($picture, [single]$x, [single]$y, [single]$w, [single]$h)
        $e.HasMorePages = $false
      })
    $doc.Print()
  }
  finally {
    $script:LabelPicture.Dispose()
    Remove-Item -Path $File -ErrorAction SilentlyContinue
  }
}

# One look at the website: prints every order it has not printed before, and remembers each one.
function Invoke-Pass($Config) {
  $done = New-Object System.Collections.Generic.List[string]
  foreach ($id in @(Read-Printed)) { $done.Add($id) }
  $count = 0
  foreach ($order in @(Get-Queue $Config)) {
    if ($done.Contains([string]$order.id)) { continue }
    try {
      Send-ToPrinter (Get-Label $Config ([string]$order.id)) $Config.Printer
      $done.Add([string]$order.id)
      Save-Printed $done
      Write-Log ('Printed ' + $order.number)
      $count++
    }
    catch {
      Write-Log ('Could not print ' + $order.number + ': ' + (Get-Reason $_) + ' It will try again in a minute.')
    }
  }
  return $count
}

function Start-Watching {
  $mutex = New-Object System.Threading.Mutex($false, 'Local\PurifyPrintHelper')
  if (-not $mutex.WaitOne(0)) { Write-Log 'Already running.'; return }
  try {
    $config = Read-Config
    Write-Log ('Watching for orders, printing on ' + $config.Printer + '.')
    while ($true) {
      try { [void](Invoke-Pass $config) }
      catch { Write-Log ('Could not check for orders: ' + (Get-Reason $_)) }
      Start-Sleep -Seconds $CheckEverySeconds
    }
  }
  finally { $mutex.ReleaseMutex(); $mutex.Dispose() }
}

function New-Key {
  $bytes = New-Object byte[] 36
  [System.Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($bytes)
  return ([Convert]::ToBase64String($bytes)).Replace('+', 'A').Replace('/', 'B').Replace('=', '')
}

function Invoke-Setup {
  Write-Host ''
  Write-Host 'Purify label printer: setup'
  Write-Host ''

  # 1. The printer.
  $printers = @([System.Drawing.Printing.PrinterSettings]::InstalledPrinters)
  if ($printers.Count -eq 0) { throw 'Windows has no printers. Install the label printer first.' }
  for ($i = 0; $i -lt $printers.Count; $i++) { Write-Host ('  {0}. {1}' -f ($i + 1), $printers[$i]) }
  $pick = Read-Host 'Number of your label printer'
  $n = 0
  if (-not [int]::TryParse($pick, [ref]$n) -or $n -lt 1 -or $n -gt $printers.Count) { throw 'That is not one of the numbers above.' }
  $printer = [string]$printers[$n - 1]

  # 2. The key: made here, copied to the clipboard, pasted by you into Render. It never leaves this PC otherwise.
  $key = New-Key
  Set-Clipboard -Value $key
  Write-Host ''
  Write-Host 'A new key is on your clipboard. In Render, open the purifyapp service, then Environment:'
  Write-Host '  add a variable named PRINT_HELPER_TOKEN, paste the key as its value, and save.'
  Write-Host '  Render restarts the website, which takes a few minutes.'
  [void](Read-Host 'Press Enter once you have saved it')
  if (-not (Test-Path $Folder)) { New-Item -ItemType Directory -Path $Folder | Out-Null }
  $encrypted = ConvertTo-SecureString $key -AsPlainText -Force | ConvertFrom-SecureString
  [PSCustomObject]@{ printer = $printer; key = $encrypted; site = $Site } | ConvertTo-Json | Set-Content -Path $ConfigFile -Encoding UTF8
  Set-Clipboard -Value ' '

  # 3. The website: tried for up to ten minutes while Render restarts.
  $config = Read-Config
  $queue = $null
  $connected = $false
  for ($try = 1; $try -le 20 -and -not $connected; $try++) {
    try { $queue = @(Get-Queue $config); $connected = $true }
    catch { Write-Host ('  Not yet: ' + (Get-Reason $_) + ' Trying again in 30 seconds.'); Start-Sleep -Seconds 30 }
  }
  if (-not $connected) { throw 'The website did not take the key. Check PRINT_HELPER_TOKEN in Render, then run -Setup again.' }
  Write-Host ('  Connected. Paid orders waiting to ship: ' + $queue.Count)

  # 4. The orders already waiting: printed now only if you say so.
  $done = @()
  if ($queue.Count -gt 0) {
    $answer = Read-Host ('Print the ' + $queue.Count + ' orders already waiting? (y/N)')
    if ($answer -notmatch '^[yY]') { $done = @($queue | ForEach-Object { [string]$_.id }) }
  }
  Save-Printed $done

  # 5. A test label.
  Write-Host '  Printing a test label.'
  Send-ToPrinter (Get-Label $config 'sample') $config.Printer

  # 6. Start with Windows, and now.
  $self = Join-Path $Folder 'purify-print-helper.ps1'
  if ($PSCommandPath -ne $self) { Copy-Item -Path $PSCommandPath -Destination $self -Force }
  $action = New-ScheduledTaskAction -Execute 'powershell.exe' -Argument ('-NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File "' + $self + '" -Run')
  $trigger = New-ScheduledTaskTrigger -AtLogOn -User ($env:USERDOMAIN + '\' + $env:USERNAME)
  $settings = New-ScheduledTaskSettingsSet -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -StartWhenAvailable -ExecutionTimeLimit ([TimeSpan]::Zero) -RestartCount 3 -RestartInterval (New-TimeSpan -Minutes 1)
  Register-ScheduledTask -TaskName $TaskName -Action $action -Trigger $trigger -Settings $settings -Description 'Prints a packing slip on the label printer for each new paid Purify order.' -Force | Out-Null
  Start-ScheduledTask -TaskName $TaskName
  Write-Log ('Set up on ' + $printer + '.')
  Write-Host ''
  Write-Host 'Done. It starts by itself when you sign in, and checks for orders every minute.'
}

function Show-Status {
  $task = Get-ScheduledTask -TaskName $TaskName -ErrorAction SilentlyContinue
  if ($task) { Write-Host ('Running at sign-in: yes (' + $task.State + ')') } else { Write-Host 'Running at sign-in: no' }
  if (Test-Path $ConfigFile) { Write-Host ('Printer: ' + (Get-Content -Raw -Path $ConfigFile | ConvertFrom-Json).printer) }
  if (Test-Path $LogFile) { Write-Host 'The last lines of its log:'; Get-Content -Path $LogFile -Tail 10 }
}

function Invoke-Reprint([string]$Number) {
  $config = Read-Config
  $want = $Number.Trim().ToUpper()
  $order = @(Get-Queue $config) | Where-Object { $_.number -eq $want } | Select-Object -First 1
  if (-not $order) { throw ('No order ' + $want + ' is waiting to ship. Only orders paid and not yet shipped, from the last 14 days, print.') }
  Send-ToPrinter (Get-Label $config ([string]$order.id)) $config.Printer
  Write-Log ('Printed ' + $order.number + ' again.')
}

function Invoke-Uninstall {
  Stop-ScheduledTask -TaskName $TaskName -ErrorAction SilentlyContinue
  Unregister-ScheduledTask -TaskName $TaskName -Confirm:$false -ErrorAction SilentlyContinue
  Remove-Item -Recurse -Force -Path $Folder -ErrorAction SilentlyContinue
  Write-Host 'Removed from this PC. Delete PRINT_HELPER_TOKEN in Render too.'
}

try {
  if ($Setup) { Invoke-Setup }
  elseif ($Run) { Start-Watching }
  elseif ($Once) { Write-Host ('Printed: ' + (Invoke-Pass (Read-Config))) }
  elseif ($Test) { $config = Read-Config; Send-ToPrinter (Get-Label $config 'sample') $config.Printer; Write-Host 'Test label sent.' }
  elseif ($Reprint) { Invoke-Reprint $Reprint }
  elseif ($Status) { Show-Status }
  elseif ($Uninstall) { Invoke-Uninstall }
  else { Get-Help -Detailed $PSCommandPath }
}
catch {
  Write-Log ('Stopped: ' + (Get-Reason $_))
  exit 1
}
