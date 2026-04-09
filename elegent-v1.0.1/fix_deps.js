const fs = require('fs');
const path = require('path');
const dir = path.join(__dirname, 'src', 'pages', 'management');
const files = fs.readdirSync(dir);
for (const file of files) {
  if (!file.endsWith('.tsx')) continue;
  let fp = path.join(dir, file);
  let content = fs.readFileSync(fp, 'utf-8');
  let original = content;

  if (file.endsWith('Trash.tsx') && !content.match(/\bButton\b.*from\s+'@mui\/material'/s)) {
    content = content.replace(/from\s+'@mui\/material';/, "  Button,\n} from '@mui/material';");
  }

  if (file === 'Carts.tsx') {
    content = content.replace(/IconButton,\s*IconButton,/g, 'IconButton,');
    content = content.replace(/IconButton,\r?\n\s*IconButton\s*\}/g, 'IconButton }');
  }

  if (content !== original) {
    fs.writeFileSync(fp, content, 'utf-8');
    console.log('Fixed ' + file);
  }
}
