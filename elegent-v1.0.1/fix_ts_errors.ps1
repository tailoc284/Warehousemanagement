$files = Get-ChildItem -Path "src\pages\management" -Filter "*.tsx" -File
foreach ($file in $files) {
    $content = Get-Content -Raw -Path $file.FullName
    $original = $content
    
    # Fix missing Button
    if ($content -match "Cannot find name 'Button'" -or ($file.Name -match "Trash" -and $content -notmatch "\bButton\b.*?from '@mui/material'")) {
        $content = [regex]::Replace($content, "(import \{[^}]*?)( \}[ \r\n]*from '@mui/material';)", "`$1, Button`$2")
    }
    
    # Fix missing IconifyIcon (LiveChat)
    if ($content -match "<IconifyIcon" -and $content -notmatch "import IconifyIcon") {
        $content = "import IconifyIcon from 'components/base/IconifyIcon';`n" + $content
    }

    # Inject missing dummy functions right after "const [loading, setLoading] = useState("
    $dummyFunctions = ""
    if ($content -notmatch "const handleOpenDetails =") {
        $dummyFunctions += "`n  const handleOpenDetails = (row: any) => alert('Tính năng Xem chi tiết đang phát triển');"
    }
    if ($content -notmatch "const handleOpen =") {
        $dummyFunctions += "`n  const handleOpen = (row?: any) => alert('Tính năng Thêm/Sửa đang phát triển');"
    }
    if ($content -notmatch "const handleDelete =") {
        $dummyFunctions += "`n  const handleDelete = (id: any) => alert('Tính năng Xóa đang phát triển');"
    }

    if ($dummyFunctions -ne "") {
        $content = [regex]::Replace($content, "(const \[loading, setLoading\] = useState[^;]+;)", "`$1" + $dummyFunctions)
    }

    if ($content -ne $original) {
        Set-Content -Path $file.FullName -Value $content -NoNewline
        Write-Host "Fixed TS errors in $($file.Name)"
    }
}
