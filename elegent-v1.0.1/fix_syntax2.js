const fs = require('fs');
const path = require('path');
const dir = path.join(__dirname, 'src', 'pages', 'management');
const files = fs.readdirSync(dir);
fs.writeFileSync('fix_log.txt', ''); // clear log

for (const file of files) {
  if (!file.endsWith('.tsx')) continue;
  const fp = path.join(dir, file);
  let content = fs.readFileSync(fp, 'utf-8');
  let original = content;

  // replace all variations of the syntax error
  content = content.split('\r\n, Dialog').join('\r\n  Dialog');
  content = content.split('\n, Dialog').join('\n  Dialog');
  content = content.split('Button,\n, Dialog').join('Button,\n  Dialog');
  content = content.split('Button,\r\n, Dialog').join('Button,\r\n  Dialog');

  content = content.split('`n').join('\n');

  if (content !== original) {
    fs.writeFileSync(fp, content, 'utf-8');
    fs.appendFileSync('fix_log.txt', 'Fixed ' + file + '\n');
  }
}
fs.appendFileSync('fix_log.txt', 'Done\n');
