const fs = require('fs');
const path = require('path');
const dir = path.join(__dirname, 'src', 'pages', 'management');

if (!fs.existsSync(dir)) {
  console.log('Dir not found');
  process.exit(1);
}

const files = fs.readdirSync(dir);

for (const file of files) {
  if (!file.endsWith('.tsx')) continue;
  let fp = path.join(dir, file);
  let content = fs.readFileSync(fp, 'utf-8');
  let original = content;

  // 1. Replace Add buttons
  content = content.replace(/>\s*Add [A-Za-z\s]+<\/Button>/g, '>Thêm mới</Button>');

  // 2. Inject Thêm mới if totally missing
  if (!content.includes('>Thêm mới</Button>')) {
     content = content.replace(/(<Typography variant="h4"[^>]*>.*?<\/Typography>)/, `$1\n        <Button variant="contained" startIcon={<IconifyIcon icon="mdi:plus" />} onClick={() => typeof handleOpen === 'function' ? handleOpen() : alert('Tính năng thêm đang phát triển')}>Thêm mới</Button>`);
  }

  // 3. Brutally replace the ENTIRE actions column to standard Thêm Sửa Xóa Xem
  const standardActions = `{
      field: 'actions',
      headerName: 'Actions',
      width: 320,
      renderCell: (params) => (
        <Stack direction="row" spacing={1} alignItems="center" sx={{ height: '100%' }}>
          <Button variant="outlined" color="success" size="small" startIcon={<IconifyIcon icon="mdi:eye" />} onClick={() => typeof handleOpenDetails === 'function' ? handleOpenDetails(params.row) : alert('Tính năng Xem đang phát triển')} sx={{ textTransform: 'none', borderRadius: 2 }}>
            Xem
          </Button>
          <Button variant="outlined" color="info" size="small" startIcon={<IconifyIcon icon="mdi:pencil" />} onClick={() => typeof handleOpen === 'function' ? handleOpen(params.row) : (typeof handleRestore === 'function' ? handleRestore(params.row.id) : alert('Tính năng Sửa đang phát triển'))} sx={{ textTransform: 'none', borderRadius: 2 }}>
            Sửa
          </Button>
          <Button variant="outlined" color="error" size="small" startIcon={<IconifyIcon icon="mdi:delete" />} onClick={() => typeof handleDelete === 'function' ? handleDelete(params.row.id) : (typeof handleForceDelete === 'function' ? handleForceDelete(params.row.id) : alert('Tính năng Xóa đang phát triển'))} sx={{ textTransform: 'none', borderRadius: 2 }}>
            Xóa
          </Button>
        </Stack>
      ),
    }`;

  // Find the exact field: 'actions' block and replace it
  const actionRegex = /\{\s*field:\s*'actions'[\s\S]*?renderCell:\s*\([^)]*\)\s*=>\s*\([\s\S]*?<\/Stack>\s*\),?\s*\}/g;
  
  if (actionRegex.test(content)) {
    content = content.replace(actionRegex, standardActions);
  }

  if (content !== original) {
    fs.writeFileSync(fp, content, 'utf-8');
    console.log('Fixed ' + file);
  }
}
