const fs = require('fs');
const path = require('path');
const dir = path.join(__dirname, 'src', 'pages', 'management');
const files = fs.readdirSync(dir);

for (const file of files) {
  if (!file.endsWith('.tsx') || file === 'LiveChat.tsx') continue;
  
  const fp = path.join(dir, file);
  let content = fs.readFileSync(fp, 'utf-8');
  let original = content;

  // 1. Check if already injected
  if (content.includes('mdi:eye') && !content.includes('restore') && !content.includes('forceDelete')) {
    // If it's a main page and already has mdi:eye (like Products.tsx), skip
    // Wait, let's just use a state check
  }
  
  let modified = false;

  // 2. Inject state
  if (!content.includes('const [detailsOpen')) {
    content = content.replace(
      /const \[loading, setLoading\] = useState\(.*?\);/,
      `const [loading, setLoading] = useState(true);\n  const [detailsOpen, setDetailsOpen] = useState(false);\n  const [viewItem, setViewItem] = useState<any>(null);\n\n  const handleOpenDetails = (item: any) => {\n    setViewItem(item);\n    setDetailsOpen(true);\n  };`
    );
    modified = true;
  }

  // 3. Inject Button
  if (!content.includes('handleOpenDetails(params.row)') && modified) {
    const stackRegex = /<Stack direction="row" spacing=\{1\}( alignItems="center" sx=\{\{ height: '100%' \}\})?>/;
    if (stackRegex.test(content)) {
      content = content.replace(
        stackRegex,
        (match) => `${match}\n          <IconButton size="small" onClick={() => handleOpenDetails(params.row)} title="View Details" sx={{ bgcolor: 'success.main', color: 'white', '&:hover': { bgcolor: 'success.dark' }, p: 0.5, borderRadius: 1.5, boxShadow: '0 2px 4px rgba(0,230,118,0.2)' }}>\n            <IconifyIcon icon="mdi:eye" fontSize="small" />\n          </IconButton>`
      );
    }
  }

  // 4. Inject Dialog
  if (!content.includes('<DialogTitle>View Details</DialogTitle>') && modified) {
    const lastBoxRegex = /<\/Box>\s*\);\s*};/s;
    if (lastBoxRegex.test(content)) {
      content = content.replace(
        lastBoxRegex,
        `  <Dialog open={detailsOpen} onClose={() => setDetailsOpen(false)} maxWidth="sm" fullWidth>\n        <DialogTitle>View Details</DialogTitle>\n        <DialogContent>\n          <Stack spacing={2} sx={{ mt: 1 }}>\n            {viewItem && Object.entries(viewItem).map(([key, value]) => (\n              <Box key={key}>\n                <Typography variant="subtitle2" color="text.secondary" sx={{ textTransform: 'capitalize' }}>{key}</Typography>\n                <Typography variant="body1" sx={{ wordBreak: 'break-all' }}>{typeof value === 'object' ? JSON.stringify(value) : String(value)}</Typography>\n              </Box>\n            ))}\n          </Stack>\n        </DialogContent>\n        <DialogActions>\n          <Button onClick={() => setDetailsOpen(false)} variant="contained">Close</Button>\n        </DialogActions>\n      </Dialog>\n    </Box>\n  );\n};`
      );
    }
  }

  // 5. Inject Imports
  if (modified) {
    const needed = ['IconButton', 'Dialog', 'DialogTitle', 'DialogContent', 'DialogActions', 'Button', 'Stack', 'Typography', 'Box'];
    let importMatch = content.match(/import\s+\{([^}]+)\}\s+from\s+'@mui\/material';/s);
    if (importMatch) {
      let imports = importMatch[1].split(',').map(s => s.trim()).filter(s => s);
      for (const n of needed) {
        if (!imports.includes(n)) {
          imports.push(n);
        }
      }
      content = content.replace(/import\s+\{([^}]+)\}\s+from\s+'@mui\/material';/s, `import {\n  ${imports.join(',\n  ')}\n} from '@mui/material';`);
    }
  }

  if (content !== original) {
    fs.writeFileSync(fp, content, 'utf-8');
    console.log('Processed ' + file);
  }
}
console.log('Done');
