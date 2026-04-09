const fs = require('fs');
const path = require('path');

const targetDir = path.join(__dirname, 'elegent-v1.0.1', 'src', 'pages', 'management');
const files = fs.readdirSync(targetDir).filter(f => f.endsWith('.tsx'));

let changedFiles = 0;

for (const file of files) {
  const filePath = path.join(targetDir, file);
  let content = fs.readFileSync(filePath, 'utf8');
  let originalContent = content;

  // 1. Fix rows={var} to rows={var || []}
  content = content.replace(/rows=\{([a-zA-Z0-9_]+)\}/g, (match, p1) => {
    if (!isNaN(p1) || p1 === 'true' || p1 === 'false') return match;
    return `rows={${p1} || []}`;
  });

  // 2. Add full CRUD buttons to Actions column (for non-trash pages)
  if (!file.includes('Trash')) {
    // Look for the renderCell of actions column
    const actionsRegex = /field:\s*'actions'[\s\S]*?renderCell:\s*\((.*?)\)\s*=>\s*\([\s\S]*?Stack[\s\S]*?\),/g;
    
    content = content.replace(actionsRegex, (match, p1) => {
      // If it already has all 3 buttons (Xem, Sửa, Xóa), we skip or normalize it
      const hasXem = match.includes('Xem') || match.includes('mdi:eye');
      const hasSua = match.includes('Sửa') || match.includes('mdi:pencil');
      const hasXoa = match.includes('Xóa') || match.includes('mdi:delete');
      
      const newRenderCell = `field: 'actions',
      headerName: 'Actions',
      width: 150,
      sortable: false,
      renderCell: (${p1}) => (
        <Stack direction="row" spacing={1} alignItems="center" sx={{ height: '100%' }}>
          <Button variant="outlined" color="success" size="small" startIcon={<IconifyIcon icon="mdi:eye" />} onClick={() => typeof handleOpenDetails === 'function' ? handleOpenDetails(${p1 === 'params' ? 'params.row' : p1}) : alert('Tính năng Xem đang phát triển')} sx={{ textTransform: 'none', borderRadius: 2 }}>Xem</Button>
          <Button variant="outlined" color="info" size="small" startIcon={<IconifyIcon icon="mdi:pencil" />} onClick={() => typeof handleOpen === 'function' ? handleOpen(${p1 === 'params' ? 'params.row' : p1}) : alert('Tính năng Sửa đang phát triển')} sx={{ textTransform: 'none', borderRadius: 2 }}>Sửa</Button>
          <Button variant="outlined" color="error" size="small" startIcon={<IconifyIcon icon="mdi:delete" />} onClick={() => typeof handleDelete === 'function' ? handleDelete(${p1 === 'params' ? 'params.row.id' : p1}) : alert('Tính năng Xóa đang phát triển')} sx={{ textTransform: 'none', borderRadius: 2 }}>Xóa</Button>
        </Stack>
      ),`;

      return newRenderCell;
    });

    // Also check if there's a 'Thêm mới' button at the top header
    // The header is usually <Stack ...><Typography ...>...</Typography><Button ...>Thêm mới</Button></Stack>
    if (!content.includes('Thêm mới') && !content.includes('mdi:plus')) {
       // Too complex to blindly insert into header, but let's see if we can find the title
       const titleRegex = /(<Stack direction="row"[^>]*>[\s\S]*?<Typography[^>]*>.*?<\/Typography>)/;
       content = content.replace(titleRegex, `$1\n        <Button variant="contained" startIcon={<IconifyIcon icon="mdi:plus" />} onClick={() => typeof handleOpen === 'function' ? handleOpen() : alert('Tính năng Thêm đang phát triển')}>Thêm mới</Button>`);
    }
  }

  if (content !== originalContent) {
    fs.writeFileSync(filePath, content, 'utf8');
    changedFiles++;
    console.log(`Updated ${file}`);
  }
}

console.log(`Total files updated: ${changedFiles}`);
