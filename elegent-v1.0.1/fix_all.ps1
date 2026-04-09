$dir = "d:\Đồ án CSharp\Warehousemanagement\elegent-v1.0.1\src\pages\management"
$files = Get-ChildItem -Path $dir -Filter "*.tsx"

foreach ($f in $files) {
    if ($f.Name -eq "LiveChat.tsx") { continue }
    $content = Get-Content $f.FullName -Raw
    $modified = $false

    if ($content.Contains("`n, IconButton")) {
        $content = $content.Replace("`n, IconButton", ",`n  IconButton")
        $modified = $true
    }
    if ($content.Contains("`r`n, IconButton")) {
        $content = $content.Replace("`r`n, IconButton", ",`r`n  IconButton")
        $modified = $true
    }
    
    if ($content.Contains("`n, Dialog")) {
        $content = $content.Replace("`n, Dialog", ",`n  Dialog")
        $modified = $true
    }
    if ($content.Contains("`r`n, Dialog")) {
        $content = $content.Replace("`r`n, Dialog", ",`r`n  Dialog")
        $modified = $true
    }

    if ($content.Contains("``n")) {
        $content = $content.Replace("``n", "`n")
        $modified = $true
    }

    if ($modified) {
        Set-Content -Path $f.FullName -Value $content -Encoding UTF8
        Write-Host "Fixed syntax in $($f.Name)"
    }
}
