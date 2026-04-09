const fs = require('fs');
const path = require('path');

const targetDir = 'src/pages/management';
const files = fs.readdirSync(targetDir).filter(f => f.endsWith('.tsx'));
let log = '';
for (const file of files) {
  const filePath = path.join(targetDir, file);
  let content = fs.readFileSync(filePath, 'utf8');
  let changed = false;
  const newContent = content.replace(/<Box\s+sx={\{\s*width:\s*'100%'\s*\}}>/g, (match) => {
    changed = true;
    return `<Box sx={{ width: '100%', overflowX: 'auto' }}>`;
  });
  if (changed) {
    fs.writeFileSync(filePath, newContent, 'utf8');
    log += `Updated ${file}\n`;
  }
}
fs.writeFileSync('refactor_forms_log.txt', log, 'utf8');
