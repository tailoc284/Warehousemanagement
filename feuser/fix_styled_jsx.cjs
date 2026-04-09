const fs = require('fs');
const path = require('path');

function findJsFiles(dir, results = []) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory() && entry.name !== 'node_modules' && entry.name !== '.next') {
      findJsFiles(fullPath, results);
    } else if (entry.isFile() && (entry.name.endsWith('.js') || entry.name.endsWith('.jsx'))) {
      results.push(fullPath);
    }
  }
  return results;
}

const srcDir = path.join(__dirname, 'src');
const files = findJsFiles(srcDir);
const log = [];

log.push('Found ' + files.length + ' JS files');

let totalFixed = 0;

for (const file of files) {
  let content = fs.readFileSync(file, 'utf8');
  if (!content.includes('<style jsx')) continue;

  log.push('Processing: ' + path.relative(__dirname, file));

  const original = content;
  let result = '';
  let remaining = content;

  while (true) {
    const startTag = remaining.indexOf('<style jsx');
    if (startTag === -1) { result += remaining; break; }

    result += remaining.substring(0, startTag);
    remaining = remaining.substring(startTag);

    const closeAngle = remaining.indexOf('>');
    if (closeAngle === -1) { result += remaining; break; }

    const backtickOpen = remaining.indexOf('{`', closeAngle);
    if (backtickOpen === -1) { result += remaining; break; }

    const backtickClose = remaining.indexOf('`}</style>', backtickOpen);
    if (backtickClose === -1) { result += remaining; break; }

    const cssContent = remaining.substring(backtickOpen + 2, backtickClose);
    const replacement = '<style dangerouslySetInnerHTML={{ __html: `' + cssContent + '` }} />';
    result += replacement;
    remaining = remaining.substring(backtickClose + '`}</style>'.length);
  }

  if (result !== original) {
    fs.writeFileSync(file, result, 'utf8');
    log.push('FIXED: ' + path.relative(__dirname, file));
    totalFixed++;
  }
}

log.push('Done! Fixed ' + totalFixed + ' file(s).');
fs.writeFileSync(path.join(__dirname, 'fix_log_jsx.txt'), log.join('\n'), 'utf8');
