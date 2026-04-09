import { useState, useEffect, ReactElement } from 'react';
import {
  Stack, Typography, Button, TextField, Dialog, DialogTitle, DialogContent, DialogActions,
  IconButton, Tooltip, Box, Paper, Chip, Avatar, Divider, InputAdornment,
  MenuItem, Select, FormControl, InputLabel, alpha, useTheme,
} from '@mui/material';
import { DataGrid, GridColDef } from '@mui/x-data-grid';
import IconifyIcon from 'components/base/IconifyIcon';
import { userApi, roleApi } from 'services/api';

const Users = (): ReactElement => {
  const theme = useTheme();
  const [users, setUsers] = useState<any[]>([]);
  const [roles, setRoles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedRowIds, setSelectedRowIds] = useState<any[]>([]);
  const [open, setOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [searchText, setSearchText] = useState('');
  const [selectedRole, setSelectedRole] = useState<number | ''>('');

  const fetchData = async () => {
    setLoading(true);
    try {
      const [userRes, roleRes] = await Promise.all([userApi.getAll(), roleApi.getAll()]);
      setUsers(userRes.data);
      setRoles(roleRes.data);
    } catch (error) { console.error('Error fetching users/roles:', error); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchData(); }, []);

  const handleOpen = (user: any = null) => {
    setCurrentUser(user || { username: '', email: '', roleId: 1, password: '', fullName: '' });
    setOpen(true);
  };
  const handleClose = () => { setOpen(false); setCurrentUser(null); };
  const handleSave = async () => {
    try {
      const { role, orders, ...userData } = currentUser;
      if (currentUser.id) { await userApi.update(currentUser.id, userData); }
      else { await userApi.create(userData); }
      fetchData(); handleClose();
    } catch (error) { console.error('Error saving user:', error); }
  };
  const handleDelete = async (id: number) => {
    try {
      await userApi.delete(id);
      fetchData();
    } catch (error) {
      console.error('Error deleting:', error);
    }
  };

  const handleDeleteSelected = async () => {
    try {
      for (const id of selectedRowIds) {
        await userApi.delete(id);
      }
      setSelectedRowIds([]);
      fetchData();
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
      field: 'username', headerName: 'Username', width: 220,
      renderCell: (params) => (
        <Stack direction="row" spacing={1.5} alignItems="center" sx={{ py: 1 }}>
          <Avatar sx={{ width: 32, height: 32, fontSize: 13, bgcolor: theme.palette.primary.main, flexShrink: 0 }}>
            {params.value?.[0]?.toUpperCase()}
          </Avatar>
          <Box sx={{ minWidth: 0 }}>
            <Typography variant="body2" fontWeight={600} sx={{ lineHeight: 1.3 }}>{params.value}</Typography>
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
          <ActionButton title="Edit" color="info" icon="mdi:pencil" onClick={() => handleOpen(params.row)} />
          <ActionButton title="Delete" color="error" icon="mdi:close" onClick={() => handleDelete(params.row.id)} />
        </Stack>
      ),
    },
  ];

  const filteredUsers = users.filter((u) => {
    const matchesSearch =
      u.username?.toLowerCase().includes(searchText.toLowerCase()) ||
      u.email?.toLowerCase().includes(searchText.toLowerCase()) ||
      u.role?.name?.toLowerCase().includes(searchText.toLowerCase());
    const matchesRole = selectedRole === '' || u.roleId === selectedRole;
    return matchesSearch && matchesRole;
  });

  return (
    <Box sx={{ width: '100%' }}>
      {/* Header */}
      <Paper elevation={0} sx={{ p: 2.5, mb: 3, borderRadius: 3, background: `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.08)} 0%, ${alpha(theme.palette.info.main, 0.04)} 100%)`, border: `1px solid ${alpha(theme.palette.primary.main, 0.12)}` }}>
        <Stack direction="row" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={2}>
          <Box>
            <Typography variant="h5" fontWeight={700} gutterBottom>User Management</Typography>
            <Typography variant="body2" color="text.secondary">Total <strong>{users.length}</strong> users</Typography>
          </Box>
          <Stack direction="row" spacing={1.5} alignItems="center" flexWrap="wrap" gap={1}>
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
              size="small" placeholder="Search..." value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              InputProps={{ startAdornment: <InputAdornment position="start"><IconifyIcon icon="mdi:magnify" fontSize={18} /></InputAdornment> }}
              sx={{ width: 200 }}
            />
            <FormControl size="small" sx={{ minWidth: 150 }}>
              <InputLabel>Filter by Role</InputLabel>
              <Select value={selectedRole} label="Filter by Role" onChange={(e) => setSelectedRole(e.target.value as number | '')}>
                <MenuItem value="">All Roles</MenuItem>
                {roles.map((role) => <MenuItem key={role.id} value={role.id}>{role.name}</MenuItem>)}
              </Select>
            </FormControl>
            {(searchText || selectedRole !== '') && (
              <Tooltip title="Clear filters">
                <IconButton size="small" onClick={() => { setSelectedRole(''); setSearchText(''); }}>
                  <IconifyIcon icon="mdi:close-circle" fontSize={18} />
                </IconButton>
              </Tooltip>
            )}
            <Button variant="contained" startIcon={<IconifyIcon icon="mdi:account-plus" />} onClick={() => handleOpen()}
              sx={{ borderRadius: 2, px: 2.5, fontWeight: 600, textTransform: 'none' }}>
              Add New User
            </Button>
          </Stack>
        </Stack>
      </Paper>

      {/* Table */}
      <Paper elevation={0} sx={{ borderRadius: 3, overflow: 'hidden', border: `1px solid ${alpha(theme.palette.divider, 0.6)}` }}>
        <DataGrid
          rows={filteredUsers || []}
          columns={columns}
          loading={loading}
          pageSizeOptions={[10, 25, 50]}
          initialState={{ pagination: { paginationModel: { pageSize: 10 } }, sorting: { sortModel: [{ field: 'fullName', sort: 'asc' }] } }}
          checkboxSelection
          onRowSelectionModelChange={(newRowSelectionModel) => {
            setSelectedRowIds(newRowSelectionModel);
          }}
          disableRowSelectionOnClick
          getRowHeight={() => 'auto'}
          sx={{
            border: 'none',
            '& .MuiDataGrid-columnHeader': { bgcolor: alpha(theme.palette.primary.main, 0.06), fontWeight: 700, fontSize: 13 },
            '& .MuiDataGrid-row:hover': { bgcolor: alpha(theme.palette.primary.main, 0.04) },
            '& .MuiDataGrid-cell': { borderColor: alpha(theme.palette.divider, 0.4), display: 'flex', alignItems: 'center' },
          }}
          autoHeight
        />
      </Paper>

      {/* Dialog */}
      <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: 3 } }}>
        <DialogTitle sx={{ fontWeight: 700, fontSize: '1.1rem' }}>{currentUser?.id ? 'Edit User' : 'Add New User'}</DialogTitle>
        <Divider />
        <DialogContent sx={{ pt: 3.5, pb: 2.5 }}>
          <Stack spacing={3}>
            <Stack direction="row" spacing={2.5}>
              <TextField label="Username" fullWidth value={currentUser?.username || ''} onChange={(e) => setCurrentUser({ ...currentUser, username: e.target.value })} />
              <TextField label="Full Name" fullWidth value={currentUser?.fullName || ''} onChange={(e) => setCurrentUser({ ...currentUser, fullName: e.target.value })} />
            </Stack>
            <TextField label="Email" fullWidth type="email" value={currentUser?.email || ''} onChange={(e) => setCurrentUser({ ...currentUser, email: e.target.value })} />
            <TextField label="Password" type="password" fullWidth value={currentUser?.password || ''}
              onChange={(e) => setCurrentUser({ ...currentUser, password: e.target.value })}
              placeholder={currentUser?.id ? '(Leave blank to keep current password)' : ''} />
            <FormControl fullWidth>
              <InputLabel>Role</InputLabel>
              <Select value={currentUser?.roleId || ''} label="Role" onChange={(e) => setCurrentUser({ ...currentUser, roleId: e.target.value })}>
                {roles.map((role) => <MenuItem key={role.id} value={role.id}>{role.name}</MenuItem>)}
              </Select>
            </FormControl>
          </Stack>
        </DialogContent>
        <Divider />
        <DialogActions sx={{ p: 2, gap: 1 }}>
          <Button onClick={handleClose} variant="outlined" sx={{ borderRadius: 2, textTransform: 'none' }}>Cancel</Button>
          <Button onClick={handleSave} variant="contained" sx={{ borderRadius: 2, textTransform: 'none', px: 3 }}>{currentUser?.id ? 'Update' : 'Add New'}</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Users;
