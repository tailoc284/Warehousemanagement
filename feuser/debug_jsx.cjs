const fs = require('fs');
const c = fs.readFileSync('src/app/(site)/page.js', 'utf8');
const idx = c.indexOf('<style jsx');
process.stdout.write('has_jsx=' + c.includes('<style jsx') + '\n');
process.stdout.write('idx=' + idx + '\n');
if (idx >= 0) {
  process.stdout.write('snippet=' + c.substring(idx, idx + 100) + '\n');
}
