const fs = require('fs');
const path = require('path');

function log(msg) {
  fs.appendFileSync('inject_log.txt', msg + '\n');
}

try {
  const dir = path.join(__dirname, 'src', 'pages', 'management');
  log('Dir: ' + dir);
  const files = fs.readdirSync(dir);

  for (const file of files) {
    if (!file.endsWith('.tsx')) continue;
    if (file === 'LiveChat.tsx') continue;
    
    const filePath = path.join(dir, file);
    let content = fs.readFileSync(filePath, 'utf-8');
    
    if (content.includes('mdi:eye')) {
      log(`Skipping ${file} (already has view)`);
      continue;
    }
    
    log(`Processing ${file}...`);
    let modified = false;
    
    if (!content.includes('const [detailsOpen')) {
      content = content.replace(
        /const \[loading, setLoading\] = useState\(.*?\);/,
        `const [loading, setLoading] = useState(true);\n  const [detailsOpen, setDetailsOpen] = useState(false);\n  const [viewItem, setViewItem] = useState<any>(null);\n\n  const handleOpenDetails = (item: any) => {\n    setViewItem(item);\n    setDetailsOpen(true);\n  };`
      );
      modified = true;
    }

    if (!content.includes('handleOpenDetails(params.row)') && modified) {
      const stackRegex = /<Stack direction="row" spacing=\{1\} alignItems="center" sx=\{\{\s*height:\s*'100%'\s*\}\}>/;
      if (stackRegex.test(content)) {
        content = content.replace(
          stackRegex,
          `<Stack direction="row" spacing={1} alignItems="center" sx={{ height: '100%' }}>\n          <IconButton size="small" onClick={() => handleOpenDetails(params.row)} title="View Details" sx={{ bgcolor: 'success.main', color: 'white', '&:hover': { bgcolor: 'success.dark' }, p: 0.5, borderRadius: 1.5, boxShadow: '0 2px 4px rgba(0,230,118,0.2)' }}>\n            <IconifyIcon icon="mdi:eye" fontSize="small" />\n          </IconButton>`
        );
      }
    }

    if (!content.includes('<DialogTitle>View Details</DialogTitle>') && modified) {
      const lastBoxRegex = /<\/Box>\s*\);\s*};/s;
      if (lastBoxRegex.test(content)) {
        content = content.replace(
          lastBoxRegex,
          `  <Dialog open={detailsOpen} onClose={() => setDetailsOpen(false)} maxWidth="sm" fullWidth>\n        <DialogTitle>View Details</DialogTitle>\n        <DialogContent>\n          <Stack spacing={2} sx={{ mt: 1 }}>\n            {viewItem && Object.entries(viewItem).map(([key, value]) => (\n              <Box key={key}>\n                <Typography variant="subtitle2" color="text.secondary" sx={{ textTransform: 'capitalize' }}>{key}</Typography>\n                <Typography variant="body1" sx={{ wordBreak: 'break-all' }}>{typeof value === 'object' ? JSON.stringify(value) : String(value)}</Typography>\n              </Box>\n            ))}\n          </Stack>\n        </DialogContent>\n        <DialogActions>\n          <Button onClick={() => setDetailsOpen(false)} variant="contained">Close</Button>\n        </DialogActions>\n      </Dialog>\n    </Box>\n  );\n};`
        );
      }
    }

    if (content.includes('IconButton') && !content.includes('IconButton,')) {
      const importMuiRegex = /import \{(.*?)\} from '@mui\/material';/s;
      content = content.replace(importMuiRegex, (match, p1) => {
        if (!p1.includes('IconButton')) {
          return `import {${p1}, IconButton } from '@mui/material';`;
        }
        return match;
      });
    }
    
    if (modified) {
      fs.writeFileSync(filePath, content, 'utf-8');
      log(`Updated ${file}`);
    }
  }
  log("Done");
} catch (e) {
  log("Error: " + e.stack);
}
