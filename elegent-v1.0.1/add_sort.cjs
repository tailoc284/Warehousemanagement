const fs = require('fs');
const path = require('path');

const managementDir = path.join(__dirname, 'src', 'pages', 'management');

const sortMap = {
  'Categories.tsx':      'name',
  'CategoryTrash.tsx':   'name',
  'Suppliers.tsx':       'name',
  'SupplierTrash.tsx':   'name',
  'AttributeColors.tsx': 'name',
  'AttributeSizes.tsx':  'name',
  'Users.tsx':           'fullName',
  'UserTrash.tsx':       'fullName',
  'Roles.tsx':           'name',
  'RoleTrash.tsx':       'name',
  'ProductTrash.tsx':    'name',
  'Banners.tsx':         'title',
  'BannerTrash.tsx':     'title',
  'Contacts.tsx':        'fullName',
  'Carts.tsx':           'id',
};

const OLD = `initialState={{ pagination: { paginationModel: { pageSize: 10 } } }}`;

for (const [file, field] of Object.entries(sortMap)) {
  const filePath = path.join(managementDir, file);
  if (!fs.existsSync(filePath)) { console.log(`❌ Not found: ${file}`); continue; }
  let content = fs.readFileSync(filePath, 'utf8');
  const NEW = `initialState={{ pagination: { paginationModel: { pageSize: 10 } }, sorting: { sortModel: [{ field: '${field}', sort: 'asc' }] } }}`;
  if (content.includes(OLD)) {
    content = content.replaceAll(OLD, NEW);
    fs.writeFileSync(filePath, content, 'utf8');
    console.log(`✅ ${file} -> sort by ${field}`);
  } else {
    console.log(`⚠️  Pattern not found in: ${file}`);
  }
}
console.log('Done!');
