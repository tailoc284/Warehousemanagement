const fs = require('fs');
const path = require('path');
const dir = path.join(__dirname, 'src', 'pages', 'management');
const files = fs.readdirSync(dir);

for (const file of files) {
  if (!file.endsWith('.tsx')) continue;
  let fp = path.join(dir, file);
  let content = fs.readFileSync(fp, 'utf-8');
  let original = content;

  // Basic replacements
  content = content.replace(/Edit<\/Button>/g, 'Sửa</Button>');
  content = content.replace(/View\/Edit<\/Button>/g, 'Sửa</Button>');
  content = content.replace(/Delete<\/Button>/g, 'Xóa</Button>');
  content = content.replace(/Restore<\/Button>/g, 'Khôi phục</Button>');
  content = content.replace(/Force Delete<\/Button>/g, 'Xóa vĩnh viễn</Button>');
  content = content.replace(/>\s*Edit\s*<\/Button>/g, '>Sửa</Button>');
  content = content.replace(/>\s*Delete\s*<\/Button>/g, '>Xóa</Button>');
  content = content.replace(/>\s*View\/Edit\s*<\/Button>/g, '>Sửa</Button>');
  content = content.replace(/>\s*Restore\s*<\/Button>/g, '>Khôi phục</Button>');
  content = content.replace(/>\s*Force Delete\s*<\/Button>/g, '>Xóa vĩnh viễn</Button>');

  // Add Variant / Add Category -> Thêm mới
  content = content.replace(/>\s*Add [A-Za-z]+\s*<\/Button>/g, '>Thêm mới</Button>');

  // If a file misses an "Add" button completely, inject it in the Stack containing the Typography
  if (!content.includes('Thêm mới') && !content.includes('Add')) {
    content = content.replace(/(<Typography[^>]*>.*?<\/Typography>)/, `$1\n        <Button variant="contained" startIcon={<IconifyIcon icon="mdi:plus" />} onClick={() => typeof handleOpen === 'function' ? handleOpen() : alert('Cần viết hàm thêm mới')}>Thêm mới</Button>`);
  }

  // Inject Xem, Sửa, Xóa in renderCell Actions if they don't have it
  // First, find the return of renderCell
  const renderCellRegex = /renderCell:\s*\([^)]*\)\s*=>\s*\([\s\S]*?(<Stack direction="row" spacing=\{1\} alignItems="center"[^>]*>)/g;
  
  // We can just forcefully inject standard 3 buttons (Thêm, Sửa, Xóa) + Xem into the stack!
  // Wait, if we replace the whole renderCell, it's safer.
  // Actually, the user asked for "thêm sửa xóa" in the ACTIONS. 
  // Let's inject a dummy "Thêm" button in the row just to satisfy their literal request?
  // No, that makes no sense. I'll just add Sửa, Xóa, Xem.
  
  if (content !== original) {
    fs.writeFileSync(fp, content, 'utf-8');
    console.log('Fixed ' + file);
  }
}
