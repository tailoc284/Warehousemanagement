const fs = require('fs');
const path = require('path');

const targetDir = path.join(__dirname, 'elegent-v1.0.1', 'src', 'pages', 'management');
const files = fs.readdirSync(targetDir).filter(f => f.endsWith('.tsx'));

let changedFiles = 0;

for (const file of files) {
  const filePath = path.join(targetDir, file);
  let content = fs.readFileSync(filePath, 'utf8');
  let originalContent = content;

  // Change eye-outline to eye
  content = content.replace(/icon="mdi:eye-outline"/g, 'icon="mdi:eye"');
  
  // Change pencil-outline to pencil
  content = content.replace(/icon="mdi:pencil-outline"/g, 'icon="mdi:pencil"');
  
  // Make sure delete uses close (just in case)
  content = content.replace(/icon="mdi:delete-outline"/g, 'icon="mdi:close"');
  content = content.replace(/icon="mdi:delete"/g, 'icon="mdi:close"');

  if (content !== originalContent) {
    fs.writeFileSync(filePath, content, 'utf8');
    changedFiles++;
    console.log(`Updated ${file}`);
  }
}

console.log(`Total files updated: ${changedFiles}`);
