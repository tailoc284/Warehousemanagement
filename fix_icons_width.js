const fs = require('fs');
const path = require('path');
const dir = path.join(__dirname, 'elegent-v1.0.1', 'src', 'pages', 'management');
const files = fs.readdirSync(dir).filter(f => f.endsWith('.tsx'));

let count = 0;
for (const file of files) {
  const filePath = path.join(dir, file);
  let content = fs.readFileSync(filePath, 'utf8');
  
  const searchStr = '<IconifyIcon icon={icon} width={16} height={16} />';
  const replaceStr = '<IconifyIcon icon={icon} fontSize="1.2rem" />';
  
  if (content.includes(searchStr)) {
    content = content.split(searchStr).join(replaceStr);
    fs.writeFileSync(filePath, content, 'utf8');
    count++;
    console.log('Fixed ' + file);
  }
}
console.log('Total fixed: ' + count);
