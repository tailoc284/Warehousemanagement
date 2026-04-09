const fs = require('fs');
const path = require('path');

const targetDir = path.join(__dirname, 'elegent-v1.0.1', 'src', 'pages', 'management');
const files = fs.readdirSync(targetDir).filter(f => f.endsWith('.tsx'));

for (const file of files) {
  if (file === 'LiveChat.tsx') continue;
  
  const filePath = path.join(targetDir, file);
  let content = fs.readFileSync(filePath, 'utf8');
  
  const searchStr = "field: 'actions',";
  const startIdx = content.indexOf(searchStr);
  if (startIdx === -1) continue;
  
  // Find the `{` before it
  const blockStart = content.lastIndexOf('{', startIdx);
  
  // Find the closing `}` by counting braces
  let braceCount = 0;
  let blockEnd = -1;
  let p1Match = 'params';

  // Also try to find the params variable name
  const renderCellIdx = content.indexOf('renderCell:', startIdx);
  if (renderCellIdx !== -1) {
    const renderCellEnd = content.indexOf('=>', renderCellIdx);
    if (renderCellEnd !== -1) {
      const paramsStr = content.substring(renderCellIdx + 11, renderCellEnd).trim();
      if (paramsStr.startsWith('(') && paramsStr.endsWith(')')) {
        p1Match = paramsStr.substring(1, paramsStr.length - 1).trim();
      } else {
        p1Match = paramsStr;
      }
    }
  }
  
  for (let i = blockStart; i < content.length; i++) {
    if (content[i] === '{') braceCount++;
    if (content[i] === '}') {
      braceCount--;
      if (braceCount === 0) {
        blockEnd = i;
        break;
      }
    }
  }
  
  if (blockStart !== -1 && blockEnd !== -1) {
    const rowRef = p1Match === 'params' ? 'params.row' : p1Match;
    const idRef = p1Match === 'params' ? 'params.row.id' : p1Match + '.id';
    
    const newBlock = `{
      field: 'actions',
      headerName: 'Actions',
      width: 280,
      sortable: false,
      renderCell: (${p1Match}) => (
        <Stack direction="row" spacing={1} alignItems="center" sx={{ height: '100%' }}>
          <Button variant="outlined" color="success" size="small" startIcon={<IconifyIcon icon="mdi:eye" />} onClick={() => typeof handleOpenDetails === 'function' ? handleOpenDetails(${rowRef}) : alert('Tính năng Xem đang phát triển')} sx={{ textTransform: 'none', borderRadius: 2 }}>Xem</Button>
          <Button variant="outlined" color="info" size="small" startIcon={<IconifyIcon icon="mdi:pencil" />} onClick={() => typeof handleOpen === 'function' ? handleOpen(${rowRef}) : alert('Tính năng Sửa đang phát triển')} sx={{ textTransform: 'none', borderRadius: 2 }}>Sửa</Button>
          <Button variant="outlined" color="error" size="small" startIcon={<IconifyIcon icon="mdi:delete" />} onClick={() => typeof handleDelete === 'function' ? handleDelete(${idRef}) : alert('Tính năng Xóa đang phát triển')} sx={{ textTransform: 'none', borderRadius: 2 }}>Xóa</Button>
        </Stack>
      ),
    }`;
    
    content = content.substring(0, blockStart) + newBlock + content.substring(blockEnd + 1);
    fs.writeFileSync(filePath, content, 'utf8');
    console.log('Fixed ' + file);
  }
}
