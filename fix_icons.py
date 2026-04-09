import os
import glob

# Ensure UTF-8 encoding
dir_path = os.path.join(os.getcwd(), 'elegent-v1.0.1', 'src', 'pages', 'management')
files = glob.glob(os.path.join(dir_path, '*.tsx'))

count = 0
for file in files:
    with open(file, 'r', encoding='utf-8') as f:
        content = f.read()
    
    search_str = '<IconifyIcon icon={icon} width={16} height={16} />'
    replace_str = '<IconifyIcon icon={icon} sx={{ fontSize: 18 }} />'
    
    if search_str in content:
        new_content = content.replace(search_str, replace_str)
        with open(file, 'w', encoding='utf-8') as f:
            f.write(new_content)
        count += 1
        print('Fixed', os.path.basename(file))

print('Total fixed:', count)
