import { useState, useEffect, ReactElement } from 'react';
import {
  Stack, Typography, Button, TextField, Dialog, DialogTitle, DialogContent, DialogActions,
  IconButton, Tooltip, Box, Paper, Chip, Divider, Switch, FormControlLabel, alpha, useTheme,
} from '@mui/material';
import { DataGrid, GridColDef } from '@mui/x-data-grid';
import IconifyIcon from 'components/base/IconifyIcon';
import { bannerApi } from 'services/api';

const Banners = (): ReactElement => {
  const theme = useTheme();
  const [banners, setBanners] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedRowIds, setSelectedRowIds] = useState<any[]>([]);
  const [open, setOpen] = useState(false);
  const [currentBanner, setCurrentBanner] = useState<any>(null);

  const fetchBanners = async () => {
    setLoading(true);
    try { const response = await bannerApi.getAll(); setBanners(response.data); }
    catch (error) { console.error('Error fetching banners:', error); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchBanners(); }, []);
  const handleOpen = (banner: any = null) => { setCurrentBanner(banner || { title: '', imageUrl: '', link: '', isActive: true }); setOpen(true); };
  const handleClose = () => { setOpen(false); setCurrentBanner(null); };
  const handleSave = async () => {
    try {
      if (currentBanner.id) { await bannerApi.update(currentBanner.id, currentBanner); }
      else { await bannerApi.create(currentBanner); }
      fetchBanners(); handleClose();
    } catch (error) { console.error('Error saving banner:', error); }
  };
  const handleDelete = async (id: number) => {
    try {
      await bannerApi.delete(id);
      fetchBanners();
    } catch (error) {
      console.error('Error deleting:', error);
    }
  };

  const handleDeleteSelected = async () => {
    try {
      for (const id of selectedRowIds) {
        await bannerApi.delete(id);
      }
      setSelectedRowIds([]);
      fetchBanners();
    } catch (error) {
      console.error('Error deleting selected items:', error);
    }
  };

  const handleImageUpload = (e: any) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setCurrentBanner({ ...currentBanner, imageUrl: reader.result as string });
      reader.readAsDataURL(file);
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
      field: 'imageUrl', headerName: 'Preview', width: 180,
      renderCell: (p) => (
        <Box sx={{ display: 'flex', alignItems: 'center', height: '100%' }}>
          <Box component="img" src={p.value} alt="banner"
            sx={{ height: 40, maxWidth: 150, objectFit: 'cover', borderRadius: '50%', border: `1px solid ${alpha(theme.palette.divider, 0.5)}` }} />
        </Box>
      ),
    },
    { field: 'title', headerName: 'Title', flex: 1, renderCell: (p) => <Typography variant="body2" fontWeight={500}>{p.value}</Typography> },
    {
      field: 'isActive', headerName: 'Status', width: 120,
      renderCell: (p) => <Chip label={p.value ? 'Active' : 'Hidden'} color={p.value ? 'success' : 'default'} size="small" variant={p.value ? 'filled' : 'outlined'} sx={{ fontWeight: 600 }} />,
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
          <ActionButton title="View Details" color="success" icon="mdi:eye" onClick={() => console.log('View details')} />
          <ActionButton title="Edit" color="info" icon="mdi:pencil" onClick={() => handleOpen(params.row)} />
          <ActionButton title="Delete" color="error" icon="mdi:close" onClick={() => handleDelete(params.row.id)} />
        </Stack>
      ),
    },
  ];

  return (
    <Box sx={{ width: '100%' }}>
      <Paper elevation={0} sx={{ p: 2.5, mb: 3, borderRadius: 3, background: `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.08)} 0%, ${alpha(theme.palette.warning.main, 0.04)} 100%)`, border: `1px solid ${alpha(theme.palette.primary.main, 0.12)}` }}>
        <Stack direction="row" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={2}>
          <Box>
            <Typography variant="h5" fontWeight={700} gutterBottom>Banner Management</Typography>
            <Typography variant="body2" color="text.secondary">
              <strong>{banners.filter(b => b.isActive).length}</strong> active · <strong>{banners.length}</strong> total
            </Typography>
          </Box>
          <Button variant="contained" startIcon={<IconifyIcon icon="mdi:plus" />} onClick={() => handleOpen()}
            sx={{ borderRadius: 2, px: 2.5, fontWeight: 600, textTransform: 'none' }}>
            Add New
          </Button>
        </Stack>
      </Paper>

      <Paper elevation={0} sx={{ borderRadius: 3, overflow: 'hidden', border: `1px solid ${alpha(theme.palette.divider, 0.6)}` }}>
        <DataGrid rows={banners || []} columns={columns} loading={loading} pageSizeOptions={[10, 25, 50]}
          initialState={{ pagination: { paginationModel: { pageSize: 10 } } }} checkboxSelection
          onRowSelectionModelChange={(newRowSelectionModel) => {
            setSelectedRowIds(newRowSelectionModel);
          }}
          disableRowSelectionOnClick
          rowHeight={60}
          sx={{ border: 'none', '& .MuiDataGrid-columnHeader': { bgcolor: alpha(theme.palette.primary.main, 0.06), fontWeight: 700, fontSize: 13 }, '& .MuiDataGrid-row:hover': { bgcolor: alpha(theme.palette.primary.main, 0.04) }, '& .MuiDataGrid-cell': { borderColor: alpha(theme.palette.divider, 0.4) } }}
          autoHeight />
      </Paper>

      <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: 3 } }}>
        <DialogTitle sx={{ fontWeight: 700, fontSize: '1.1rem' }}>{currentBanner?.id ? 'Edit Banner' : 'Add New Banner'}</DialogTitle>
        <Divider />
        <DialogContent sx={{ pt: 2.5 }}>
          <Stack spacing={2.5}>
            <TextField label="Title" fullWidth size="small" value={currentBanner?.title || ''} onChange={(e) => setCurrentBanner({ ...currentBanner, title: e.target.value })} />
            <TextField label="Link URL" fullWidth size="small" value={currentBanner?.link || ''} onChange={(e) => setCurrentBanner({ ...currentBanner, link: e.target.value })} />
            <Box>
              <Typography variant="caption" color="text.secondary" gutterBottom>Banner Image</Typography>
              <Stack direction="row" spacing={2} alignItems="center" mt={0.5}>
                <Button variant="outlined" component="label" startIcon={<IconifyIcon icon="mdi:upload" />}
                  sx={{ borderRadius: 2, textTransform: 'none', flex: 1 }}>
                  Select Image
                  <input type="file" hidden accept="image/*" onChange={handleImageUpload} />
                </Button>
                {currentBanner?.imageUrl && (
                  <Box component="img" src={currentBanner.imageUrl} alt="preview"
                    sx={{ height: 48, maxWidth: 120, objectFit: 'cover', borderRadius: '50%', border: `1px solid ${alpha(theme.palette.divider, 0.5)}` }} />
                )}
              </Stack>
            </Box>
            <FormControlLabel
              control={<Switch checked={currentBanner?.isActive || false} onChange={(e) => setCurrentBanner({ ...currentBanner, isActive: e.target.checked })} color="success" />}
              label={<Typography variant="body2" fontWeight={500}>Display Banner</Typography>}
            />
          </Stack>
        </DialogContent>
        <Divider />
        <DialogActions sx={{ p: 2, gap: 1 }}>
          <Button onClick={handleClose} variant="outlined" sx={{ borderRadius: 2, textTransform: 'none' }}>Cancel</Button>
          <Button onClick={handleSave} variant="contained" sx={{ borderRadius: 2, textTransform: 'none', px: 3 }}>{currentBanner?.id ? 'Update' : 'Add New'}</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Banners;
