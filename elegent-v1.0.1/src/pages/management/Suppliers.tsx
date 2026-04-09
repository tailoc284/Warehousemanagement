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
  Box,
  Paper,
  InputAdornment,
  Chip,
  Divider,
  alpha,
  useTheme,
} from '@mui/material';
import { DataGrid, GridColDef } from '@mui/x-data-grid';
import IconifyIcon from 'components/base/IconifyIcon';
import { supplierApi } from 'services/api';

const Suppliers = (): ReactElement => {
  const theme = useTheme();
  const [suppliers, setSuppliers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedRowIds, setSelectedRowIds] = useState<any[]>([]);
  const [open, setOpen] = useState(false);
  const [currentSupplier, setCurrentSupplier] = useState<any>(null);
  const [searchText, setSearchText] = useState('');

  const fetchSuppliers = async () => {
    setLoading(true);
    try {
      const response = await supplierApi.getAll();
      setSuppliers(response.data);
    } catch (error) {
      console.error('Error fetching suppliers:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchSuppliers(); }, []);

  const handleOpen = (supplier: any = null) => {
    setCurrentSupplier(supplier || { name: '', phone: '', email: '', contactPerson: '', address: '' });
    setOpen(true);
  };

  const handleClose = () => { setOpen(false); setCurrentSupplier(null); };

  const handleSave = async () => {
    try {
      const { products, ...supplierData } = currentSupplier;
      if (currentSupplier.id) {
        await supplierApi.update(currentSupplier.id, supplierData);
      } else {
        await supplierApi.create(supplierData);
      }
      fetchSuppliers();
      handleClose();
    } catch (error) {
      console.error('Error saving supplier:', error);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await supplierApi.delete(id);
      fetchSuppliers();
    } catch (error) {
      console.error('Error deleting:', error);
    }
  };

  const handleDeleteSelected = async () => {
    try {
      for (const id of selectedRowIds) {
        await supplierApi.delete(id);
      }
      setSelectedRowIds([]);
      fetchSuppliers();
    } catch (error) {
      console.error('Error deleting selected items:', error);
    }
  };


  const ActionButton = ({ title, color, icon, onClick }: any) => (
    <Tooltip title={title} arrow>
      <IconButton
        size="small"
        onClick={onClick}
        sx={{
          color: `${color}.main`,
          border: `1px solid`,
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

  const columns: GridColDef[] = [
    {
      field: 'id', headerName: 'ID', width: 70,
      renderCell: (params) => <Chip label={params.value} size="small" variant="outlined" sx={{ fontWeight: 600, fontSize: 11 }} />,
    },
    { field: 'name', headerName: 'Supplier Name', flex: 1, renderCell: (params) => <Typography variant="body2" fontWeight={500}>{params.value}</Typography> },
    { field: 'contactPerson', headerName: 'Contact Person', width: 150 },
    { field: 'phone', headerName: 'Phone', width: 130 },
    { field: 'email', headerName: 'Email', width: 190 },
    {
      field: 'actions',
      headerName: 'Actions',
      width: 120,
      headerAlign: 'center',
      align: 'center',
      sortable: false,
      renderCell: (params) => (
        <Stack direction="row" spacing={0.5} alignItems="center" justifyContent="center" sx={{ height: '100%' }}>
          <ActionButton title="View Details" color="success" icon="mdi:eye" onClick={() => console.log('View details')} />
          <ActionButton title="Edit" color="info" icon="mdi:pencil" onClick={() => handleOpen(params.row)} />
          <ActionButton title="Delete" color="error" icon="mdi:close" onClick={() => handleDelete(params.row.id)} />
        </Stack>
      ),
    },
  ];

  const filteredSuppliers = suppliers.filter((s) =>
    s.name?.toLowerCase().includes(searchText.toLowerCase()) ||
    s.contactPerson?.toLowerCase().includes(searchText.toLowerCase()) ||
    s.email?.toLowerCase().includes(searchText.toLowerCase()),
  );

  return (
    <Box sx={{ width: '100%' }}>
      <Paper
        elevation={0}
        sx={{
          p: 2.5, mb: 3, borderRadius: 3,
          background: `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.08)} 0%, ${alpha(theme.palette.info.main, 0.04)} 100%)`,
          border: `1px solid ${alpha(theme.palette.primary.main, 0.12)}`,
        }}
      >
        <Stack direction="row" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={2}>
          <Box>
            <Typography variant="h5" fontWeight={700} gutterBottom>Supplier Management</Typography>
            <Typography variant="body2" color="text.secondary">Total <strong>{suppliers.length}</strong> suppliers</Typography>
          </Box>
          <Stack direction="row" spacing={1.5} alignItems="center">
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
            <TextField
              size="small"
              placeholder="Search suppliers..."
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              InputProps={{ startAdornment: <InputAdornment position="start"><IconifyIcon icon="mdi:magnify" fontSize={18} /></InputAdornment> }}
              sx={{ width: 240 }}
            />
            <Button variant="contained" startIcon={<IconifyIcon icon="mdi:plus" />} onClick={() => handleOpen()}
              sx={{ borderRadius: 2, px: 2.5, fontWeight: 600, textTransform: 'none' }}>
              Add New
            </Button>
          </Stack>
        </Stack>
      </Paper>

      <Paper elevation={0} sx={{ borderRadius: 3, overflow: 'hidden', border: `1px solid ${alpha(theme.palette.divider, 0.6)}` }}>
        <DataGrid
          rows={filteredSuppliers}
          columns={columns}
          loading={loading}
          pageSizeOptions={[10, 25, 50]}
          initialState={{ pagination: { paginationModel: { pageSize: 10 } }, sorting: { sortModel: [{ field: 'name', sort: 'asc' }] } }}
          checkboxSelection
          onRowSelectionModelChange={(newRowSelectionModel) => {
            setSelectedRowIds(newRowSelectionModel);
          }}
          disableRowSelectionOnClick
          sx={{
            border: 'none',
            '& .MuiDataGrid-columnHeader': { bgcolor: alpha(theme.palette.primary.main, 0.06), fontWeight: 700, fontSize: 13 },
            '& .MuiDataGrid-row:hover': { bgcolor: alpha(theme.palette.primary.main, 0.04) },
            '& .MuiDataGrid-cell': { borderColor: alpha(theme.palette.divider, 0.4) },
          }}
          autoHeight
        />
      </Paper>

      <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: 3 } }}>
        <DialogTitle sx={{ fontWeight: 700, fontSize: '1.1rem' }}>{currentSupplier?.id ? 'Edit Supplier' : 'Add New Supplier'}</DialogTitle>
        <Divider />
        <DialogContent sx={{ pt: 2.5 }}>
          <Stack spacing={2.5}>
            <TextField label="Supplier Name" fullWidth size="small" value={currentSupplier?.name || ''} onChange={(e) => setCurrentSupplier({ ...currentSupplier, name: e.target.value })} />
            <Stack direction="row" spacing={2}>
              <TextField label="Phone" fullWidth size="small" value={currentSupplier?.phone || ''} onChange={(e) => setCurrentSupplier({ ...currentSupplier, phone: e.target.value })} />
              <TextField label="Email" fullWidth size="small" value={currentSupplier?.email || ''} onChange={(e) => setCurrentSupplier({ ...currentSupplier, email: e.target.value })} />
            </Stack>
            <TextField label="Contact Person" fullWidth size="small" value={currentSupplier?.contactPerson || ''} onChange={(e) => setCurrentSupplier({ ...currentSupplier, contactPerson: e.target.value })} />
            <TextField label="Address" fullWidth size="small" multiline rows={2} value={currentSupplier?.address || ''} onChange={(e) => setCurrentSupplier({ ...currentSupplier, address: e.target.value })} />
          </Stack>
        </DialogContent>
        <Divider />
        <DialogActions sx={{ p: 2, gap: 1 }}>
          <Button onClick={handleClose} variant="outlined" sx={{ borderRadius: 2, textTransform: 'none' }}>Cancel</Button>
          <Button onClick={handleSave} variant="contained" sx={{ borderRadius: 2, textTransform: 'none', px: 3 }}>
            {currentSupplier?.id ? 'Update' : 'Add New'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Suppliers;
