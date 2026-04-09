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
  Select,
  MenuItem,
  InputLabel,
  FormControl,
} from '@mui/material';
import { DataGrid, GridColDef } from '@mui/x-data-grid';
import IconifyIcon from 'components/base/IconifyIcon';
import api, { inventoryApi, productVariantApi } from 'services/api';
import { drawerWidth } from 'layouts/main-layout';

const Inventory = (): ReactElement => {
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

  const [inventories, setInventories] = useState<any[]>([]);
  const [variants, setVariants] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedRowIds, setSelectedRowIds] = useState<any[]>([]);
  const handleOpenDetails = (row: any) => console.log('View details');
  const [open, setOpen] = useState(false);
  const [currentInventory, setCurrentInventory] = useState<any>(null);
  const [minQty, setMinQty] = useState<number | ''>('');
  const [minPrice, setMinPrice] = useState<number | ''>('');

  const fetchData = async () => {
    setLoading(true);
    try {
      const [invRes, varRes] = await Promise.all([
        inventoryApi.getAll(),
        productVariantApi.getAll()
      ]);
      setInventories(invRes.data);
      setVariants(varRes.data);
    } catch (error) {
      console.error('Error fetching inventory data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleOpen = (inventory: any = null) => {
    setCurrentInventory(inventory || { variantId: 0, quantity: 0, importPrice: 0 });
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
    setCurrentInventory(null);
  };

  const handleSave = async () => {
    try {
      // Strip navigation property
      const { productVariant, ...invData } = currentInventory;

      if (currentInventory.id) {
        await inventoryApi.update(currentInventory.id, invData);
      } else {
        await api.post('/Inventories', invData);
      }
      fetchData();
      handleClose();
    } catch (error) {
      console.error('Error saving inventory:', error);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await api.delete(`/Inventories/${id}`);
      fetchData();
    } catch (error) {
      console.error('Error deleting:', error);
    }
  };

  const handleDeleteSelected = async () => {
    try {
      for (const id of selectedRowIds) {
        await api.delete(`/Inventories/${id}`);
      }
      setSelectedRowIds([]);
      fetchData();
    } catch (error) {
      console.error('Error deleting selected items:', error);
    }
  };


  const filteredInventory = inventories.filter((inv) => {
    const matchesQty = minQty === '' || inv.quantity >= minQty;
    const matchesPrice = minPrice === '' || inv.importPrice >= minPrice;
    return matchesQty && matchesPrice;
  });

  const columns: GridColDef[] = [
    { field: 'id', headerName: 'ID', width: 70 },
    { 
      field: 'product', 
      headerName: 'Product', 
      flex: 1,
      renderCell: (params) => {
        const variantFromRow = params.row.productVariant;
        const variantFromState = variants.find(v => v.id === params.row.variantId);
        const name = variantFromRow?.product?.name || variantFromState?.product?.name;
        return name || (loading ? 'Loading...' : 'N/A');
      }
    },
    { 
      field: 'variant', 
      headerName: 'Variant', 
      width: 150,
      renderCell: (params) => {
        const v = params.row.productVariant || variants.find(v => v.id === params.row.variantId);
        return v ? `${v.size} / ${v.color}` : 'N/A';
      }
    },
    { field: 'quantity', headerName: 'Quantity', width: 100 },
    { field: 'importPrice', headerName: 'Import Price', width: 130, valueFormatter: (value: any) => value !== undefined ? `$${Number(value).toFixed(2)}` : '$0.00' },
    {
      field: 'actions',
      headerName: 'Actions',
      width: 150,
      renderCell: (params) => (
        <Stack direction="row" spacing={0.5} alignItems="center" sx={{ height: '100%' }}>
            {selectedRowIds.length > 0 && (
              <Button
                variant="contained"
                color="error"
                startIcon={<IconifyIcon icon="mdi:delete" />}
                onClick={handleDeleteSelected}
                sx={{ borderRadius: 2, px: 2.5, fontWeight: 600, textTransform: 'none' }}
              >
                Delete Selected ({selectedRowIds.length})
              </Button>
            )}
          <ActionButton title="View Details" color="success" icon="mdi:eye" onClick={() => typeof handleOpenDetails === 'function' ? handleOpenDetails(params.row) : console.log('View details')} />
          <ActionButton title="Edit" color="info" icon="mdi:pencil" onClick={() => handleOpen(params.row)} />
          <ActionButton title="Delete" color="error" icon="mdi:close" onClick={() => handleDelete(params.row.id)} />
        </Stack>
      ),
    },
  ];

  return (
    <Box sx={{ width: '100%' }}>
      <Stack direction="row" justifyContent="space-between" alignItems="center" mb={4}>
        <Typography variant="h4">Inventory Management</Typography>
        <Button
          variant="contained"
          startIcon={<IconifyIcon icon="mdi:plus" />}
          onClick={() => handleOpen()}
        >Add New</Button>
      </Stack>

      <Stack direction="row" spacing={2} alignItems="center" mb={3} sx={{ p: 2, bgcolor: 'background.paper', borderRadius: 2, boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
        <IconifyIcon icon="mdi:filter-variant" sx={{ fontSize: 24, color: 'success.main' }} />
        <TextField
          label="Min Quantity"
          type="number"
          size="small"
          value={minQty}
          onChange={(e) => setMinQty(e.target.value === '' ? '' : Number(e.target.value))}
          sx={{ width: 150, '& .MuiInputBase-input': { color: '#00e676' }, '& .MuiInputLabel-root': { color: '#00e676' } }}
        />
        <TextField
          label="Min Import Price"
          type="number"
          size="small"
          value={minPrice}
          onChange={(e) => setMinPrice(e.target.value === '' ? '' : Number(e.target.value))}
          sx={{ width: 150, '& .MuiInputBase-input': { color: '#00e676' }, '& .MuiInputLabel-root': { color: '#00e676' } }}
        />
        <Button 
          variant="text" 
          color="success" 
          onClick={() => { setMinQty(''); setMinPrice(''); }}
          startIcon={<IconifyIcon icon="mdi:refresh" />}
        >
          Reset
        </Button>
      </Stack>

      <Box sx={{ height: 600, width: '100%', bgcolor: 'background.paper', borderRadius: 2, boxShadow: 1 }}>
        <DataGrid
          rows={filteredInventory || []}
          columns={columns}
          loading={loading}
          pageSizeOptions={[10, 25, 50]}
          initialState={{
            pagination: { paginationModel: { pageSize: 10 } },
          }}
          checkboxSelection
          onRowSelectionModelChange={(newRowSelectionModel) => {
            setSelectedRowIds(newRowSelectionModel);
          }}
          disableRowSelectionOnClick
        />
      </Box>

      <Dialog open={open} onClose={handleClose} maxWidth="xs" fullWidth>
        <DialogTitle>{currentInventory?.id ? 'Edit Inventory' : 'Add New Inventory'}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <FormControl fullWidth>
              <InputLabel>Product Variant</InputLabel>
              <Select
                value={currentInventory?.variantId || ''}
                label="Product Variant"
                onChange={(e) => setCurrentInventory({ ...currentInventory, variantId: e.target.value })}
              >
                {variants.map((v) => (
                  <MenuItem key={v.id} value={v.id}>
                    Variant ID: {v.id} - SKU: {v.sku} ({v.size}/{v.color})
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <TextField
              label="Quantity"
              type="number"
              fullWidth
              value={currentInventory?.quantity || 0}
              onChange={(e) => setCurrentInventory({ ...currentInventory, quantity: parseInt(e.target.value) })}
            />
            <TextField
              label="Import Price"
              type="number"
              fullWidth
              value={currentInventory?.importPrice || 0}
              onChange={(e) => setCurrentInventory({ ...currentInventory, importPrice: parseFloat(e.target.value) })}
            />
            <TextField
              label="Supplier ID"
              type="number"
              fullWidth
              value={currentInventory?.supplierId || ''}
              onChange={(e) => setCurrentInventory({ ...currentInventory, supplierId: parseInt(e.target.value) || null })}
            />
            <TextField
              label="Note"
              fullWidth
              multiline
              rows={2}
              value={currentInventory?.note || ''}
              onChange={(e) => setCurrentInventory({ ...currentInventory, note: e.target.value })}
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

export default Inventory;
