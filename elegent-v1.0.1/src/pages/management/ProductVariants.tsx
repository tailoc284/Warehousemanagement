import { useState, useEffect, ReactElement } from 'react';
import {
  Stack,
  Typography,
  Button,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  Tooltip,
  alpha,
  useTheme,
  Box,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  Autocomplete,
} from '@mui/material';
import { DataGrid, GridColDef } from '@mui/x-data-grid';
import IconifyIcon from 'components/base/IconifyIcon';
import api from 'services/api';

const ProductVariants = (): ReactElement => {
  const theme = useTheme();

  const ActionButton = ({ title, color, icon, onClick }: any) => (
    <Tooltip title={title} arrow>
      <IconButton
        size="small"
        onClick={onClick}
        sx={{
          color: `${color}.main`,
          border: '1px solid',
          borderColor: alpha((theme.palette as any)[color]?.main || '#000', 0.4),
          borderRadius: '50%',
          width: 32,
          height: 32,
          '&:hover': {
            bgcolor: alpha((theme.palette as any)[color]?.main || '#000', 0.12),
            borderColor: `${color}.main`,
            transform: 'scale(1.08)',
          },
          transition: 'all 0.18s ease',
        }}
      >
        <IconifyIcon icon={icon} width={18} height={18} />
      </IconButton>
    </Tooltip>
  );

  const [variants, setVariants] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [colors, setColors] = useState<any[]>([]);
  const [sizes, setSizes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedRowIds, setSelectedRowIds] = useState<any[]>([]);
  const [open, setOpen] = useState(false);
  const [currentVariant, setCurrentVariant] = useState<any>(null);
  const [searchText, setSearchText] = useState('');
  const [minStock, setMinStock] = useState<number | ''>('');
  const [selectedProductId, setSelectedProductId] = useState<number | ''>('');

  const fetchData = async () => {
    setLoading(true);
    try {
      const [varRes, prodRes, colorRes, sizeRes] = await Promise.all([
        api.get('/ProductVariants'),
        api.get('/Products?pageSize=1000'),
        api.get('/AttributeColors'),
        api.get('/AttributeSizes')
      ]);
      setVariants(varRes.data);
      const sortedProducts = Array.isArray(prodRes.data)
        ? [...prodRes.data].sort((a: any, b: any) => (a.name || '').localeCompare(b.name || ''))
        : [];
      setProducts(sortedProducts);
      setColors(colorRes.data);
      setSizes(sizeRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleOpen = (variant: any = null) => {
    setCurrentVariant(variant || { productId: '', sizeId: '', colorId: '', sku: '', totalStock: 0 });
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
    setCurrentVariant(null);
  };

  const handleSave = async () => {
    try {
      const { 
        product, Product, 
        attributeColor, AttributeColor, 
        attributeSize, AttributeSize, 
        inventories, Inventories, 
        ...varData 
      } = currentVariant;

      varData.productId = parseInt(varData.productId) || 0;
      varData.sizeId = varData.sizeId ? parseInt(varData.sizeId) : null;
      varData.colorId = varData.colorId ? parseInt(varData.colorId) : null;
      varData.totalStock = parseInt(varData.totalStock) || 0;

      if (!varData.productId || !varData.sku) {
        alert('Please select a product and enter an SKU code.');
        return;
      }

      if (currentVariant.id) {
        await api.put(`/ProductVariants/${currentVariant.id}`, varData);
      } else {
        await api.post('/ProductVariants', varData);
      }
      fetchData();
      handleClose();
    } catch (error) {
      console.error('Error saving variant:', error);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await api.delete(`/ProductVariants/${id}`);
      fetchData();
    } catch (error) {
      console.error('Error deleting:', error);
    }
  };

  const handleDeleteSelected = async () => {
    try {
      for (const id of selectedRowIds) {
        await api.delete(`/ProductVariants/${id}`);
      }
      setSelectedRowIds([]);
      fetchData();
    } catch (error) {
      console.error('Error deleting selected items:', error);
    }
  };

  const columns: GridColDef[] = [
    { field: 'id', headerName: 'ID', width: 70 },
    { 
      field: 'product', 
      headerName: 'Product', 
      flex: 1,
      renderCell: (params) => params.row.product?.name || 'Loading...'
    },
    { 
      field: 'size', 
      headerName: 'Size', 
      width: 100,
      renderCell: (params) => params.row.attributeSize?.name || 'N/A'
    },
    { 
      field: 'color', 
      headerName: 'Color', 
      flex: 1,
      renderCell: (params) => (
        <Stack direction="row" spacing={1} alignItems="center">
          <Box 
            sx={{ 
              width: 20, 
              height: 20, 
              borderRadius: '50%', 
              bgcolor: params.row.attributeColor?.hexCode || 'transparent',
              border: '1px solid #ddd'
            }} 
          />
          <Typography variant="body2">{params.row.attributeColor?.name || 'N/A'}</Typography>
        </Stack>
      )
    },
    { field: 'sku', headerName: 'SKU', flex: 1 },
    { field: 'totalStock', headerName: 'Total Stock', width: 120 },
    {
      field: 'actions',
      headerName: 'Actions',
      width: 150,
      sortable: false,
      renderCell: (params) => (
        <Stack direction="row" spacing={0.5} alignItems="center" sx={{ height: '100%' }}>
          <ActionButton title="Edit" color="info" icon="mdi:pencil" onClick={() => handleOpen(params.row)} />
          <ActionButton title="Delete" color="error" icon="mdi:close" onClick={() => handleDelete(params.row.id)} />
        </Stack>
      ),
    },
  ];

  const filteredVariants = variants.filter((v) => {
    const matchesSearch = 
      v.product?.name?.toLowerCase().includes(searchText.toLowerCase()) ||
      v.sku?.toLowerCase().includes(searchText.toLowerCase()) ||
      v.attributeColor?.name?.toLowerCase().includes(searchText.toLowerCase()) ||
      v.attributeSize?.name?.toLowerCase().includes(searchText.toLowerCase());
    
    const matchesStock = minStock === '' || v.totalStock >= minStock;
    const matchesProduct = selectedProductId === '' || v.productId === selectedProductId;

    return matchesSearch && matchesStock && matchesProduct;
  });

  return (
    <Box sx={{ width: '100%' }}>
      <Stack direction="row" justifyContent="space-between" alignItems="center" mb={4}>
        <Typography variant="h4">Product Variants Management</Typography>
        <Stack direction="row" spacing={2}>
          {selectedRowIds.length > 0 && (
            <Button
              variant="contained"
              color="error"
              startIcon={<IconifyIcon icon="mdi:delete" />}
              onClick={handleDeleteSelected}
              sx={{ borderRadius: 2 }}
            >
              Delete Selected ({selectedRowIds.length})
            </Button>
          )}
          <TextField
            size="small"
            placeholder="Search variants..."
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            InputProps={{
              startAdornment: <IconifyIcon icon="mdi:magnify" sx={{ mr: 1, color: 'text.secondary' }} />,
            }}
            sx={{ width: 300 }}
          />
          <Button variant="contained" startIcon={<IconifyIcon icon="mdi:plus" />} onClick={() => handleOpen()}>Add New</Button>
        </Stack>
      </Stack>

      <Stack direction="row" spacing={2} alignItems="center" mb={3} sx={{ p: 2, bgcolor: 'background.paper', borderRadius: 2, boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
        <IconifyIcon icon="mdi:filter-variant" sx={{ fontSize: 24, color: 'success.main' }} />
        <TextField
          label="Min Stock"
          type="number"
          size="small"
          value={minStock}
          onChange={(e) => setMinStock(e.target.value === '' ? '' : Number(e.target.value))}
          sx={{ width: 120, '& .MuiInputBase-input': { color: '#00e676' }, '& .MuiInputLabel-root': { color: '#00e676' } }}
        />
        <FormControl size="small" sx={{ minWidth: 200 }}>
          <InputLabel sx={{ color: '#00e676' }}>Product</InputLabel>
          <Select
            value={selectedProductId}
            label="Product"
            onChange={(e) => setSelectedProductId(e.target.value as number | '')}
            sx={{ color: '#00e676', '& .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(0, 230, 118, 0.5)' } }}
          >
            <MenuItem value="">All Products</MenuItem>
            {products.map((p) => (
              <MenuItem key={p.id} value={p.id}>{p.name}</MenuItem>
            ))}
          </Select>
        </FormControl>
        <Button 
          variant="text" 
          color="success" 
          onClick={() => { setMinStock(''); setSelectedProductId(''); setSearchText(''); }}
          startIcon={<IconifyIcon icon="mdi:refresh" />}
        >
          Reset
        </Button>
      </Stack>

      <Box sx={{ height: 600, width: '100%', bgcolor: 'background.paper', borderRadius: 2, boxShadow: 1 }}>
        <DataGrid
          rows={filteredVariants || []}
          columns={columns}
          loading={loading}
          pageSizeOptions={[10, 25, 50]}
          initialState={{ pagination: { paginationModel: { pageSize: 10 } } }}
          checkboxSelection
          onRowSelectionModelChange={(newRowSelectionModel) => {
            setSelectedRowIds(newRowSelectionModel);
          }}
          disableRowSelectionOnClick
        />
      </Box>

      <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
        <DialogTitle>{currentVariant?.id ? 'Edit Variant' : 'Add New Variant'}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            
            {/* Autocomplete for Product search */}
            <Autocomplete
              options={products}
              getOptionLabel={(option) => option.name || ''}
              value={products.find((p) => p.id === currentVariant?.productId) || null}
              onChange={(_, newValue) => {
                setCurrentVariant({ ...currentVariant, productId: newValue ? newValue.id : '' });
              }}
              renderInput={(params) => <TextField {...params} label="Select Product" />}
              isOptionEqualToValue={(option, value) => option.id === value.id}
              fullWidth
            />

            {(() => {
              const selectedProduct = products.find((p) => p.id === currentVariant?.productId);
              const categoryName = (selectedProduct?.category?.name || '').toLowerCase();
              const isShoesOrPant = 
                categoryName.includes('shoe') || 
                categoryName.includes('pant') || 
                categoryName.includes('giày') || 
                categoryName.includes('quần');
              
              const filteredSizes = selectedProduct
                ? sizes.filter((s) => {
                    const isNum = !isNaN(Number(s.name.trim()));
                    return isShoesOrPant ? isNum : !isNum;
                  })
                : sizes;

              return (
                <FormControl fullWidth>
                  <InputLabel>Size</InputLabel>
                  <Select
                    value={currentVariant?.sizeId || ''}
                    label="Size"
                    onChange={(e) => setCurrentVariant({ ...currentVariant, sizeId: e.target.value })}
                  >
                    {filteredSizes.map((s) => (
                      <MenuItem key={s.id} value={s.id}>{s.name}</MenuItem>
                    ))}
                  </Select>
                </FormControl>
              );
            })()}

            <FormControl fullWidth>
              <InputLabel shrink>Color Palette (Click to select)</InputLabel>
              <Box sx={{ mt: 2, display: 'flex', flexWrap: 'wrap', gap: 1.5, p: 1.5, border: '1px solid #ddd', borderRadius: 2 }}>
                {colors.map((c) => (
                  <Box
                    key={c.id}
                    onClick={() => setCurrentVariant({ ...currentVariant, colorId: c.id })}
                    sx={{
                      width: 40,
                      height: 40,
                      borderRadius: '50%',
                      bgcolor: c.hexCode,
                      cursor: 'pointer',
                      border: currentVariant?.colorId === c.id ? '3px solid #00e676' : '1px solid #ddd',
                      boxShadow: currentVariant?.colorId === c.id ? 3 : 0,
                      transition: 'all 0.2s',
                      '&:hover': { transform: 'scale(1.1)', boxShadow: 2 },
                      position: 'relative'
                    }}
                    title={c.name}
                  >
                    {currentVariant?.colorId === c.id && (
                      <IconifyIcon 
                        icon="mdi:check" 
                        style={{ 
                          position: 'absolute', 
                          top: '50%', 
                          left: '50%', 
                          transform: 'translate(-50%, -50%)',
                          color: '#fff',
                          textShadow: '0 0 3px #000'
                        }} 
                      />
                    )}
                  </Box>
                ))}
                {colors.length === 0 && <Typography variant="caption">No colors available. Please add some in the system.</Typography>}
              </Box>
            </FormControl>

            <TextField
              label="SKU Code"
              fullWidth
              value={currentVariant?.sku || ''}
              onChange={(e) => setCurrentVariant({ ...currentVariant, sku: e.target.value })}
            />
            <TextField
              label="Current Stock"
              type="number"
              fullWidth
              value={currentVariant?.totalStock || 0}
              onChange={(e) => setCurrentVariant({ ...currentVariant, totalStock: parseInt(e.target.value) })}
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose}>Cancel</Button>
          <Button onClick={handleSave} variant="contained">Save</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default ProductVariants;
