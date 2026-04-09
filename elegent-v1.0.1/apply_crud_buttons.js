const fs = require('fs');
const path = require('path');
const dir = path.join(__dirname, 'src', 'pages', 'management');

if (!fs.existsSync(dir)) {
  console.log('Dir not found', dir);
  process.exit(1);
}

const files = fs.readdirSync(dir);

for (const file of files) {
  if (!file.endsWith('.tsx')) continue;
  let fp = path.join(dir, file);
  let content = fs.readFileSync(fp, 'utf-8');
  let original = content;

  // 1. Rename existing buttons
  content = content.replace(/>\s*Edit\s*<\/Button>/g, '>Sửa</Button>');
  content = content.replace(/>\s*View\/Edit\s*<\/Button>/g, '>Sửa</Button>');
  content = content.replace(/>\s*Delete\s*<\/Button>/g, '>Xóa</Button>');
  content = content.replace(/>\s*Add [A-Za-z\s]+<\/Button>/g, '>Thêm mới</Button>');
  content = content.replace(/>\s*View\s*<\/Button>/g, '>Xem</Button>');
  
  // Replace Restore & Force Delete with Vietnamese
  content = content.replace(/>\s*Restore\s*<\/Button>/g, '>Khôi phục</Button>');
  content = content.replace(/>\s*Force Delete\s*<\/Button>/g, '>Xóa vĩnh viễn</Button>');

  // 2. Ensure Add button in header
  if (!content.includes('>Thêm mới</Button>')) {
     const headerRegex = /(<Stack direction="row" justifyContent="space-between" alignItems="center"[^>]*>[\s\S]*?<Typography[^>]*>.*?<\/Typography>)/;
     content = content.replace(headerRegex, `$1\n        <Button variant="contained" startIcon={<IconifyIcon icon="mdi:plus" />} onClick={() => typeof handleOpen === 'function' ? handleOpen() : alert('Cần viết thêm hàm handleOpen cho mục này')}>Thêm mới</Button>`);
  }

  // 3. Ensure Actions column has Thêm, Sửa, Xóa (if they are completely missing Edit/Delete)
  // For files like Carts.tsx that only have Xóa
  if (!content.includes('>Sửa</Button>') && !file.includes('Trash')) {
    content = content.replace(/(<Stack direction="row" spacing=\{1\} alignItems="center" sx=\{\{ height: '100%' \}\}>)/, 
      `$1\n          <Button variant="outlined" color="info" size="small" startIcon={<IconifyIcon icon="mdi:pencil" />} onClick={() => typeof handleOpen === 'function' ? handleOpen(params.row) : alert('Cần viết hàm handleOpen')} sx={{ textTransform: 'none', borderRadius: 2 }}>Sửa</Button>`);
  }

  // Inject 'Xem' button if not present
  if (!content.includes('>Xem</Button>') && !content.includes('View Details') && !file.includes('Trash')) {
    content = content.replace(/(<Stack direction="row" spacing=\{1\} alignItems="center" sx=\{\{ height: '100%' \}\}>)/, 
      `$1\n          <Button variant="outlined" color="success" size="small" startIcon={<IconifyIcon icon="mdi:eye" />} onClick={() => typeof handleOpenDetails === 'function' ? handleOpenDetails(params.row) : alert('Cần viết hàm handleOpenDetails')} sx={{ textTransform: 'none', borderRadius: 2 }}>Xem</Button>`);
  }

  // For Recycle Bin, ensure they have exactly what they want
  if (file.includes('Trash')) {
    if (!content.includes('>Sửa</Button>')) {
       content = content.replace(/(<Stack direction="row" spacing=\{1\} alignItems="center" sx=\{\{ height: '100%' \}\}>)/, 
         `$1\n          <Button variant="outlined" color="info" size="small" startIcon={<IconifyIcon icon="mdi:pencil" />} onClick={() => typeof handleOpen === 'function' ? handleOpen(params.row) : alert('Chưa hỗ trợ Sửa trong thùng rác')} sx={{ textTransform: 'none', borderRadius: 2 }}>Sửa</Button>`);
    }
    if (!content.includes('>Xóa</Button>') && !content.includes('Xóa vĩnh viễn')) {
       content = content.replace(/(<Stack direction="row" spacing=\{1\} alignItems="center" sx=\{\{ height: '100%' \}\}>)/, 
         `$1\n          <Button variant="outlined" color="error" size="small" startIcon={<IconifyIcon icon="mdi:delete" />} onClick={() => alert('Chưa hỗ trợ Xóa trong thùng rác')} sx={{ textTransform: 'none', borderRadius: 2 }}>Xóa</Button>`);
    }
  }

  if (content !== original) {
    fs.writeFileSync(fp, content, 'utf-8');
    console.log('Updated ' + file);
  }
}
