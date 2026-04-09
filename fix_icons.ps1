$dir = "d:\Đồ án CSharp\Warehousemanagement\elegent-v1.0.1\src\pages\management"
$files = Get-ChildItem -Path $dir -Filter "*.tsx" -Recurse

$count = 0
foreach ($file in $files) {
    $content = Get-Content $file.FullName -Raw
    $newContent = $content -replace '<IconifyIcon icon=\{icon\} width=\{16\} height=\{16\} \/>', '<IconifyIcon icon={icon} fontSize="1.2rem" />'
    
    if ($content -cne $newContent) {
        [IO.File]::WriteAllText($file.FullName, $newContent)
        $count++
        Write-Host "Fixed $($file.Name)"
    }
}
Write-Host "Total fixed: $count"
