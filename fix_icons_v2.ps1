$files = Get-ChildItem -Path "elegent-v1.0.1\src\pages\management" -Filter "*.tsx" -Recurse
foreach ($file in $files) {
    $content = [System.IO.File]::ReadAllText($file.FullName, [System.Text.Encoding]::UTF8)
    $newContent = $content.Replace('<IconifyIcon icon={icon} width={16} height={16} />', '<IconifyIcon icon={icon} sx={{ fontSize: 18 }} />')
    if ($content -cne $newContent) {
        [System.IO.File]::WriteAllText($file.FullName, $newContent, [System.Text.Encoding]::UTF8)
        Write-Host "Fixed $($file.Name)"
    }
}
Write-Host "Done"
