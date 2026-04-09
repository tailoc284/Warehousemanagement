import os
import re

directory = r"src\pages\management"

for filename in os.listdir(directory):
    if not filename.endswith(".tsx"):
        continue
    
    filepath = os.path.join(directory, filename)
    with open(filepath, 'r', encoding='utf-8') as f:
        content = f.read()
        
    original = content
    
    # Replace "Add Variant" -> "Thêm mới"
    content = re.sub(r'>\s*Add [A-Za-z\s]+</Button>', '>Thêm mới</Button>', content)
    
    if '>Thêm mới</Button>' not in content and '>Add' not in content:
        content = re.sub(
            r'(<Typography variant="h4"[^>]*>.*?</Typography>)',
            r"\1\n        <Button variant=\"contained\" startIcon={<IconifyIcon icon=\"mdi:plus\" />} onClick={() => typeof handleOpen === 'function' ? handleOpen() : alert('Tính năng thêm đang phát triển')}>Thêm mới</Button>",
            content
        )

    # Find the actions column block
    actions_start = content.find("field: 'actions'")
    if actions_start != -1:
        block_start = content.rfind('{', 0, actions_start)
        stack_end = content.find('</Stack>', actions_start)
        if block_start != -1 and stack_end != -1:
            block_end = content.find('}', stack_end)
            if block_end != -1:
                # include the trailing comma if it exists
                if len(content) > block_end + 1 and content[block_end + 1] == ',':
                    block_end += 1
                
                new_actions = """{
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
    }"""
                content = content[:block_start] + new_actions + content[block_end + 1:]
    
    if content != original:
        with open(filepath, 'w', encoding='utf-8') as f:
            f.write(content)
        print(f"Fixed {filename}")

