const fs = require('fs');
const path = require('path');
const dir = path.join(__dirname, 'src', 'pages', 'management');
const files = fs.readdirSync(dir);
for (const file of files) {
  if (!file.endsWith('.tsx')) continue;
  const fp = path.join(dir, file);
  let content = fs.readFileSync(fp, 'utf-8');
  let original = content;

  // Normalize newlines
  content = content.split('\r\n').join('\n');
  
  // Fix comma at start of line
  content = content.replace(/\n,\s*Dialog, DialogTitle/g, '\n  Dialog, DialogTitle');
  
  // Fix PowerShell literal backtick n
  content = content.replace(/`n/g, '\n');

  if (content !== original) {
    fs.writeFileSync(fp, content, 'utf-8');
    console.log('Fixed ' + file);
  }
}
