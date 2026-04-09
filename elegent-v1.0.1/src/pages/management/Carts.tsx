import { useState, useEffect, ReactElement } from 'react';
import {
  Stack, Typography, Button, IconButton, Tooltip, Box, Paper, Chip, Avatar, alpha, useTheme,
} from '@mui/material';
import { DataGrid, GridColDef } from '@mui/x-data-grid';
import IconifyIcon from 'components/base/IconifyIcon';
import { cartApi } from 'services/api';

const Carts = (): ReactElement => {
  const theme = useTheme();
  const [carts, setCarts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedRowIds, setSelectedRowIds] = useState<any[]>([]);

  const fetchCarts = async () => {
    setLoading(true);
    try {
      const response = await cartApi.getAll();
      setCarts(response.data);
    } catch (error) { console.error('Error fetching carts:', error); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchCarts(); }, []);

  const handleDelete = async (id: number) => {
    try {
      await cartApi.delete(id);
      fetchCarts();
    } catch (error) {
      console.error('Error deleting:', error);
    }
  };

  const handleDeleteSelected = async () => {
    try {
      for (const id of selectedRowIds) {
        await cartApi.delete(id);
      }
      setSelectedRowIds([]);
      fetchCarts();
    } catch (error) {
      console.error('Error deleting selected items:', error);
    }
  };


  const ActionButton = ({ title, color, icon, onClick }: any) => (
    <Tooltip title={title} arrow>
      <IconButton size="small" onClick={onClick} sx={{
        color: `${color}.main`, border: '1px solid',
        borderColor: alpha((theme.palette as any)[color]?.main || '#000', 0.4),
        borderRadius: '50%', width: 32, height: 32,
        '&:hover': { bgcolor: alpha((theme.palette as any)[color]?.main || '#000', 0.12), borderColor: `${color}.main`, transform: 'scale(1.08)' },
        transition: 'all 0.18s ease',
      }}>
        <IconifyIcon icon={icon} width={18} height={18} />
      </IconButton>
    </Tooltip>
  );

  const columns: GridColDef[] = [
    { field: 'id', headerName: 'ID', width: 70, renderCell: (p) => <Chip label={p.value} size="small" variant="outlined" sx={{ fontWeight: 600, fontSize: 11 }} /> },
    {
      field: 'customerName', headerName: 'Customer', width: 160,
      renderCell: (params) => (
        <Stack direction="row" spacing={1} alignItems="center">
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
          <Avatar sx={{ width: 28, height: 28, fontSize: 12, bgcolor: theme.palette.info.main }}>
            {params.value?.[0]?.toUpperCase() || 'U'}
          </Avatar>
          <Typography variant="body2" fontWeight={600}>{params.value}</Typography>
        </Stack>
      ),
    },
    {
      field: 'product', headerName: 'Product', width: 240,
      renderCell: (params) => (
        <Stack direction="row" spacing={1.5} alignItems="center">
          <Avatar src={params.row.image ? `http://localhost:5174${params.row.image}` : ''} variant="rounded"
            sx={{ width: 36, height: 36, border: `1px solid ${alpha(theme.palette.divider, 0.5)}` }} />
          <Box>
            <Typography variant="body2" fontWeight={600} noWrap sx={{ maxWidth: 160 }}>{params.row.productName}</Typography>
            <Stack direction="row" spacing={0.5}>
              {params.row.color && <Chip label={params.row.color} size="small" sx={{ fontSize: 10, height: 18 }} />}
              {params.row.size && <Chip label={params.row.size} size="small" sx={{ fontSize: 10, height: 18 }} />}
            </Stack>
          </Box>
        </Stack>
      ),
    },
    {
      field: 'price', headerName: 'Unit Price', width: 110,
      valueGetter: (params, row) => `$${row.price}`,
    },
    {
      field: 'quantity', headerName: 'Qty', width: 80,
      renderCell: (params) => <Chip label={`× ${params.value}`} size="small" variant="outlined" color="primary" sx={{ fontWeight: 700 }} />,
    },
    {
      field: 'subTotal', headerName: 'Subtotal', width: 120,
      valueGetter: (params, row) => `$${row.subTotal}`,
      renderCell: (params) => <Typography variant="body2" fontWeight={700} color="success.main">{params.formattedValue}</Typography>,
    },
    {
      field: 'addedDate', headerName: 'Date Added', width: 160,
      valueFormatter: (value: any) => value ? new Date(value).toLocaleString() : '-',
    },
    {
      field: 'actions', headerName: 'Actions', width: 120, headerAlign: 'center', align: 'center', sortable: false,
      renderCell: (params) => (
        <Stack direction="row" spacing={0.5} alignItems="center" justifyContent="center" sx={{ height: '100%' }}>
          <ActionButton title="View Details" color="success" icon="mdi:eye" onClick={() => console.log('View details')} />
          <ActionButton title="Delete" color="error" icon="mdi:close" onClick={() => handleDelete(params.row.id)} />
        </Stack>
      ),
    },
  ];

  return (
    <Box sx={{ width: '100%' }}>
      <Paper elevation={0} sx={{ p: 2.5, mb: 3, borderRadius: 3, background: `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.08)} 0%, ${alpha(theme.palette.success.main, 0.04)} 100%)`, border: `1px solid ${alpha(theme.palette.primary.main, 0.12)}` }}>
        <Stack direction="row" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={2}>
          <Box>
            <Typography variant="h5" fontWeight={700} gutterBottom>Cart Management</Typography>
            <Typography variant="body2" color="text.secondary">
              Total <strong>{carts.length}</strong> cart items
            </Typography>
          </Box>
          <Button variant="outlined" startIcon={<IconifyIcon icon="mdi:refresh" />} onClick={fetchCarts}
            sx={{ borderRadius: 2, textTransform: 'none' }}>
            Refresh
          </Button>
        </Stack>
      </Paper>

      <Paper elevation={0} sx={{ borderRadius: 3, overflow: 'hidden', border: `1px solid ${alpha(theme.palette.divider, 0.6)}` }}>
        <DataGrid rows={carts} columns={columns} loading={loading} pageSizeOptions={[10, 25, 50]}
          initialState={{ pagination: { paginationModel: { pageSize: 10 } } }} checkboxSelection
          onRowSelectionModelChange={(newRowSelectionModel) => {
            setSelectedRowIds(newRowSelectionModel);
          }}
          disableRowSelectionOnClick
          rowHeight={65}
          sx={{ border: 'none', '& .MuiDataGrid-columnHeader': { bgcolor: alpha(theme.palette.primary.main, 0.06), fontWeight: 700, fontSize: 13 }, '& .MuiDataGrid-row:hover': { bgcolor: alpha(theme.palette.primary.main, 0.04) }, '& .MuiDataGrid-cell': { borderColor: alpha(theme.palette.divider, 0.4) } }}
          autoHeight />
      </Paper>
    </Box>
  );
};

export default Carts;
