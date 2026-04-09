$files = Get-ChildItem -Path "src\pages\management" -Filter "*.tsx" -File
foreach ($file in $files) {
    $content = Get-Content -Raw -Path $file.FullName
    $original = $content
    
    # Check if "Thêm mới" exists, if not, inject it next to the h4 title!
    if ($content -notmatch "Thêm mới") {
        $content = [regex]::Replace($content, '(<Typography[^>]*>.*?</Typography>)', "`$1`r`n        <Button variant=`"contained`" startIcon={<IconifyIcon icon=`"mdi:plus`" />} onClick={() => typeof handleOpen === 'function' ? handleOpen() : alert('Tính năng Thêm đang phát triển')}>Thêm mới</Button>", [System.Text.RegularExpressions.RegexOptions]::IgnoreCase)
    }

    # Check if Actions has Sửa, Xóa, Xem. If not, add them!
    if ($content -notmatch ">Sửa</Button>") {
        $content = [regex]::Replace($content, '(<Stack direction="row" spacing=\{1\} alignItems="center"[^>]*>)', "`$1`r`n          <Button variant=`"outlined`" color=`"info`" size=`"small`" startIcon={<IconifyIcon icon=`"mdi:pencil`" />} onClick={() => typeof handleOpen === 'function' ? handleOpen(params.row) : alert('Tính năng Sửa đang phát triển')} sx={{ textTransform: 'none', borderRadius: 2 }}>Sửa</Button>", [System.Text.RegularExpressions.RegexOptions]::IgnoreCase)
    }
    
    if ($content -notmatch ">Xóa</Button>" -and $content -notmatch "Xóa vĩnh viễn") {
        $content = [regex]::Replace($content, '(<Stack direction="row" spacing=\{1\} alignItems="center"[^>]*>)', "`$1`r`n          <Button variant=`"outlined`" color=`"error`" size=`"small`" startIcon={<IconifyIcon icon=`"mdi:delete`" />} onClick={() => typeof handleDelete === 'function' ? handleDelete(params.row.id) : alert('Tính năng Xóa đang phát triển')} sx={{ textTransform: 'none', borderRadius: 2 }}>Xóa</Button>", [System.Text.RegularExpressions.RegexOptions]::IgnoreCase)
    }

    if ($content -notmatch ">Xem</Button>") {
        $content = [regex]::Replace($content, '(<Stack direction="row" spacing=\{1\} alignItems="center"[^>]*>)', "`$1`r`n          <Button variant=`"outlined`" color=`"success`" size=`"small`" startIcon={<IconifyIcon icon=`"mdi:eye`" />} onClick={() => typeof handleOpenDetails === 'function' ? handleOpenDetails(params.row) : alert('Tính năng Xem đang phát triển')} sx={{ textTransform: 'none', borderRadius: 2 }}>Xem</Button>", [System.Text.RegularExpressions.RegexOptions]::IgnoreCase)
    }

    if ($content -ne $original) {
        Set-Content -Path $file.FullName -Value $content -NoNewline
        Write-Host "Injected missing CRUD buttons in $($file.Name)"
    }
}
