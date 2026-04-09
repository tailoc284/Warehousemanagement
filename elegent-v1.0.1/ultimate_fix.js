const fs = require('fs');
const path = require('path');
const dir = path.join(__dirname, 'src', 'pages', 'management');
const files = fs.readdirSync(dir);
for (const file of files) {
  if (!file.endsWith('.tsx')) continue;
  let fp = path.join(dir, file);
  let content = fs.readFileSync(fp, 'utf-8');
  let original = content;

  // Fix leading commas
  content = content.replace(/\r?\n,\s*IconButton/g, ',\n  IconButton');
  content = content.replace(/\r?\n,\s*Dialog/g, ',\n  Dialog');
  
  // Fix literal backtick n
  content = content.replace(/`n/g, '\n');

  if (content !== original) {
    fs.writeFileSync(fp, content, 'utf-8');
    console.log('Fixed syntax ' + file);
  }
}
