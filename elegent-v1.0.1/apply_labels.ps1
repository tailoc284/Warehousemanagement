$files = Get-ChildItem -Path "src\pages\management" -Filter "*.tsx" -File
foreach ($file in $files) {
    $content = Get-Content -Raw -Path $file.FullName
    $original = $content

    $content = [regex]::Replace($content, '>\s*Add\s+[^<]+?</Button>', '>Thêm mới</Button>')
    $content = [regex]::Replace($content, '>\s*Edit\s*</Button>', '>Sửa</Button>')
    $content = [regex]::Replace($content, '>\s*Delete\s*</Button>', '>Xóa</Button>')
    $content = [regex]::Replace($content, '>\s*View/Edit\s*</Button>', '>Sửa</Button>')
    $content = [regex]::Replace($content, '>\s*Restore\s*</Button>', '>Khôi phục</Button>')
    $content = [regex]::Replace($content, '>\s*Force Delete\s*</Button>', '>Xóa vĩnh viễn</Button>')
    $content = [regex]::Replace($content, '>\s*View\s*</Button>', '>Xem</Button>')

    if ($content -ne $original) {
        Set-Content -Path $file.FullName -Value $content -NoNewline
        Write-Host "Updated UI text in $($file.Name)"
    }
}
