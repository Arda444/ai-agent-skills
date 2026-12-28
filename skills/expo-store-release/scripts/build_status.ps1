<#
.SYNOPSIS
  EAS geçmişini platforma ve profile göre görüntüler.
.EXAMPLE
  ./build_status.ps1 -Project . -Platform ios -Limit 3 -DryRun
#>
param(
    [string]$Project = '.',
    [ValidateSet('all','ios','android')][string]$Platform = 'all',
    [ValidateRange(1,100)][int]$Limit = 5,
    [ValidatePattern('^[a-zA-Z0-9_.-]+$')][string]$Profile,
    [switch]$DryRun,
    [switch]$Help
)

if ($Help) {
    Write-Output 'build_status.ps1 [-Project klasör] [-Platform all|ios|android] [-Limit sayı] [-Profile profil] [-DryRun]'
    Write-Output 'Yalnız mevcut EAS işlerini listeler. Önizleme modunda ağ bağlantısı kurmaz.'
    exit 0
}
$easArgs = @('build:list', '--json', '--non-interactive', '--limit', "$Limit")
if ($Platform -ne 'all') { $easArgs += @('--platform', $Platform) }
if ($Profile) { $easArgs += @('--build-profile', $Profile) }
if ($DryRun) {
    Write-Output ('eas ' + ($easArgs -join ' '))
    exit 0
}

$ErrorActionPreference = 'Stop'
if (-not (Test-Path -LiteralPath $Project -PathType Container)) {
    Write-Output 'Proje klasörü bulunamadı.'
    exit 1
}
$cli = Get-Command eas -CommandType Application,ExternalScript -ErrorAction SilentlyContinue | Select-Object -First 1
if (-not $cli) {
    Write-Output 'EAS CLI bulunamadı. Kurulumu doğrulayın.'
    exit 1
}
Push-Location -LiteralPath $Project
try {
    $raw = & $cli.Source @easArgs 2>$null
    if ($LASTEXITCODE -ne 0 -or -not $raw) { throw 'EAS' }
    $jobs = ($raw -join [Environment]::NewLine) | ConvertFrom-Json
    if (-not $jobs) { Write-Output 'Bu seçim için derleme kaydı bulunamadı.' }
    foreach ($job in $jobs) {
        $link = 'https://expo.dev/accounts/{0}/projects/{1}/builds/{2}' -f $job.project.ownerAccount.name, $job.project.slug, $job.id
        Write-Output ('{0} {1} {2} ({3}) {4} {5} {6}' -f $job.platform, $job.buildProfile, $job.appVersion, $job.appBuildVersion, $job.status, $job.createdAt, $link)
        if ($job.status -eq 'ERRORED') {
            Write-Output 'Hata ayrıntılarını iş bağlantısından inceleyin.'
        }
    }
} catch {
    Write-Output 'EAS geçmişi okunamadı. Oturumu, proje erişimini ve profil seçimini doğrulayın.'
    exit 1
} finally {
    Pop-Location
}
