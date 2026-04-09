import { useState, useEffect, ReactElement } from 'react';
import { Stack, Typography, IconButton, Tooltip, Box, Paper, Chip, alpha, useTheme, Button, Avatar } from '@mui/material';
import { DataGrid, GridColDef } from '@mui/x-data-grid';
import IconifyIcon from 'components/base/IconifyIcon';
import { userApi } from 'services/api';

const UserTrash = (): ReactElement => {
  const theme = useTheme();
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedRowIds, setSelectedRowIds] = useState<any[]>([]);

  const fetchTrash = async () => {
    setLoading(true);
    try {
      const response = await userApi.getTrash();
      setUsers(response.data);
    } catch (error) { console.error('Error fetching trash users:', error); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchTrash(); }, []);

  const handleRestore = async (id: number) => {
    try { await userApi.restore(id); fetchTrash(); }
    catch (error) { console.error('Error restoring user:', error); }
  };

  const handleForceDelete = async (id: number) => {
    try {
      await userApi.forceDelete(id);
      fetchTrash();
    } catch (error) {
      console.error('Error force deleting:', error);
    }
  };

  const handleRestoreSelected = async () => {
    try {
      for (const id of selectedRowIds) {
        await userApi.restore(id);
      }
      setSelectedRowIds([]);
      fetchTrash();
    } catch (error) {
      console.error('Error restoring selected items:', error);
    }
  };

  const handleForceDeleteSelected = async () => {
    try {
      for (const id of selectedRowIds) {
        await userApi.forceDelete(id);
      }
      setSelectedRowIds([]);
      fetchTrash();
    } catch (error) {
      console.error('Error permanently deleting selected items:', error);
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
      field: 'username', headerName: 'Username', width: 220,
      renderCell: (params) => (
        <Stack direction="row" spacing={1.5} alignItems="center" sx={{ py: 1 }}>
          <Avatar sx={{ width: 32, height: 32, fontSize: 13, bgcolor: theme.palette.primary.main, flexShrink: 0 }}>
            {params.value?.[0]?.toUpperCase()}
          </Avatar>
          <Box sx={{ minWidth: 0 }}>
            <Typography variant="body2" fontWeight={600} sx={{ lineHeight: 1.3, textDecoration: 'line-through', color: 'text.secondary' }}>{params.value}</Typography>
            <Typography variant="caption" color="text.secondary" sx={{ lineHeight: 1.3, display: 'block' }}>{params.row.fullName}</Typography>
          </Box>
        </Stack>
      ),
    },
    { field: 'email', headerName: 'Email', flex: 1 },
    {
      field: 'role', headerName: 'Role', width: 120,
      renderCell: (params) => (
        <Chip label={params.row.role?.name || 'User'} color={params.row.role?.name === 'Admin' ? 'primary' : 'default'} size="small" variant="outlined" sx={{ fontWeight: 600 }} />
      ),
    },
    {
      field: 'actions', headerName: 'Actions', width: 120, headerAlign: 'center', align: 'center', sortable: false,
      renderCell: (params) => (
        <Stack direction="row" spacing={0.5} alignItems="center" justifyContent="center" sx={{ height: '100%' }}>
          <ActionButton title="View Details" color="success" icon="mdi:eye" onClick={() => console.log('View details')} />
          <ActionButton title="Restore" color="info" icon="mdi:restore" onClick={() => handleRestore(params.row.id)} />
          <ActionButton title="Permanently Delete" color="error" icon="mdi:close" onClick={() => handleForceDelete(params.row.id)} />
        </Stack>
      ),
    },
  ];

  return (
    <Box sx={{ width: '100%' }}>
      <Paper elevation={0} sx={{ p: 2.5, mb: 3, borderRadius: 3, background: `linear-gradient(135deg, ${alpha(theme.palette.error.main, 0.1)} 0%, ${alpha(theme.palette.warning.main, 0.06)} 100%)`, border: `1px solid ${alpha(theme.palette.error.main, 0.25)}` }}>
        <Stack direction="row" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={2}>
          <Stack direction="row" spacing={1.5} alignItems="center">
            <Box sx={{ color: 'error.main', display: 'flex' }}><IconifyIcon icon="mdi:delete-clock" fontSize={32} /></Box>
            <Box>
              <Typography variant="h5" fontWeight={700} color="error.main">Recycle Bin — Users</Typography>
              <Typography variant="body2" color="text.secondary"><strong>{users.length}</strong> deleted items · Restore or permanently delete</Typography>
            </Box>
          </Stack>
          {selectedRowIds.length > 0 ? (
            <Stack direction="row" spacing={1}>
              <Button
                variant="contained"
                color="success"
                startIcon={<IconifyIcon icon="mdi:restore" />}
                onClick={handleRestoreSelected}
                sx={{ borderRadius: 2, px: 2, fontWeight: 600, textTransform: 'none' }}
              >
                Restore Selected ({selectedRowIds.length})
              </Button>
              <Button
                variant="contained"
                color="error"
                startIcon={<IconifyIcon icon="mdi:delete-forever" />}
                onClick={handleForceDeleteSelected}
                sx={{ borderRadius: 2, px: 2, fontWeight: 600, textTransform: 'none' }}
              >
                Delete Selected ({selectedRowIds.length})
              </Button>
            </Stack>
          ) : (
            <Chip icon={<IconifyIcon icon="mdi:alert" />} label="Cannot be undone after permanent deletion" color="error" variant="outlined" size="small" />
          )}
        </Stack>
      </Paper>
      <Paper elevation={0} sx={{ borderRadius: 3, overflow: 'hidden', border: `1px solid ${alpha(theme.palette.error.main, 0.15)}` }}>
        <DataGrid rows={users || []} columns={columns} loading={loading} pageSizeOptions={[10, 25, 50]} initialState={{ pagination: { paginationModel: { pageSize: 10 } } }} checkboxSelection
          onRowSelectionModelChange={(newRowSelectionModel) => {
            setSelectedRowIds(newRowSelectionModel);
          }}
          disableRowSelectionOnClick
          sx={{ border: 'none', '& .MuiDataGrid-columnHeader': { bgcolor: alpha(theme.palette.error.main, 0.05), fontWeight: 700, fontSize: 13 }, '& .MuiDataGrid-row:hover': { bgcolor: alpha(theme.palette.error.main, 0.03) }, '& .MuiDataGrid-cell': { borderColor: alpha(theme.palette.divider, 0.4) } }}
          autoHeight />
      </Paper>
    </Box>
  );
};

export default UserTrash;
