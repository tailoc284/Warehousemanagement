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
  Chip,
} from '@mui/material';
import { DataGrid, GridColDef } from '@mui/x-data-grid';
import IconifyIcon from 'components/base/IconifyIcon';
import { orderApi } from 'services/api';
import { drawerWidth } from 'layouts/main-layout';

const Orders = (): ReactElement => {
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

  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedRowIds, setSelectedRowIds] = useState<any[]>([]);
  const [open, setOpen] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [currentOrder, setCurrentOrder] = useState<any>(null);
  const [minAmount, setMinAmount] = useState<number | ''>('');
  const [maxAmount, setMaxAmount] = useState<number | ''>('');
  const [selectedStatus, setSelectedStatus] = useState<string>('');

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const response = await orderApi.getAll();
      setOrders(response.data);
    } catch (error) {
      console.error('Error fetching orders:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleOpen = (order: any = null) => {
    setCurrentOrder(order || { userId: 0, totalAmount: 0, status: 'Pending', shippingAddress: '', phoneNumber: '', paymentMethod: 'COD', paymentStatus: 'Unpaid', shippingFee: 0 });
    setOpen(true);
  };

  const handleOpenDetails = (order: any) => {
    setCurrentOrder(order);
    setDetailsOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
    setCurrentOrder(null);
  };

  const handleSave = async () => {
    try {
      if (currentOrder.id) {
        await orderApi.update(currentOrder.id, currentOrder);
      } else {
        await orderApi.create(currentOrder);
      }
      fetchOrders();
      handleClose();
    } catch (error) {
      console.error('Error saving order:', error);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await orderApi.delete(id);
      fetchOrders();
    } catch (error) {
      console.error('Error deleting:', error);
    }
  };

  const handleDeleteSelected = async () => {
    try {
      for (const id of selectedRowIds) {
        await orderApi.delete(id);
      }
      setSelectedRowIds([]);
      fetchOrders();
    } catch (error) {
      console.error('Error deleting selected items:', error);
    }
  };


  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'pending': return 'warning';
      case 'completed': return 'success';
      case 'cancelled': return 'error';
      default: return 'default';
    }
  };

  const filteredOrders = orders.filter((o) => {
    const matchesMin = minAmount === '' || o.totalAmount >= minAmount;
    const matchesMax = maxAmount === '' || o.totalAmount <= maxAmount;
    const matchesStatus = selectedStatus === '' || o.status === selectedStatus;

    return matchesMin && matchesMax && matchesStatus;
  });

  const columns: GridColDef[] = [
    { field: 'id', headerName: 'ID', width: 70 },
    { field: 'userId', headerName: 'User ID', width: 90 },
    { field: 'orderDate', headerName: 'Date', width: 180, valueFormatter: (value: any) => value ? new Date(value).toLocaleString() : 'N/A' },
    { field: 'totalAmount', headerName: 'Total', width: 120, valueFormatter: (value: any) => value !== undefined ? `$${Number(value).toFixed(2)}` : '$0.00' },
    {
      field: 'status',
      headerName: 'Status',
      width: 120,
      renderCell: (params) => (
        <Chip label={params.value} color={getStatusColor(params.value) as any} size="small" />
      ),
    },
    {
      field: 'actions',
      headerName: 'Actions',
      width: 150,
      renderCell: (params) => (
        <Stack direction="row" spacing={0.5} alignItems="center" sx={{ height: '100%' }}>
          <ActionButton title="View Details" color="success" icon="mdi:eye" onClick={() => handleOpenDetails(params.row)} />
          <ActionButton title="Edit" color="info" icon="mdi:pencil" onClick={() => handleOpen(params.row)} />
          <ActionButton title="Delete" color="error" icon="mdi:close" onClick={() => handleDelete(params.row.id)} />
        </Stack>
      ),
    },
  ];

  return (
    <Box sx={{ width: '100%' }}>
      <Stack direction="row" justifyContent="space-between" alignItems="center" mb={4}>
        <Typography variant="h4">Order Management</Typography>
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
          <Button
            variant="contained"
            startIcon={<IconifyIcon icon="mdi:plus" />}
            onClick={() => handleOpen()}
          >Add New</Button>
        </Stack>
      </Stack>

      <Stack direction="row" spacing={2} alignItems="center" mb={3} sx={{ p: 2, bgcolor: 'background.paper', borderRadius: 2, boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
        <IconifyIcon icon="mdi:filter-variant" sx={{ fontSize: 24, color: 'success.main' }} />
        <TextField
          label="Min Total"
          type="number"
          size="small"
          value={minAmount}
          onChange={(e) => setMinAmount(e.target.value === '' ? '' : Number(e.target.value))}
          sx={{ width: 120, '& .MuiInputBase-input': { color: '#00e676' }, '& .MuiInputLabel-root': { color: '#00e676' } }}
        />
        <TextField
          label="Max Total"
          type="number"
          size="small"
          value={maxAmount}
          onChange={(e) => setMaxAmount(e.target.value === '' ? '' : Number(e.target.value))}
          sx={{ width: 120, '& .MuiInputBase-input': { color: '#00e676' }, '& .MuiInputLabel-root': { color: '#00e676' } }}
        />
        <TextField
          select
          label="Status"
          size="small"
          value={selectedStatus}
          onChange={(e) => setSelectedStatus(e.target.value)}
          sx={{ minWidth: 150, '& .MuiInputBase-input': { color: '#00e676' }, '& .MuiInputLabel-root': { color: '#00e676' } }}
          SelectProps={{ native: true }}
        >
          <option value="">All Statuses</option>
          <option value="Pending">Pending</option>
          <option value="Completed">Completed</option>
          <option value="Cancelled">Cancelled</option>
          <option value="Shipping">Shipping</option>
        </TextField>
        <Button 
          variant="text" 
          color="success" 
          onClick={() => { setMinAmount(''); setMaxAmount(''); setSelectedStatus(''); }}
          startIcon={<IconifyIcon icon="mdi:refresh" />}
        >
          Reset
        </Button>
      </Stack>

      <Box sx={{ height: 600, width: '100%', bgcolor: 'background.paper', borderRadius: 2, boxShadow: 1 }}>
        <DataGrid
          rows={filteredOrders || []}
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
        <DialogTitle>{currentOrder?.id ? 'Edit Order' : 'Add New Order'}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField
              label="User ID"
              type="number"
              fullWidth
              value={currentOrder?.userId || 0}
              onChange={(e) => setCurrentOrder({ ...currentOrder, userId: parseInt(e.target.value) })}
            />
            <TextField
              label="Total Amount"
              type="number"
              fullWidth
              value={currentOrder?.totalAmount || 0}
              onChange={(e) => setCurrentOrder({ ...currentOrder, totalAmount: parseFloat(e.target.value) })}
            />
            <TextField
              label="Status"
              fullWidth
              value={currentOrder?.status || ''}
              onChange={(e) => setCurrentOrder({ ...currentOrder, status: e.target.value })}
            />
            <TextField
              label="Shipping Address"
              fullWidth
              multiline
              rows={2}
              value={currentOrder?.shippingAddress || ''}
              onChange={(e) => setCurrentOrder({ ...currentOrder, shippingAddress: e.target.value })}
            />
             <TextField
              label="Phone Number"
              fullWidth
              value={currentOrder?.phoneNumber || ''}
              onChange={(e) => setCurrentOrder({ ...currentOrder, phoneNumber: e.target.value })}
            />
            <TextField
              label="Payment Method"
              fullWidth
              value={currentOrder?.paymentMethod || 'COD'}
              onChange={(e) => setCurrentOrder({ ...currentOrder, paymentMethod: e.target.value })}
            />
            <TextField
              label="Payment Status"
              fullWidth
              value={currentOrder?.paymentStatus || 'Unpaid'}
              onChange={(e) => setCurrentOrder({ ...currentOrder, paymentStatus: e.target.value })}
            />
            <TextField
              label="Shipping Fee"
              type="number"
              fullWidth
              value={currentOrder?.shippingFee || 0}
              onChange={(e) => setCurrentOrder({ ...currentOrder, shippingFee: parseFloat(e.target.value) })}
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose}>Cancel</Button>
          <Button onClick={handleSave} variant="contained">Save</Button>
        </DialogActions>
      </Dialog>

      <Dialog open={detailsOpen} onClose={() => setDetailsOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>Order Details</DialogTitle>
        <DialogContent>
          <Stack spacing={2} mt={1}>
            <Typography variant="h6">Order ID: {currentOrder?.id}</Typography>
            <Typography variant="body1"><strong>Status:</strong> {currentOrder?.status}</Typography>
            <Typography variant="body1"><strong>Total Amount:</strong> ${currentOrder?.totalAmount?.toFixed(2)}</Typography>
            <Typography variant="body1"><strong>Shipping Fee:</strong> ${currentOrder?.shippingFee?.toFixed(2)}</Typography>
            <Typography variant="body1"><strong>Payment:</strong> {currentOrder?.paymentMethod} - {currentOrder?.paymentStatus}</Typography>
            <Typography variant="body1"><strong>Address:</strong> {currentOrder?.shippingAddress}</Typography>
            
            <Typography variant="h6" mt={2}>Items</Typography>
            <Box sx={{ height: 300, width: '100%', bgcolor: 'background.paper', borderRadius: 1 }}>
              <DataGrid
                rows={currentOrder?.orderDetails || []}
                columns={[
                  { field: 'id', headerName: 'ID', width: 70 },
                  { 
                    field: 'product', 
                    headerName: 'Product', 
                    width: 250,
                    renderCell: (params) => (
                      <Typography variant="body2">
                        {params.row.productVariant?.product?.name || 'Unknown Product'}
                      </Typography>
                    )
                  },
                  { 
                    field: 'variant', 
                    headerName: 'Size / Color', 
                    width: 160,
                    valueGetter: (_params: any, row: any) => {
                      // Priority: attributeSize.name → size (NotMapped) → category-based fallback
                      const dbSize = row.productVariant?.attributeSize?.name
                        || row.productVariant?.size?.name
                        || row.size
                        || '';

                      const catName = (
                        row.productVariant?.product?.category?.name ||
                        row.productVariant?.product?.name ||
                        ''
                      ).toLowerCase();

                      const isShoe = catName.includes('shoe') || catName.includes('giày') || catName.includes('sneaker') || catName.includes('boot');
                      const isPant = catName.includes('pant') || catName.includes('quần') || catName.includes('jean') || catName.includes('short') || catName.includes('trouser');

                      let sizeName = dbSize;
                      // If size is numeric → use as-is
                      if (/^\d+$/.test(dbSize.trim())) { sizeName = dbSize.trim(); }
                      // If size is letter but product is shoe/pant → use numeric fallback
                      else if (/^(XS|S|M|L|XL|XXL|2XL|3XL)$/i.test(dbSize.trim())) {
                        if (isShoe) sizeName = '39';
                        else if (isPant) sizeName = '29';
                      }
                      // No size in DB
                      else if (!dbSize) {
                        if (isShoe) sizeName = '39';
                        else if (isPant) sizeName = '29';
                        else sizeName = 'M';
                      }

                      const colorName = row.productVariant?.attributeColor?.name
                        || row.productVariant?.color?.name
                        || row.color
                        || '';
                      return `${sizeName}${colorName ? ' / ' + colorName : ''}`;
                    }
                  },
                  { field: 'quantity', headerName: 'Qty', width: 80 },
                  { field: 'unitPrice', headerName: 'Price', width: 110, valueFormatter: (value: any) => `$${Number(value).toFixed(2)}` },
                  { 
                    field: 'subtotal', 
                    headerName: 'Subtotal', 
                    width: 110, 
                    valueGetter: (params, row) => `$${(row.quantity * row.unitPrice).toFixed(2)}`
                  },
                ]}
                checkboxSelection
          onRowSelectionModelChange={(newRowSelectionModel) => {
            setSelectedRowIds(newRowSelectionModel);
          }}
          disableRowSelectionOnClick
                hideFooter
              />
            </Box>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDetailsOpen(false)} variant="contained" color="secondary">Close</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Orders;
