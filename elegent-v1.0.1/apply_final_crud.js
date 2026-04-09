const fs = require('fs');
const path = require('path');

const dir = path.join(__dirname, 'src', 'pages', 'management');
const files = fs.readdirSync(dir);

for (const file of files) {
  if (!file.endsWith('.tsx')) continue;
  let fp = path.join(dir, file);
  let content = fs.readFileSync(fp, 'utf-8');
  let original = content;

  // Header Add Button
  content = content.replace(/>\s*Add [A-Za-z\s]+<\/Button>/g, '>Thêm mới</Button>');
  if (!content.includes('>Thêm mới</Button>')) {
     content = content.replace(/(<Typography variant="h4"[^>]*>.*?<\/Typography>)/, `$1\n        <Button variant="contained" startIcon={<IconifyIcon icon="mdi:plus" />} onClick={() => typeof handleOpen === 'function' ? handleOpen() : alert('Tính năng thêm đang phát triển')}>Thêm mới</Button>`);
  }

  const searchStr = "field: 'actions'";
  const actionsStart = content.indexOf(searchStr);
  
  if (actionsStart !== -1) {
     const blockStart = content.lastIndexOf('{', actionsStart);
     let stackEnd = content.indexOf('</Stack>', actionsStart);
     if (blockStart !== -1 && stackEnd !== -1) {
         let blockEnd = content.indexOf('}', stackEnd);
         if (blockEnd !== -1) {
             // If there's a comma right after }, include it
             if (content.length > blockEnd + 1 && content[blockEnd + 1] === ',') {
                 blockEnd++;
             }
             const newActions = `{
      field: 'actions',
      headerName: 'Actions',
      width: 320,
      renderCell: (params) => (
        <Stack direction="row" spacing={1} alignItems="center" sx={{ height: '100%' }}>
          <Button variant="outlined" color="success" size="small" startIcon={<IconifyIcon icon="mdi:eye" />} onClick={() => typeof handleOpenDetails === 'function' ? handleOpenDetails(params.row) : alert('Tính năng Xem đang phát triển')} sx={{ textTransform: 'none', borderRadius: 2 }}>
            Xem
          </Button>
          <Button variant="outlined" color="info" size="small" startIcon={<IconifyIcon icon="mdi:pencil" />} onClick={() => typeof handleOpen === 'function' ? handleOpen(params.row) : (typeof handleRestore === 'function' ? handleRestore(params.row.id) : alert('Tính năng Sửa đang phát triển'))} sx={{ textTransform: 'none', borderRadius: 2 }}>
            Sửa
          </Button>
          <Button variant="outlined" color="error" size="small" startIcon={<IconifyIcon icon="mdi:delete" />} onClick={() => typeof handleDelete === 'function' ? handleDelete(params.row.id) : (typeof handleForceDelete === 'function' ? handleForceDelete(params.row.id) : alert('Tính năng Xóa đang phát triển'))} sx={{ textTransform: 'none', borderRadius: 2 }}>
            Xóa
          </Button>
        </Stack>
      ),
    }`;
             content = content.substring(0, blockStart) + newActions + content.substring(blockEnd + 1);
         }
     }
  }

  if (content !== original) {
    fs.writeFileSync(fp, content, 'utf-8');
    console.log('Fixed ' + file);
  }
}
