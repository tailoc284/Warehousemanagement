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
  Divider,
  IconButton,
  Tooltip,
  Avatar,
  Box,
  Chip,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  InputAdornment,
  Paper,
  Switch,
  FormControlLabel,
  alpha,
  useTheme,
} from '@mui/material';
import { DataGrid, GridColDef } from '@mui/x-data-grid';
import IconifyIcon from 'components/base/IconifyIcon';
import { productApi, categoryApi, supplierApi } from 'services/api';

const Products = (): ReactElement => {
  const theme = useTheme();
  const [products, setProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [suppliers, setSuppliers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedRowIds, setSelectedRowIds] = useState<any[]>([]);
  const [open, setOpen] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [currentProduct, setCurrentProduct] = useState<any>(null);
  const [searchText, setSearchText] = useState('');
  const [minPrice, setMinPrice] = useState<number | ''>('');
  const [maxPrice, setMaxPrice] = useState<number | ''>('');
  const [selectedCategory, setSelectedCategory] = useState<number | ''>('');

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

  const fetchData = async () => {
    setLoading(true);
    try {
      const [prodRes, catRes, supRes] = await Promise.all([
        productApi.getAll(),
        categoryApi.getAll(),
        supplierApi.getAll(),
      ]);
      setProducts(prodRes.data);
      setCategories(catRes.data);
      setSuppliers(supRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const handleOpen = (product: any = null) => {
    setCurrentProduct(product || {
      name: '', price: 0, discountPrice: null,
      image: '', categoryId: 1, supplierId: 1,
      sku: '', description: '', material: '', fit: '',
      isNewArrival: true, isFeatured: false,
      productImages: [],
    });
    setOpen(true);
  };

  const handleOpenDetails = (product: any) => {
    setCurrentProduct(product);
    setDetailsOpen(true);
  };

  const handleImageUpload = (e: any, isMain: boolean) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        if (isMain) {
          setCurrentProduct({ ...currentProduct, image: base64String });
        } else {
          const newImages = [...(currentProduct?.productImages || []), { imageUrl: base64String }];
          setCurrentProduct({ ...currentProduct, productImages: newImages });
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveImage = (index: number) => {
    const newImages = [...(currentProduct?.productImages || [])];
    newImages.splice(index, 1);
    setCurrentProduct({ ...currentProduct, productImages: newImages });
  };

  const handleClose = () => { setOpen(false); setCurrentProduct(null); };

  const handleSave = async () => {
    try {
      const { category, supplier, reviews, wishlistItems, ...productData } = currentProduct;
      // Ensure discountPrice is null if empty or 0
      if (!productData.discountPrice) productData.discountPrice = null;
      if (currentProduct.id) {
        await productApi.update(currentProduct.id, productData);
      } else {
        await productApi.create(productData);
      }
      fetchData();
      handleClose();
    } catch (error) {
      console.error('Error saving product:', error);
    }
  };

  const handleDelete = async (id: number) => {
    try { await productApi.delete(id); fetchData(); }
    catch (error) { console.error('Error deleting:', error); }
  };

  const handleDeleteSelected = async () => {
    try {
      for (const id of selectedRowIds) { await productApi.delete(id); }
      setSelectedRowIds([]);
      fetchData();
    } catch (error) { console.error('Error deleting selected items:', error); }
  };

  // ── Discount % helper ─────────────────────────────────────────────────────
  const getDiscountPct = (price: number, discountPrice: number | null) => {
    if (!discountPrice || discountPrice <= 0 || discountPrice >= price) return null;
    return Math.round(((price - discountPrice) / price) * 100);
  };

  // ── Columns ───────────────────────────────────────────────────────────────
  const columns: GridColDef[] = [
    { field: 'id', headerName: 'ID', width: 60 },
    {
      field: 'name',
      headerName: 'Product Name',
      flex: 1,
      minWidth: 180,
      renderCell: (params) => (
        <Stack direction="row" spacing={1.5} alignItems="center">
          <Avatar
            src={params.row.image || params.row.productImages?.[0]?.imageUrl}
            variant="rounded"
            sx={{ width: 36, height: 36 }}
          />
          <Typography variant="body2" fontWeight={500}>{params.value}</Typography>
        </Stack>
      ),
    },
    {
      field: 'price',
      headerName: 'Original Price',
      width: 130,
      renderCell: (params) => (
        <Typography
          variant="body2"
          sx={{
            textDecoration: params.row.discountPrice ? 'line-through' : 'none',
            color: params.row.discountPrice ? 'text.disabled' : 'text.primary',
          }}
        >
          ${Number(params.value || 0).toFixed(2)}
        </Typography>
      ),
    },
    {
      field: 'discountPrice',
      headerName: 'Sale Price',
      width: 150,
      renderCell: (params) => {
        const pct = getDiscountPct(params.row.price, params.value);
        if (!params.value) {
          return <Chip label="No Sale" size="small" variant="outlined" sx={{ fontSize: 11 }} />;
        }
        return (
          <Stack direction="row" spacing={0.8} alignItems="center">
            <Typography variant="body2" fontWeight={700} color="error.main">
              ${Number(params.value).toFixed(2)}
            </Typography>
            {pct && (
              <Chip
                label={`-${pct}%`}
                size="small"
                color="error"
                sx={{ fontWeight: 700, fontSize: 10, height: 20 }}
              />
            )}
          </Stack>
        );
      },
    },
    {
      field: 'category',
      headerName: 'Category',
      width: 140,
      renderCell: (params) => (
        <Chip label={params.row.category?.name || 'N/A'} size="small" variant="outlined" />
      ),
    },
    {
      field: 'supplier',
      headerName: 'Supplier',
      width: 130,
      renderCell: (params) => params.row.supplier?.name || 'N/A',
    },
    { field: 'sku', headerName: 'SKU', width: 110 },
    {
      field: 'isFeatured',
      headerName: 'Featured',
      width: 90,
      renderCell: (params) => params.value
        ? <Chip icon={<IconifyIcon icon="mdi:star" />} label="Yes" size="small" color="warning" />
        : <Chip label="No" size="small" variant="outlined" />,
    },
    {
      field: 'actions',
      headerName: 'Actions',
      width: 120,
      sortable: false,
      headerAlign: 'center',
      align: 'center',
      renderCell: (params) => (
        <Stack direction="row" spacing={0.5} alignItems="center" justifyContent="center" sx={{ height: '100%' }}>
          <ActionButton title="View Details" color="success" icon="mdi:eye" onClick={() => handleOpenDetails(params.row)} />
          <ActionButton title="Edit" color="info" icon="mdi:pencil" onClick={() => handleOpen(params.row)} />
          <ActionButton title="Delete" color="error" icon="mdi:close" onClick={() => handleDelete(params.row.id)} />
        </Stack>
      ),
    },
  ];

  const filteredProducts = products.filter((p) => {
    const matchesSearch =
      p.name?.toLowerCase().includes(searchText.toLowerCase()) ||
      p.sku?.toLowerCase().includes(searchText.toLowerCase()) ||
      p.category?.name?.toLowerCase().includes(searchText.toLowerCase());
    const matchesMinPrice = minPrice === '' || p.price >= minPrice;
    const matchesMaxPrice = maxPrice === '' || p.price <= maxPrice;
    const matchesCategory = selectedCategory === '' || p.categoryId === selectedCategory;
    return matchesSearch && matchesMinPrice && matchesMaxPrice && matchesCategory;
  });

  return (
    <Box sx={{ width: '100%' }}>
      {/* ── Header ─────────────────────────────────────────────────────── */}
      <Paper elevation={0} sx={{ p: 2.5, mb: 3, borderRadius: 3, background: `linear-gradient(135deg, ${alpha(theme.palette.success.main, 0.08)} 0%, ${alpha(theme.palette.primary.main, 0.04)} 100%)`, border: `1px solid ${alpha(theme.palette.success.main, 0.15)}` }}>
        <Stack direction="row" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={2}>
          <Box>
            <Typography variant="h5" fontWeight={700} gutterBottom>Product Management</Typography>
            <Typography variant="body2" color="text.secondary">
              Total <strong>{products.length}</strong> products
            </Typography>
          </Box>
          <Stack direction="row" spacing={1.5} alignItems="center">
            {selectedRowIds.length > 0 && (
              <Button variant="contained" color="error" startIcon={<IconifyIcon icon="mdi:delete" />}
                onClick={handleDeleteSelected}
                sx={{ borderRadius: 2, px: 2.5, fontWeight: 600, textTransform: 'none' }}>
                Delete Selected ({selectedRowIds.length})
              </Button>
            )}
            <TextField
              size="small"
              placeholder="Search products…"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <IconifyIcon icon="mdi:magnify" fontSize={18} />
                  </InputAdornment>
                ),
              }}
              sx={{ width: 240 }}
            />
            <Button variant="outlined" color="success"
              startIcon={<IconifyIcon icon="mdi:microsoft-excel" />}
              onClick={() => window.open('http://localhost:5175/api/Products/export', '_blank')}
              sx={{ borderRadius: 2, textTransform: 'none' }}>
              Export
            </Button>
            <Button variant="contained" startIcon={<IconifyIcon icon="mdi:plus" />}
              onClick={() => handleOpen()}
              sx={{ borderRadius: 2, px: 2.5, fontWeight: 600, textTransform: 'none' }}>
              Add New
            </Button>
          </Stack>
        </Stack>
      </Paper>

      {/* ── Filter bar ─────────────────────────────────────────────────── */}
      <Paper elevation={0} sx={{ p: 2, mb: 3, borderRadius: 3, border: `1px solid ${alpha(theme.palette.divider, 0.5)}` }}>
        <Stack direction="row" spacing={2} alignItems="center" flexWrap="wrap" gap={1}>
          <IconifyIcon icon="mdi:filter-variant" sx={{ fontSize: 22, color: 'success.main' }} />
          <TextField label="Min Price" type="number" size="small" value={minPrice}
            onChange={(e) => setMinPrice(e.target.value === '' ? '' : Number(e.target.value))}
            sx={{ width: 120 }} />
          <TextField label="Max Price" type="number" size="small" value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value === '' ? '' : Number(e.target.value))}
            sx={{ width: 120 }} />
          <FormControl size="small" sx={{ minWidth: 160 }}>
            <InputLabel>Category</InputLabel>
            <Select value={selectedCategory} label="Category"
              onChange={(e) => setSelectedCategory(e.target.value as number | '')}>
              <MenuItem value="">All Categories</MenuItem>
              {categories.map((cat) => (
                <MenuItem key={cat.id} value={cat.id}>{cat.name}</MenuItem>
              ))}
            </Select>
          </FormControl>
          <Button variant="text" color="inherit" size="small"
            onClick={() => { setMinPrice(''); setMaxPrice(''); setSelectedCategory(''); setSearchText(''); }}
            startIcon={<IconifyIcon icon="mdi:refresh" />}>
            Reset
          </Button>
        </Stack>
      </Paper>

      {/* ── DataGrid ───────────────────────────────────────────────────── */}
      <Paper elevation={0} sx={{ borderRadius: 3, overflow: 'hidden', border: `1px solid ${alpha(theme.palette.divider, 0.6)}` }}>
        <DataGrid
          rows={filteredProducts}
          columns={columns}
          loading={loading}
          pageSizeOptions={[10, 25, 50]}
          initialState={{ pagination: { paginationModel: { pageSize: 10 } }, sorting: { sortModel: [{ field: 'name', sort: 'asc' }] } }}
          checkboxSelection
          onRowSelectionModelChange={(ids) => setSelectedRowIds(ids)}
          disableRowSelectionOnClick
          autoHeight
          sx={{
            border: 'none',
            '& .MuiDataGrid-columnHeader': { bgcolor: alpha(theme.palette.success.main, 0.06), fontWeight: 700, fontSize: 13 },
            '& .MuiDataGrid-row:hover': { bgcolor: alpha(theme.palette.success.main, 0.03) },
            '& .MuiDataGrid-cell': { borderColor: alpha(theme.palette.divider, 0.4) },
          }}
        />
      </Paper>

      {/* ── Add / Edit Dialog ──────────────────────────────────────────── */}
      <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: 3 } }}>
        <DialogTitle sx={{ pb: 1, fontWeight: 700, fontSize: '1.1rem' }}>
          {currentProduct?.id ? 'Edit Product' : 'Add New Product'}
        </DialogTitle>
        <Divider />
        <DialogContent sx={{ pt: 2.5 }}>
          <Stack spacing={2.5}>

            {/* Name */}
            <TextField
              label="Product Name" fullWidth size="small"
              value={currentProduct?.name || ''}
              onChange={(e) => setCurrentProduct({ ...currentProduct, name: e.target.value })}
            />

            {/* Price row */}
            <Stack direction="row" spacing={2}>
              <TextField
                label="Original Price ($)" type="number" fullWidth size="small"
                value={currentProduct?.price ?? 0}
                onChange={(e) => setCurrentProduct({ ...currentProduct, price: parseFloat(e.target.value) || 0 })}
                InputProps={{ startAdornment: <InputAdornment position="start">$</InputAdornment> }}
              />
              <TextField
                label="Sale / Discount Price ($)" type="number" fullWidth size="small"
                value={currentProduct?.discountPrice ?? ''}
                placeholder="Leave blank = no sale"
                onChange={(e) => {
                  const val = e.target.value;
                  setCurrentProduct({ ...currentProduct, discountPrice: val === '' ? null : parseFloat(val) });
                }}
                InputProps={{
                  startAdornment: <InputAdornment position="start">$</InputAdornment>,
                  endAdornment: currentProduct?.discountPrice && currentProduct.price > 0 ? (
                    <InputAdornment position="end">
                      <Chip
                        label={`-${getDiscountPct(currentProduct.price, currentProduct.discountPrice) ?? 0}%`}
                        size="small"
                        color="error"
                        sx={{ fontWeight: 700 }}
                      />
                    </InputAdornment>
                  ) : undefined,
                }}
                helperText={
                  currentProduct?.discountPrice && currentProduct?.price &&
                    currentProduct.discountPrice >= currentProduct.price
                    ? '⚠️ Sale price must be lower than original price'
                    : ''
                }
                error={
                  !!currentProduct?.discountPrice &&
                  currentProduct?.discountPrice >= currentProduct?.price
                }
              />
            </Stack>

            {/* SKU */}
            <TextField
              label="SKU" fullWidth size="small"
              value={currentProduct?.sku || ''}
              onChange={(e) => setCurrentProduct({ ...currentProduct, sku: e.target.value })}
            />

            {/* Category & Supplier */}
            <Stack direction="row" spacing={2}>
              <FormControl fullWidth size="small">
                <InputLabel>Category</InputLabel>
                <Select value={currentProduct?.categoryId || ''} label="Category"
                  onChange={(e) => setCurrentProduct({ ...currentProduct, categoryId: e.target.value })}>
                  {categories.map((cat) => (
                    <MenuItem key={cat.id} value={cat.id}>{cat.name}</MenuItem>
                  ))}
                </Select>
              </FormControl>
              <FormControl fullWidth size="small">
                <InputLabel>Supplier</InputLabel>
                <Select value={currentProduct?.supplierId || ''} label="Supplier"
                  onChange={(e) => setCurrentProduct({ ...currentProduct, supplierId: e.target.value })}>
                  {suppliers.map((sup) => (
                    <MenuItem key={sup.id} value={sup.id}>{sup.name}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Stack>

            {/* Description */}
            <TextField
              label="Description" fullWidth size="small" multiline rows={3}
              value={currentProduct?.description || ''}
              onChange={(e) => setCurrentProduct({ ...currentProduct, description: e.target.value })}
            />

            {/* Material & Fit */}
            <Stack direction="row" spacing={2}>
              <TextField
                label="Material" fullWidth size="small"
                value={currentProduct?.material || ''}
                onChange={(e) => setCurrentProduct({ ...currentProduct, material: e.target.value })}
              />
              <TextField
                label="Fit / Style" fullWidth size="small"
                value={currentProduct?.fit || ''}
                onChange={(e) => setCurrentProduct({ ...currentProduct, fit: e.target.value })}
              />
            </Stack>

            {/* Flags */}
            <Stack direction="row" spacing={3}>
              <FormControlLabel
                control={
                  <Switch
                    checked={!!currentProduct?.isNewArrival}
                    onChange={(e) => setCurrentProduct({ ...currentProduct, isNewArrival: e.target.checked })}
                    color="primary"
                  />
                }
                label="New Arrival"
              />
              <FormControlLabel
                control={
                  <Switch
                    checked={!!currentProduct?.isFeatured}
                    onChange={(e) => setCurrentProduct({ ...currentProduct, isFeatured: e.target.checked })}
                    color="warning"
                  />
                }
                label="Featured"
              />
            </Stack>

            {/* Main image */}
            <Stack direction="row" spacing={2} alignItems="center">
              <Button variant="outlined" component="label" sx={{ flex: 1, borderRadius: 2, textTransform: 'none' }}>
                <IconifyIcon icon="mdi:image-plus" style={{ marginRight: 8 }} />
                Select Main Image
                <input type="file" hidden accept="image/*" onChange={(e) => handleImageUpload(e, true)} />
              </Button>
              {currentProduct?.image && (
                <Avatar src={currentProduct.image} variant="rounded" sx={{ width: 52, height: 52 }} />
              )}
            </Stack>

            {/* Gallery images */}
            <Box>
              <Typography variant="subtitle2" mb={1}>Gallery Images</Typography>
              <Button variant="outlined" component="label" color="secondary" size="small" sx={{ borderRadius: 2, textTransform: 'none' }}>
                <IconifyIcon icon="mdi:image-multiple-plus" style={{ marginRight: 8 }} />
                Add Extra Images
                <input type="file" hidden accept="image/*" onChange={(e) => handleImageUpload(e, false)} />
              </Button>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mt: 1.5 }}>
                {currentProduct?.productImages?.map((img: any, idx: number) => (
                  <Chip
                    key={idx}
                    label={`Img ${idx + 1}`}
                    onDelete={() => handleRemoveImage(idx)}
                    color="secondary"
                    avatar={<Avatar src={img.imageUrl} />}
                    size="small"
                  />
                ))}
              </Box>
            </Box>

          </Stack>
        </DialogContent>
        <Divider />
        <DialogActions sx={{ p: 2, gap: 1 }}>
          <Button onClick={handleClose} variant="outlined" sx={{ borderRadius: 2, textTransform: 'none' }}>Cancel</Button>
          <Button
            onClick={handleSave}
            variant="contained"
            disabled={!!currentProduct?.discountPrice && currentProduct?.discountPrice >= currentProduct?.price}
            sx={{ borderRadius: 2, textTransform: 'none', px: 3 }}
          >
            {currentProduct?.id ? 'Update' : 'Add Product'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* ── Details Dialog ─────────────────────────────────────────────── */}
      <Dialog open={detailsOpen} onClose={() => setDetailsOpen(false)} maxWidth="md" fullWidth PaperProps={{ sx: { borderRadius: 3 } }}>
        <DialogTitle sx={{ fontWeight: 700, fontSize: '1.1rem' }}>
          Product Details
        </DialogTitle>
        <Divider />
        <DialogContent sx={{ pt: 3 }}>
          <Stack spacing={3}>
            <Box sx={{ display: 'flex', gap: 3, alignItems: 'flex-start' }}>
              <Avatar
                src={currentProduct?.image || currentProduct?.productImages?.[0]?.imageUrl}
                variant="rounded"
                sx={{ width: 200, height: 200 }}
              />
              <Stack spacing={1.5} flex={1}>
                <Typography variant="h5" fontWeight={700}>{currentProduct?.name}</Typography>

                {/* Price display */}
                <Stack direction="row" spacing={1.5} alignItems="center">
                  {currentProduct?.discountPrice ? (
                    <>
                      <Typography variant="h5" fontWeight={800} color="error.main">
                        ${Number(currentProduct.discountPrice).toFixed(2)}
                      </Typography>
                      <Typography variant="body1" sx={{ textDecoration: 'line-through', color: 'text.disabled' }}>
                        ${Number(currentProduct.price).toFixed(2)}
                      </Typography>
                      <Chip
                        label={`-${getDiscountPct(currentProduct.price, currentProduct.discountPrice)}% OFF`}
                        color="error"
                        size="small"
                        icon={<IconifyIcon icon="mdi:tag" />}
                        sx={{ fontWeight: 700 }}
                      />
                    </>
                  ) : (
                    <Typography variant="h5" fontWeight={700} color="primary.main">
                      ${Number(currentProduct?.price || 0).toFixed(2)}
                    </Typography>
                  )}
                </Stack>

                <Divider />
                <Stack spacing={0.5}>
                  <Typography variant="body2"><strong>SKU:</strong> {currentProduct?.sku || 'N/A'}</Typography>
                  <Typography variant="body2"><strong>Category:</strong> {currentProduct?.category?.name || 'N/A'}</Typography>
                  <Typography variant="body2"><strong>Supplier:</strong> {currentProduct?.supplier?.name || 'N/A'}</Typography>
                  <Typography variant="body2"><strong>Material:</strong> {currentProduct?.material || 'N/A'}</Typography>
                  <Typography variant="body2"><strong>Fit / Style:</strong> {currentProduct?.fit || 'N/A'}</Typography>
                </Stack>

                <Stack direction="row" spacing={1}>
                  {currentProduct?.isNewArrival && <Chip label="New Arrival" color="primary" size="small" />}
                  {currentProduct?.isFeatured && <Chip label="Featured" color="warning" size="small" icon={<IconifyIcon icon="mdi:star" />} />}
                </Stack>

                <Typography variant="body2" color="text.secondary">
                  {currentProduct?.description || 'No description available.'}
                </Typography>
              </Stack>
            </Box>

            {/* Gallery */}
            {currentProduct?.productImages?.length > 0 && (
              <>
                <Typography variant="h6" fontWeight={600}>Gallery</Typography>
                <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                  {currentProduct.productImages.map((img: any, idx: number) => (
                    <Avatar key={idx} src={img.imageUrl} variant="rounded" sx={{ width: 110, height: 110 }} />
                  ))}
                </Box>
              </>
            )}
          </Stack>
        </DialogContent>
        <Divider />
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setDetailsOpen(false)} variant="contained" sx={{ borderRadius: 2, textTransform: 'none' }}>
            Close
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Products;
