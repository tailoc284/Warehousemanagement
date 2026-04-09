const fs = require('fs');
const path = require('path');
const dir = path.join(__dirname, 'src', 'pages', 'management');
const files = fs.readdirSync(dir);
for (const file of files) {
  if (!file.endsWith('.tsx')) continue;
  const fp = path.join(dir, file);
  let content = fs.readFileSync(fp, 'utf-8');
  let original = content;

  // Add Dialog imports if missing, but View Details exists
  if (content.includes('DialogTitle>View Details')) {
    if (!content.includes('DialogTitle,') && !content.includes(', DialogTitle')) {
      content = content.replace("} from '@mui/material';", "  Dialog,\n  DialogTitle,\n  DialogContent,\n  DialogActions,\n} from '@mui/material';");
    }
  }

  // Clean up any comma syntax errors in imports
  // E.g. Button,\n, Dialog -> Button,\n  Dialog
  content = content.replace(/,\s*,\s*Dialog,/g, ',\n  Dialog,');
  content = content.replace(/,\r?\n\s*,\s*Dialog/g, ',\n  Dialog');
  content = content.replace(/Button,\s*,\s*Dialog/g, 'Button,\n  Dialog');

  // Fix PowerShell's literal backtick n if present
  content = content.replace(/`n/g, '\n');

  if (content !== original) {
    fs.writeFileSync(fp, content, 'utf-8');
    console.log('Fixed imports in ' + file);
  }
}
