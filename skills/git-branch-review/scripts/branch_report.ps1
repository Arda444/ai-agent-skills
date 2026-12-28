<#
.SYNOPSIS
  Salt-okunur dal raporu: HEAD ile hedef dal arasındaki commit'ler, dosya bazında diff --stat, yerel durum.
.DESCRIPTION
  Hiçbir şeyi değiştirmez (fetch hariç; -NoFetch ile o da yapılmaz). Merge/stash/push YOK.
.EXAMPLE
  powershell -File branch_report.ps1 -Repo . -Target origin/feature/search
  powershell -File branch_report.ps1 -Repo . -Target origin/main -NoFetch -Last 2
#>
param(
  [string]$Repo = ".",
  [string]$Target = "",
  [string]$Base = "HEAD",
  [ValidateRange(0,2147483647)][int]$Last = 0,
  [switch]$NoFetch,
  [switch]$Help
)

if ($Help -or (-not $Target -and $Last -eq 0)) {
  Write-Output "Kullanım: branch_report.ps1 -Repo <yol> -Target <origin/dal> [-Base HEAD] [-NoFetch]"
  Write-Output "          branch_report.ps1 -Repo <yol> -Last <N>   (son N commit'i incele)"
  Write-Output "Çıktı: SHA'lar, ahead/behind, commit listesi, diff --stat, değişen dosyaların türe göre özeti,"
  Write-Output "       çakışma riski (iki tarafta da değişen dosyalar), izlenmeyen dosya sayısı. Değişiklik yapmaz."
  exit 0
}

$ErrorActionPreference = "Continue"  # Git uyarıları (LF/CRLF) stderr'e yazar; PS 5.1'de Stop bunları hataya çevirir
function Invoke-ReportGit { & git --no-optional-locks -c core.quotepath=false -C $Repo @args; if ($LASTEXITCODE -ne 0) { exit 1 } }

$top = Invoke-ReportGit rev-parse --show-toplevel
$Repo = $top
if ($Base.StartsWith('-') -or $Target.StartsWith('-')) { throw 'Geçersiz dal adı.' }
if (-not $top) { Write-Output "Git deposu değil: $Repo"; exit 1 }
Write-Output "Repo: $top"
Write-Output ("Yerel dal: {0}" -f (Invoke-ReportGit rev-parse --abbrev-ref HEAD))

if ($Last -gt 0) {
  Write-Output "`n== Son $Last commit =="
  Invoke-ReportGit log -n $Last --date=iso --pretty=format:"%h %ad %an  %s"
  Write-Output "`n`n== diff --stat (HEAD~$Last..HEAD) =="
  $ancestor = & git -C $Repo rev-parse --verify --quiet "HEAD~$Last"
  if ($LASTEXITCODE -eq 0) { Invoke-ReportGit diff --stat $ancestor HEAD }
  else { Invoke-ReportGit log --stat --oneline -n $Last }
  exit 0
}

if (-not $NoFetch) {
  $remote = ($Target -split "/")[0]
  Write-Output "fetch: $remote (yalnız okuma; yerel dallar değişmez)"
  if ($Target -notmatch '^[\w.-]+/.+' -or $remote -cnotin @(Invoke-ReportGit remote)) { throw 'Uzak dal doğrulanamadı. Yerel karşılaştırma için -NoFetch kullan.' }
  Invoke-ReportGit fetch $remote
  Invoke-ReportGit rev-parse --verify "refs/remotes/$Target^{commit}" | Out-Null
}

$headSha = Invoke-ReportGit rev-parse --verify "$Base^{commit}"
$tgtSha = Invoke-ReportGit rev-parse --verify "$Target^{commit}"
if (-not $tgtSha) { Write-Output "Hedef bulunamadı: $Target"; exit 1 }
$mb = Invoke-ReportGit merge-base $Base $Target
$counts = (Invoke-ReportGit rev-list --left-right --count "$Base...$Target") -split "\s+"
Write-Output ("{0}: {1}`n{2}: {3}`nmerge-base: {4}" -f $Base, $headSha, $Target, $tgtSha, $mb)
Write-Output ("Yerelde olup hedefte olmayan: {0} commit | hedefte olup yerelde olmayan: {1} commit" -f $counts[0], $counts[1])
if ($headSha -eq $tgtSha) { Write-Output "SONUÇ: yerel $Base, $Target ile aynı kaydı gösteriyor." }

Write-Output "`n== Hedefteki yeni commit'ler ($Base..$Target) =="
Invoke-ReportGit log --date=iso --pretty=format:"%h %ad %an  %s" "$Base..$Target"
Write-Output "`n`n== diff --stat (merge-base..$Target) =="
Invoke-ReportGit diff --stat $mb $Target

$theirs = @(Invoke-ReportGit diff --name-only $mb $Target)
$ours = @(Invoke-ReportGit diff --name-only $mb $Base) + @(Invoke-ReportGit diff --name-only) + @(Invoke-ReportGit diff --cached --name-only) + @(Invoke-ReportGit ls-files --others --exclude-standard)
$both = $theirs | Where-Object { $ours -contains $_ } | Sort-Object -Unique
Write-Output "`n== Dosya türü özeti (hedef tarafı) =="
$theirs | Group-Object { $e = [IO.Path]::GetExtension($_); if ($e) { $e } else { "(uzantısız)" } } | Sort-Object Count -Descending | ForEach-Object { Write-Output ("  {0,4}  {1}" -f $_.Count, $_.Name) }
$risky = $theirs | Where-Object { $_ -match '(package(-lock)?\.json|eas\.json|app\.json|app\.config|\.env|migrations?/|Dockerfile|\.github/workflows|appsettings|build\.gradle|Podfile)' }
if ($risky) { Write-Output "`n== Yüksek riskli dosyalar (config/migration/CI/bağımlılık) =="; $risky | ForEach-Object { Write-Output "  $_" } }
Write-Output "`n== Çakışma adayı (iki tarafta da değişen) =="
if ($both) { $both | ForEach-Object { Write-Output "  $_" } } else { Write-Output "  (yok)" }

$untracked = @(Invoke-ReportGit ls-files --others --exclude-standard)
$dirty = @(Invoke-ReportGit status --porcelain --untracked-files=no)
Write-Output ("`nYerel durum: {0} değişmiş izlenen dosya, {1} izlenmeyen dosya" -f $dirty.Count, $untracked.Count)
if ($untracked.Count -gt 0) { Write-Output "  Birleştirmeden önce safe_sync.ps1 izlenmeyenleri yedekler." }
