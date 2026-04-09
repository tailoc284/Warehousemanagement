import { useState, useEffect, ReactElement } from 'react';
import {
  Stack,
  Tooltip,
  alpha,
  useTheme,
  Typography,
  Button,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Box,
  Chip,
  Switch,
  FormControlLabel,
  IconButton,
} from '@mui/material';
import { DataGrid, GridColDef } from '@mui/x-data-grid';
import IconifyIcon from 'components/base/IconifyIcon';
import { couponApi } from 'services/api';
import { drawerWidth } from 'layouts/main-layout';

const Coupons = (): ReactElement => {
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

  const [coupons, setCoupons] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedRowIds, setSelectedRowIds] = useState<any[]>([]);
  const handleOpenDetails = (row: any) => console.log('View details');
  const [open, setOpen] = useState(false);
  const [currentCoupon, setCurrentCoupon] = useState<any>(null);

  const fetchCoupons = async () => {
    setLoading(true);
    try {
      const response = await couponApi.getAll();
      setCoupons(response.data);
    } catch (error) {
      console.error('Error fetching coupons:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCoupons();
  }, []);

  const handleOpen = (coupon: any = null) => {
    setCurrentCoupon(coupon || {
      code: '',
      description: '',
      discountAmount: 0,
      isPercentage: false,
      startDate: new Date().toISOString().split('T')[0],
      endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      usageLimit: 100,
      isActive: true
    });
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
    setCurrentCoupon(null);
  };

  const handleSave = async () => {
    try {
      if (currentCoupon.id) {
        await couponApi.update(currentCoupon.id, currentCoupon);
      } else {
        await couponApi.create(currentCoupon);
      }
      fetchCoupons();
      handleClose();
    } catch (error) {
      console.error('Error saving coupon:', error);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await couponApi.delete(id);
      fetchCoupons();
    } catch (error) {
      console.error('Error deleting:', error);
    }
  };

  const handleDeleteSelected = async () => {
    try {
      for (const id of selectedRowIds) {
        await couponApi.delete(id);
      }
      setSelectedRowIds([]);
      fetchCoupons();
    } catch (error) {
      console.error('Error deleting selected items:', error);
    }
  };


  const columns: GridColDef[] = [
    { field: 'id', headerName: 'ID', width: 70 },
    { 
      field: 'code', 
      headerName: 'Code', 
      width: 150,
      renderCell: (params) => (
        <Chip label={params.value} color="primary" variant="outlined" sx={{ fontWeight: 'bold' }} />
      )
    },
    { 
      field: 'discountAmount', 
      headerName: 'Discount', 
      width: 120,
      valueGetter: (params, row) => row.isPercentage ? `${row.discountAmount}%` : `$${row.discountAmount}`
    },
    { 
      field: 'usage', 
      headerName: 'Usage', 
      width: 150,
      valueGetter: (params, row) => `${row.usedCount} / ${row.usageLimit || '∞'}`
    },
    { 
      field: 'endDate', 
      headerName: 'Expiry', 
      width: 130,
      valueFormatter: (value: any) => new Date(value).toLocaleDateString()
    },
    {
      field: 'isActive',
      headerName: 'Status',
      width: 120,
      renderCell: (params) => (
        <Chip 
          label={params.value ? 'Active' : 'Inactive'} 
          color={params.value ? 'success' : 'default'} 
          size="small" 
        />
      ),
    },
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
        <Typography variant="h4">Coupon Management</Typography>
        <Button
          variant="contained"
          startIcon={<IconifyIcon icon="mdi:plus" />}
          onClick={() => handleOpen()}
        >Add New</Button>
      </Stack>

      <Box sx={{ height: 600, width: '100%', bgcolor: 'background.paper', borderRadius: 2, boxShadow: 1 }}>
        <DataGrid
          rows={coupons || []}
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

      <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
        <DialogTitle>{currentCoupon?.id ? 'Edit Coupon' : 'Add New Coupon'}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField
              label="Coupon Code"
              fullWidth
              value={currentCoupon?.code || ''}
              onChange={(e) => setCurrentCoupon({ ...currentCoupon, code: e.target.value.toUpperCase() })}
            />
            <TextField
              label="Description"
              fullWidth
              multiline
              rows={2}
              value={currentCoupon?.description || ''}
              onChange={(e) => setCurrentCoupon({ ...currentCoupon, description: e.target.value })}
            />
            <Stack direction="row" spacing={2}>
              <TextField
                label="Discount Amount"
                type="number"
                fullWidth
                value={currentCoupon?.discountAmount || 0}
                onChange={(e) => setCurrentCoupon({ ...currentCoupon, discountAmount: parseFloat(e.target.value) })}
              />
              <FormControlLabel
                control={
                  <Switch 
                    checked={currentCoupon?.isPercentage || false} 
                    onChange={(e) => setCurrentCoupon({ ...currentCoupon, isPercentage: e.target.checked })}
                  />
                }
                label="Percentage?"
              />
            </Stack>
            <Stack direction="row" spacing={2}>
              <TextField
                label="Start Date"
                type="date"
                fullWidth
                InputLabelProps={{ shrink: true }}
                value={currentCoupon?.startDate?.split('T')[0] || ''}
                onChange={(e) => setCurrentCoupon({ ...currentCoupon, startDate: e.target.value })}
              />
              <TextField
                label="End Date"
                type="date"
                fullWidth
                InputLabelProps={{ shrink: true }}
                value={currentCoupon?.endDate?.split('T')[0] || ''}
                onChange={(e) => setCurrentCoupon({ ...currentCoupon, endDate: e.target.value })}
              />
            </Stack>
            <TextField
              label="Usage Limit"
              type="number"
              fullWidth
              value={currentCoupon?.usageLimit || ''}
              onChange={(e) => setCurrentCoupon({ ...currentCoupon, usageLimit: parseInt(e.target.value) })}
            />
            <FormControlLabel
              control={
                <Switch 
                  checked={currentCoupon?.isActive || false} 
                  onChange={(e) => setCurrentCoupon({ ...currentCoupon, isActive: e.target.checked })}
                />
              }
              label="Active Status"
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

export default Coupons;
