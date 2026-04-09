import { useState, useEffect, ReactElement } from 'react';
import {
  Stack, Typography, Button, TextField, Dialog, DialogTitle, DialogContent, DialogActions,
  IconButton, Tooltip, Box, Paper, Chip, Divider, Switch, FormControlLabel, alpha, useTheme,
} from '@mui/material';
import { DataGrid, GridColDef } from '@mui/x-data-grid';
import IconifyIcon from 'components/base/IconifyIcon';
import { contactApi } from 'services/api';

const Contacts = (): ReactElement => {
  const theme = useTheme();
  const [contacts, setContacts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedRowIds, setSelectedRowIds] = useState<any[]>([]);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [viewItem, setViewItem] = useState<any>(null);
  const [open, setOpen] = useState(false);
  const [currentContact, setCurrentContact] = useState<any>(null);

  const handleOpenDetails = (item: any) => { setViewItem(item); setDetailsOpen(true); };

  const fetchContacts = async () => {
    setLoading(true);
    try { const response = await contactApi.getAll(); setContacts(response.data); }
    catch (error) { console.error('Error fetching contacts:', error); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchContacts(); }, []);
  const handleOpen = (contact: any = null) => { setCurrentContact(contact || { fullName: '', email: '', phone: '', message: '', isResolved: false, replyMessage: '' }); setOpen(true); };
  const handleClose = () => { setOpen(false); setCurrentContact(null); };
  const handleSave = async () => {
    try {
      if (currentContact.id) { await contactApi.update(currentContact.id, currentContact); }
      else { await contactApi.create(currentContact); }
      fetchContacts(); handleClose();
    } catch (error) { console.error('Error saving contact:', error); }
  };
  const handleDelete = async (id: number) => {
    try {
      await contactApi.delete(id);
      fetchContacts();
    } catch (error) {
      console.error('Error deleting:', error);
    }
  };

  const handleDeleteSelected = async () => {
    try {
      for (const id of selectedRowIds) {
        await contactApi.delete(id);
      }
      setSelectedRowIds([]);
      fetchContacts();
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
    { field: 'fullName', headerName: 'Full Name', width: 160, renderCell: (p) => <Typography variant="body2" fontWeight={600}>{p.value}</Typography> },
    { field: 'email', headerName: 'Email', flex: 1 },
    { field: 'phone', headerName: 'Phone', width: 130 },
    {
      field: 'isResolved', headerName: 'Status', width: 120,
      renderCell: (params) => (
        <Chip label={params.row.isResolved ? 'Resolved' : 'Pending'} size="small"
          color={params.row.isResolved ? 'success' : 'warning'} variant={params.row.isResolved ? 'filled' : 'outlined'} sx={{ fontWeight: 600 }} />
      ),
    },
    {
      field: 'createdAt', headerName: 'Date Sent', width: 160,
      renderCell: (params) => <Typography variant="caption">{params.row.createdAt ? new Date(params.row.createdAt).toLocaleString() : '-'}</Typography>,
    },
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
          <ActionButton title="View Details" color="success" icon="mdi:eye" onClick={() => handleOpenDetails(params.row)} />
          <ActionButton title="Edit / Reply" color="info" icon="mdi:pencil" onClick={() => handleOpen(params.row)} />
          <ActionButton title="Delete" color="error" icon="mdi:close" onClick={() => handleDelete(params.row.id)} />
        </Stack>
      ),
    },
  ];

  return (
    <Box sx={{ width: '100%' }}>
      <Paper elevation={0} sx={{ p: 2.5, mb: 3, borderRadius: 3, background: `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.08)} 0%, ${alpha(theme.palette.info.main, 0.04)} 100%)`, border: `1px solid ${alpha(theme.palette.primary.main, 0.12)}` }}>
        <Stack direction="row" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={2}>
          <Box>
            <Typography variant="h5" fontWeight={700} gutterBottom>Contact Management</Typography>
            <Stack direction="row" spacing={1.5}>
              <Chip label={`${contacts.filter(c => !c.isResolved).length} pending`} color="warning" size="small" variant="outlined" />
              <Chip label={`${contacts.filter(c => c.isResolved).length} resolved`} color="success" size="small" variant="outlined" />
            </Stack>
          </Box>
          <Button variant="outlined" startIcon={<IconifyIcon icon="mdi:refresh" />} onClick={fetchContacts}
            sx={{ borderRadius: 2, textTransform: 'none' }}>
            Refresh
          </Button>
        </Stack>
      </Paper>

      <Paper elevation={0} sx={{ borderRadius: 3, overflow: 'hidden', border: `1px solid ${alpha(theme.palette.divider, 0.6)}` }}>
        <DataGrid rows={contacts || []} columns={columns} loading={loading} pageSizeOptions={[10, 25, 50]}
          initialState={{ pagination: { paginationModel: { pageSize: 10 } } }} checkboxSelection
          onRowSelectionModelChange={(newRowSelectionModel) => {
            setSelectedRowIds(newRowSelectionModel);
          }}
          disableRowSelectionOnClick
          sx={{ border: 'none', '& .MuiDataGrid-columnHeader': { bgcolor: alpha(theme.palette.primary.main, 0.06), fontWeight: 700, fontSize: 13 }, '& .MuiDataGrid-row:hover': { bgcolor: alpha(theme.palette.primary.main, 0.04) }, '& .MuiDataGrid-cell': { borderColor: alpha(theme.palette.divider, 0.4) } }}
          autoHeight />
      </Paper>

      {/* Edit / Reply Dialog */}
      <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: 3 } }}>
        <DialogTitle sx={{ fontWeight: 700, fontSize: '1.1rem' }}>{currentContact?.id ? 'Edit / Reply to Contact' : 'Create New Contact'}</DialogTitle>
        <Divider />
        <DialogContent sx={{ pt: 2.5 }}>
          <Stack spacing={2.5}>
            <Stack direction="row" spacing={2}>
              <TextField label="Full Name" fullWidth size="small" value={currentContact?.fullName || ''} onChange={(e) => setCurrentContact({ ...currentContact, fullName: e.target.value })} />
              <TextField label="Phone" fullWidth size="small" value={currentContact?.phone || ''} onChange={(e) => setCurrentContact({ ...currentContact, phone: e.target.value })} />
            </Stack>
            <TextField label="Email" fullWidth size="small" value={currentContact?.email || ''} onChange={(e) => setCurrentContact({ ...currentContact, email: e.target.value })} />
            <TextField label="Message" fullWidth size="small" multiline rows={3} value={currentContact?.message || ''} onChange={(e) => setCurrentContact({ ...currentContact, message: e.target.value })} />
            {currentContact?.id && (
              <TextField label="Reply Message" fullWidth size="small" multiline rows={3} value={currentContact?.replyMessage || ''} onChange={(e) => setCurrentContact({ ...currentContact, replyMessage: e.target.value })} />
            )}
            <FormControlLabel
              control={<Switch checked={currentContact?.isResolved || false} onChange={(e) => setCurrentContact({ ...currentContact, isResolved: e.target.checked })} color="success" />}
              label={<Typography variant="body2" fontWeight={500}>Mark as Resolved</Typography>}
            />
          </Stack>
        </DialogContent>
        <Divider />
        <DialogActions sx={{ p: 2, gap: 1 }}>
          <Button onClick={handleClose} variant="outlined" sx={{ borderRadius: 2, textTransform: 'none' }}>Cancel</Button>
          <Button onClick={handleSave} variant="contained" sx={{ borderRadius: 2, textTransform: 'none', px: 3 }}>{currentContact?.id ? 'Update' : 'Add New'}</Button>
        </DialogActions>
      </Dialog>

      {/* View Details Dialog */}
      <Dialog open={detailsOpen} onClose={() => setDetailsOpen(false)} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: 3 } }}>
        <DialogTitle sx={{ pb: 1 }}>
          <Stack direction="row" justifyContent="space-between" alignItems="center">
            <Typography variant="h6" fontWeight={700}>📋 Contact Details</Typography>
            <Chip label={viewItem?.isResolved ? 'Resolved' : 'Pending'} color={viewItem?.isResolved ? 'success' : 'warning'} size="small" />
          </Stack>
        </DialogTitle>
        <Divider />
        <DialogContent sx={{ pt: 2.5 }}>
          {viewItem && (
            <Stack spacing={2}>
              {[
                { label: 'Full Name', value: viewItem.fullName },
                { label: 'Email', value: viewItem.email },
                { label: 'Phone', value: viewItem.phone },
                { label: 'Message', value: viewItem.message },
                { label: 'Reply', value: viewItem.replyMessage || '(No reply yet)' },
                { label: 'Date Sent', value: viewItem.createdAt ? new Date(viewItem.createdAt).toLocaleString() : '-' },
              ].map(({ label, value }) => (
                <Box key={label} sx={{ p: 1.5, bgcolor: alpha(theme.palette.divider, 0.06), borderRadius: 2 }}>
                  <Typography variant="caption" color="text.secondary" fontWeight={600}>{label}</Typography>
                  <Typography variant="body2" sx={{ mt: 0.5, wordBreak: 'break-word' }}>{value}</Typography>
                </Box>
              ))}
            </Stack>
          )}
        </DialogContent>
        <Divider />
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setDetailsOpen(false)} variant="contained" sx={{ borderRadius: 2, textTransform: 'none' }}>Close</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Contacts;
