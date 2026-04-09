import { useState, useEffect, ReactElement } from 'react';
import {
  Stack, Typography, Button, TextField, Dialog, DialogTitle, DialogContent,
  DialogActions, IconButton, Tooltip, Box, Paper, Chip, Divider, alpha, useTheme,
} from '@mui/material';
import { DataGrid, GridColDef } from '@mui/x-data-grid';
import IconifyIcon from 'components/base/IconifyIcon';
import { roleApi } from 'services/api';

const Roles = (): ReactElement => {
  const theme = useTheme();
  const [roles, setRoles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedRowIds, setSelectedRowIds] = useState<any[]>([]);
  const [open, setOpen] = useState(false);
  const [currentRole, setCurrentRole] = useState<any>(null);

  const fetchRoles = async () => {
    setLoading(true);
    try {
      const response = await roleApi.getAll();
      setRoles(response.data);
    } catch (error) { console.error('Error fetching roles:', error); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchRoles(); }, []);

  const handleOpen = (role: any = null) => { setCurrentRole(role || { name: '' }); setOpen(true); };
  const handleClose = () => { setOpen(false); setCurrentRole(null); };

  const handleSave = async () => {
    try {
      if (currentRole.id) { await roleApi.update(currentRole.id, currentRole); }
      else { await roleApi.create(currentRole); }
      fetchRoles(); handleClose();
    } catch (error) { console.error('Error saving role:', error); }
  };

  const handleDelete = async (id: number) => {
    try {
      await roleApi.delete(id);
      fetchRoles();
    } catch (error) {
      console.error('Error deleting:', error);
    }
  };

  const handleDeleteSelected = async () => {
    try {
      for (const id of selectedRowIds) {
        await roleApi.delete(id);
      }
      setSelectedRowIds([]);
      fetchRoles();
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
    { field: 'name', headerName: 'Role Name', flex: 1, renderCell: (p) => <Typography variant="body2" fontWeight={500}>{p.value}</Typography> },
    {
      field: 'actions', headerName: 'Actions', width: 120, headerAlign: 'center', align: 'center', sortable: false,
      renderCell: (params) => (
        <Stack direction="row" spacing={0.5} alignItems="center" justifyContent="center" sx={{ height: '100%' }}>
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
          <ActionButton title="View Details" color="success" icon="mdi:eye" onClick={() => console.log('View details')} />
          <ActionButton title="Edit" color="info" icon="mdi:pencil" onClick={() => handleOpen(params.row)} />
          <ActionButton title="Delete" color="error" icon="mdi:close" onClick={() => handleDelete(params.row.id)} />
        </Stack>
      ),
    },
  ];

  return (
    <Box sx={{ width: '100%' }}>
      <Paper elevation={0} sx={{ p: 2.5, mb: 3, borderRadius: 3, background: `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.08)} 0%, ${alpha(theme.palette.secondary.main, 0.04)} 100%)`, border: `1px solid ${alpha(theme.palette.primary.main, 0.12)}` }}>
        <Stack direction="row" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={2}>
          <Box>
            <Typography variant="h5" fontWeight={700} gutterBottom>Role Management</Typography>
            <Typography variant="body2" color="text.secondary">Total <strong>{roles.length}</strong> roles</Typography>
          </Box>
          <Button variant="contained" startIcon={<IconifyIcon icon="mdi:plus" />} onClick={() => handleOpen()}
            sx={{ borderRadius: 2, px: 2.5, fontWeight: 600, textTransform: 'none' }}>
            Add New
          </Button>
        </Stack>
      </Paper>

      <Paper elevation={0} sx={{ borderRadius: 3, overflow: 'hidden', border: `1px solid ${alpha(theme.palette.divider, 0.6)}` }}>
        <DataGrid rows={roles || []} columns={columns} loading={loading} pageSizeOptions={[10, 25, 50]} initialState={{ pagination: { paginationModel: { pageSize: 10 } }, sorting: { sortModel: [{ field: 'name', sort: 'asc' }] } }} checkboxSelection
          onRowSelectionModelChange={(newRowSelectionModel) => {
            setSelectedRowIds(newRowSelectionModel);
          }}
          disableRowSelectionOnClick
          sx={{ border: 'none', '& .MuiDataGrid-columnHeader': { bgcolor: alpha(theme.palette.primary.main, 0.06), fontWeight: 700, fontSize: 13 }, '& .MuiDataGrid-row:hover': { bgcolor: alpha(theme.palette.primary.main, 0.04) }, '& .MuiDataGrid-cell': { borderColor: alpha(theme.palette.divider, 0.4) } }}
          autoHeight />
      </Paper>

      <Dialog open={open} onClose={handleClose} maxWidth="xs" fullWidth PaperProps={{ sx: { borderRadius: 3 } }}>
        <DialogTitle sx={{ fontWeight: 700, fontSize: '1.1rem' }}>{currentRole?.id ? 'Edit Role' : 'Add New Role'}</DialogTitle>
        <Divider />
        <DialogContent sx={{ pt: 2.5 }}>
          <TextField label="Role Name" fullWidth size="small" value={currentRole?.name || ''} onChange={(e) => setCurrentRole({ ...currentRole, name: e.target.value })} />
        </DialogContent>
        <Divider />
        <DialogActions sx={{ p: 2, gap: 1 }}>
          <Button onClick={handleClose} variant="outlined" sx={{ borderRadius: 2, textTransform: 'none' }}>Cancel</Button>
          <Button onClick={handleSave} variant="contained" sx={{ borderRadius: 2, textTransform: 'none', px: 3 }}>{currentRole?.id ? 'Update' : 'Add New'}</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Roles;
