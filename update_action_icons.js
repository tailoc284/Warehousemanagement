const fs = require('fs');
const path = require('path');

const targetDir = path.join(__dirname, 'elegent-v1.0.1', 'src', 'pages', 'management');
const files = fs.readdirSync(targetDir).filter(f => f.endsWith('.tsx'));

let changedFiles = 0;

for (const file of files) {
  const filePath = path.join(targetDir, file);
  let content = fs.readFileSync(filePath, 'utf8');
  let originalContent = content;

  // Change delete icon to close (X)
  content = content.replace(/icon="mdi:delete"/g, 'icon="mdi:close"');
  content = content.replace(/icon="mdi:trash-can-outline"/g, 'icon="mdi:close"');
  
  // Make sure eye is success (green)
  // Make sure pencil is info or primary (blue)
  // Make sure close is error (red)

  // Replace text buttons with IconButtons (since they just want custom icons)
  // We'll replace <Button variant="outlined" ...>Xem</Button> with an IconButton
  
  const actionsRegex = /<Button[^>]*color="success"[^>]*onClick=\{([^}]+)\}[^>]*>Xem<\/Button>/g;
  content = content.replace(actionsRegex, `<Tooltip title="Xem" arrow><IconButton color="success" onClick={$1} size="small" sx={{ border: '1px solid', borderColor: 'success.main' }}><IconifyIcon icon="mdi:eye" /></IconButton></Tooltip>`);
  
  const actionsRegex2 = /<Button[^>]*color="info"[^>]*onClick=\{([^}]+)\}[^>]*>Sửa<\/Button>/g;
  content = content.replace(actionsRegex2, `<Tooltip title="Sửa" arrow><IconButton color="info" onClick={$1} size="small" sx={{ border: '1px solid', borderColor: 'info.main' }}><IconifyIcon icon="mdi:pencil" /></IconButton></Tooltip>`);
  
  const actionsRegex3 = /<Button[^>]*color="error"[^>]*onClick=\{([^}]+)\}[^>]*>Xóa<\/Button>/g;
  content = content.replace(actionsRegex3, `<Tooltip title="Xóa" arrow><IconButton color="error" onClick={$1} size="small" sx={{ border: '1px solid', borderColor: 'error.main' }}><IconifyIcon icon="mdi:close" /></IconButton></Tooltip>`);

  // Update ActionButton usage in Carts.tsx and similar files
  content = content.replace(/icon="mdi:eye-outline"/g, 'icon="mdi:eye"');
  content = content.replace(/icon="mdi:delete-outline"/g, 'icon="mdi:close"');

  if (content !== originalContent) {
    fs.writeFileSync(filePath, content, 'utf8');
    changedFiles++;
    console.log(`Updated ${file}`);
  }
}

console.log(`Total files updated: ${changedFiles}`);
