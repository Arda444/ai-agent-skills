<#
.SYNOPSIS
  Yerel çalışmayı bozmadan hedef dalı yerele birleştirir. PUSH YAPMAZ.
.DESCRIPTION
  Sıra (her adım loglanır):
    1. git fetch <remote>
    2. İzlenmeyen dosyaları listele ve robocopy ile ~/.git-safety/<repo>/<tarih>/untracked altına YEDEKLE
       (stash/merge'den ÖNCE; yedek başarısızsa durur)
    3. İzlenen değişikliklerin patch'i de yedeğe yazılır (git diff > tracked.patch)
    4. git stash push -u -m "safe_sync <tarih>" (yalnız yerel değişiklik varsa)
    5. git merge --no-edit <Target>  (veya -Rebase ile git rebase <Target>)
    6. git stash pop; çakışma varsa durur, dosya listesini yazar (stash silinmez)
  -DryRun: yalnız ne yapılacağını yazar, hiçbir şey değiştirmez (fetch dahil).
  Push bu scriptte YOKTUR; -Push gibi bir parametre verilirse reddeder.
.EXAMPLE
  powershell -File safe_sync.ps1 -Repo . -Target origin/main -DryRun
#>
[CmdletBinding(PositionalBinding = $false)]
param(
  [string]$Repo = ".",
  [string]$Target = "",
  [switch]$Rebase,
  [switch]$DryRun,
  [switch]$Help,
  [switch]$Push,
  [string]$BackupRoot = (Join-Path $HOME ".git-safety"),
  [Parameter(ValueFromRemainingArguments = $true)][string[]]$Rest
)

if ($Help -or -not $Target) {
  Write-Output "Kullanım: safe_sync.ps1 -Repo <yol> -Target <origin/dal> [-Rebase] [-DryRun] [-BackupRoot <klasör>]"
  Write-Output "Önce izlenmeyen dosyaları robocopy ile yedekler, sonra stash -u, merge/rebase, stash pop."
  Write-Output "Push YAPMAZ. Korumalı dal kontrolü ve push kararı skill akışında, kullanıcının açık komutuyla."
  exit 0
}
if ($Push -or ($Rest -and ($Rest -join " ") -match "push")) {
  Write-Output "REDDEDİLDİ: safe_sync push yapmaz. Push yalnız kullanıcının açık komutuyla, adı geçen dala, elle."
  exit 3
}

$ErrorActionPreference = "Continue"  # PS 5.1: native stderr (git uyarıları) Stop altında hataya dönüşür; kritik adımlar $LASTEXITCODE ile kontrol edilir
function Write-SyncStep($msg) { Write-Output ("[{0}] {1}" -f (Get-Date -Format "HH:mm:ss"), $msg) }
function Invoke-SyncGit { & git --no-optional-locks -c core.quotepath=false -C $Repo @args; if ($LASTEXITCODE -ne 0) { exit 1 } }
if ($Target -notmatch '^[\w.][\w.-]*/.+' -or $Rest) { throw 'Hedef için uzak/dal biçimini kullan.' }
if (-not $env:USERPROFILE) { throw 'Windows kullanıcı profili gerekli.' }
[Console]::OutputEncoding = [Text.UTF8Encoding]::new($false)

$top = (& git -C $Repo rev-parse --show-toplevel 2>$null)
if (-not $top) { Write-Output "Git deposu değil: $Repo"; exit 1 }
$top = $top -replace "/", "\"
$Repo = $top
$repoName = Split-Path $top -Leaf
$BackupRoot = $ExecutionContext.SessionState.Path.GetUnresolvedProviderPathFromPSPath($BackupRoot)
if (((Join-Path $BackupRoot $repoName).TrimEnd('\') + '\').StartsWith(($top.TrimEnd('\') + '\'), [StringComparison]::OrdinalIgnoreCase)) { throw 'Yedek dizini depo dışında olmalı.' }
if ((Invoke-SyncGit rev-parse --abbrev-ref HEAD) -eq 'HEAD') { throw 'Önce yerel bir dal seç.' }
if (Invoke-SyncGit ls-files --stage | Where-Object { $_ -match '^160000 ' }) { throw 'Alt modülleri ayrı incele.' }
$stamp = Get-Date -Format "yyyyMMdd-HHmmss-fffffff"
$backup = Join-Path (Join-Path $BackupRoot $repoName) $stamp
$branch = (& git -C $Repo rev-parse --abbrev-ref HEAD)
$remote = ($Target -split "/")[0]

if ($remote -cnotin @(Invoke-SyncGit remote)) { throw 'Uzak depo doğrulanamadı.' }
$gitDir = Invoke-SyncGit rev-parse --absolute-git-dir
foreach ($marker in @('MERGE_HEAD','rebase-merge','rebase-apply','CHERRY_PICK_HEAD','REVERT_HEAD','index.lock','sequencer')) {
  if (Test-Path -LiteralPath (Join-Path $gitDir $marker)) { throw 'Önce devam eden Git işlemini tamamla.' }
}

Write-SyncStep "Repo: $top  dal: $branch  hedef: $Target  mod: $(if ($Rebase) {'rebase'} else {'merge'})$(if ($DryRun) {'  [DryRun]'})"

# 1. fetch
if ($DryRun) { Write-SyncStep "[DryRun] git fetch $remote" } else { Write-SyncStep "git fetch $remote"; $sourceBranch=($Target -split "/",2)[1]; Invoke-SyncGit fetch $remote "refs/heads/${sourceBranch}:refs/remotes/$Target" | Out-Null }
$Target = Invoke-SyncGit rev-parse --verify "refs/remotes/$Target^{commit}"
Invoke-SyncGit merge-base HEAD $Target | Out-Null

# 2. untracked backup FIRST
$untracked = @(Invoke-SyncGit ls-files --others --exclude-standard)
$dirty = @(Invoke-SyncGit status --porcelain --untracked-files=no)
Write-SyncStep ("İzlenmeyen: {0} dosya, değişmiş izlenen: {1} dosya" -f $untracked.Count, $dirty.Count)
if ($untracked.Count -gt 0) {
  foreach ($path in $untracked) {
    if ($path.StartsWith('"') -or $path.EndsWith('/') -or !(Test-Path -LiteralPath (Join-Path $top $path) -PathType Leaf) -or ((Get-Item -Force -LiteralPath (Join-Path $top $path)).Attributes -band [IO.FileAttributes]::ReparsePoint)) { Write-SyncStep 'Desteklenmeyen dosya veya bağlantı. Durduruldu.'; exit 4 }
  }
  $topDirs = $untracked | ForEach-Object { ($_ -split "/")[0] } | Sort-Object -Unique
  Write-SyncStep ("İzlenmeyen üst klasör/dosyalar: {0}" -f (($topDirs | Select-Object -First 15) -join ", "))
  if ($DryRun) {
    Write-SyncStep "[DryRun] robocopy ile yedek: $backup\untracked"
  } else {
    New-Item -ItemType Directory -Force -Path (Join-Path $backup "untracked") | Out-Null
    $list = Join-Path $backup "untracked-files.txt"
    $untracked | Set-Content -Path $list -Encoding UTF8
    $failed = 0
    foreach ($group in ($untracked | Group-Object { Split-Path ($_ -replace "/", "\") -Parent })) {
      $rel = $group.Name
      $src = if ($rel) { Join-Path $top $rel } else { $top }
      $dst = if ($rel) { Join-Path (Join-Path $backup "untracked") $rel } else { Join-Path $backup "untracked" }
      $files = $group.Group | ForEach-Object { Split-Path ($_ -replace "/", "\") -Leaf }
      & robocopy $src $dst @files /COPY:DAT /R:1 /W:1 /NFL /NDL /NJH /NJS /NP | Out-Null
      if ($LASTEXITCODE -ge 8) { $failed++ }
    }
    $copied = @(Get-ChildItem -Recurse -File (Join-Path $backup "untracked") -ErrorAction SilentlyContinue).Count
    if ($failed -gt 0 -or $copied -lt $untracked.Count) {
      Write-SyncStep "YEDEK BAŞARISIZ ($copied / $($untracked.Count) kopyalandı). Durduruldu; çalışma dosyalarına dokunulmadı."
      exit 4
    }
    Write-SyncStep "Yedeklendi: $copied dosya -> $backup\untracked"
  }
}

# 3. tracked patch backup
if ($dirty.Count -gt 0) {
  if ($DryRun) { Write-SyncStep "[DryRun] git diff > $backup\tracked.patch" }
  else {
    New-Item -ItemType Directory -Force -Path $backup | Out-Null
    foreach ($part in @('tracked','staged')) {
      $patch = Join-Path $backup "$part.patch"
      $options = @('diff','--binary',"--output=$patch")
      if ($part -eq 'staged') { $options += '--cached' }
      & git -C $Repo @options
      if ($LASTEXITCODE -ne 0) { exit 4 }
    }
    Write-SyncStep "İzlenen değişikliklerin patch'i: $backup\tracked.patch"
  }
}

# 4. stash
$stashed = $false
if ($untracked.Count -gt 0 -or $dirty.Count -gt 0) {
  if ($DryRun) { Write-SyncStep "[DryRun] git stash push -u -m `"safe_sync $stamp`"" }
  else {
    $previous = & git -C $Repo rev-parse --verify --quiet refs/stash
    & git -C $Repo stash push -u -m "safe_sync $stamp" | Out-Null
    if ($LASTEXITCODE -ne 0) { Write-SyncStep "stash BAŞARISIZ; durduruldu. Yedek: $backup"; exit 7 }
    $saved = & git -C $Repo rev-parse --verify --quiet refs/stash
    if (!$saved -or $saved -eq $previous -or @(Invoke-SyncGit status --porcelain).Count) { exit 7 }
    $stashed = $true; Write-SyncStep "stash alındı: safe_sync $stamp"
  }
}

# 5. merge / rebase
$before = (& git -C $Repo rev-parse HEAD)
if ($DryRun) {
  Write-SyncStep ("[DryRun] git {0} {1}" -f $(if ($Rebase) { "rebase" } else { "merge --no-edit" }), $Target)
  $incoming = @(& git -C $Repo log --oneline "HEAD..$Target" 2>$null).Count
  Write-SyncStep "[DryRun] Gelecek commit sayısı: $incoming"
} else {
  $ErrorActionPreference = "Continue"
  if ($Rebase) { & git -C $Repo rebase $Target 2>&1 | ForEach-Object { Write-Output "  $_" } }
  else { & git -C $Repo merge --no-edit $Target 2>&1 | ForEach-Object { Write-Output "  $_" } }
  $mergeResult = $LASTEXITCODE
  $conf = @(& git -C $Repo diff --name-only --diff-filter=U)
  if ($mergeResult -ne 0 -or $conf.Count -gt 0) {
    Write-SyncStep "ÇAKIŞMA ($($conf.Count) dosya). Durduruldu. Stash korunuyor; yedek: $backup"
    $conf | ForEach-Object { Write-Output "  $_" }
    exit 5
  }
}

# 6. stash pop
if ($stashed) {
  $ErrorActionPreference = "Continue"
  if ((Invoke-SyncGit rev-parse --verify refs/stash) -ne $saved) { Write-SyncStep "Geçici kayıt sırası değişti. Korunan kayıt $saved"; exit 6 }
  & git -C $Repo stash pop --index 2>&1 | ForEach-Object { Write-Output "  $_" }
  $restoreResult = $LASTEXITCODE
  $conf = @(& git -C $Repo diff --name-only --diff-filter=U)
  if ($restoreResult -ne 0 -or $conf.Count -gt 0) {
    Write-SyncStep "stash pop ÇAKIŞMASI. Stash silinmedi (git stash list). Yedek: $backup"
    $conf | ForEach-Object { Write-Output "  $_" }
    exit 6
  }
} elseif ($DryRun -and ($untracked.Count -gt 0 -or $dirty.Count -gt 0)) { Write-SyncStep "[DryRun] git stash pop --index" }

if (-not $DryRun) {
  $after = (& git -C $Repo rev-parse HEAD)
  $tgt = (& git -C $Repo rev-parse $Target)
  Write-SyncStep "HEAD: $before -> $after   ${Target}: $tgt"
  Write-SyncStep "Push YAPILMADI."
}
