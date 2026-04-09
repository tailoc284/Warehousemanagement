import { useState, useEffect, ReactElement } from 'react';
import {
  Stack, Typography, Button, TextField, Dialog, DialogTitle, DialogContent, DialogActions,
  IconButton, Tooltip, Box, Paper, InputAdornment, Chip, Divider, alpha, useTheme,
} from '@mui/material';
import { DataGrid, GridColDef } from '@mui/x-data-grid';
import IconifyIcon from 'components/base/IconifyIcon';
import { attributeColorApi } from 'services/api';

const AttributeColors = (): ReactElement => {
  const theme = useTheme();
  const [colors, setColors] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedRowIds, setSelectedRowIds] = useState<any[]>([]);
  const [open, setOpen] = useState(false);
  const [currentColor, setCurrentColor] = useState<any>(null);
  const [searchText, setSearchText] = useState('');

  const fetchColors = async () => {
    setLoading(true);
    try {
      const response = await attributeColorApi.getAll();
      setColors(response.data);
    } catch (error) {
      console.error('Error fetching colors:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchColors();
  }, []);

  const handleOpen = (colorItem: any = null) => {
    setCurrentColor(colorItem || { name: '', hexCode: '#000000' });
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
    setCurrentColor(null);
  };

  const handleSave = async () => {
    try {
      const { productVariants, ...colorData } = currentColor;
      if (currentColor.id) {
        await attributeColorApi.update(currentColor.id, colorData);
      } else {
        await attributeColorApi.create(colorData);
      }
      fetchColors();
      handleClose();
    } catch (error) {
      console.error('Error saving color:', error);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await attributeColorApi.delete(id);
      fetchColors();
    } catch (error) {
      console.error('Error deleting:', error);
    }
  };

  const handleDeleteSelected = async () => {
    try {
      for (const id of selectedRowIds) {
        await attributeColorApi.delete(id);
      }
      setSelectedRowIds([]);
      fetchColors();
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

  const columns: GridColDef[] = [
    {
      field: 'id',
      headerName: 'ID',
      width: 70,
      renderCell: (params) => (
        <Chip label={params.value} size="small" variant="outlined" sx={{ fontWeight: 600, fontSize: 11 }} />
      ),
    },
    {
      field: 'name',
      headerName: 'Color Name',
      flex: 1,
      renderCell: (params) => (
        <Typography variant="body2" fontWeight={500}>
          {params.value}
        </Typography>
      ),
    },
    {
      field: 'hexCode',
      headerName: 'Hex Code',
      width: 180,
      renderCell: (params) => (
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
          <Box
            sx={{
              width: 20,
              height: 20,
              borderRadius: '50%',
              bgcolor: params.value,
              border: `1px solid ${theme.palette.divider}`,
              boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
            }}
          />
          <Typography variant="body2" fontFamily="monospace" fontWeight={600}>
            {params.value}
          </Typography>
        </Stack>
      ),
    },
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

  const filteredColors = colors.filter((c) =>
    c.name?.toLowerCase().includes(searchText.toLowerCase()) ||
    c.hexCode?.toLowerCase().includes(searchText.toLowerCase())
  );

  return (
    <Box sx={{ width: '100%' }}>
      {/* Header */}
      <Paper
        elevation={0}
        sx={{
          p: 2.5,
          mb: 3,
          borderRadius: 3,
          background: `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.08)} 0%, ${alpha(theme.palette.secondary.main, 0.04)} 100%)`,
          border: `1px solid ${alpha(theme.palette.primary.main, 0.12)}`,
        }}
      >
        <Stack direction="row" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={2}>
          <Box>
            <Typography variant="h5" fontWeight={700} gutterBottom>
              Color Management
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Total <strong>{colors.length}</strong> colors
            </Typography>
          </Box>
          <Stack direction="row" spacing={1.5} alignItems="center">
            <TextField
              size="small"
              placeholder="Search colors..."
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <IconifyIcon icon="mdi:magnify" fontSize={18} />
                  </InputAdornment>
                ),
              }}
              sx={{ width: 240 }}
            />
            <Button
              variant="contained"
              startIcon={<IconifyIcon icon="mdi:plus" />}
              onClick={() => handleOpen()}
              sx={{ borderRadius: 2, px: 2.5, fontWeight: 600, textTransform: 'none' }}
            >
              Add New
            </Button>
          </Stack>
        </Stack>
      </Paper>

      {/* Table */}
      <Paper elevation={0} sx={{ borderRadius: 3, overflow: 'hidden', border: `1px solid ${alpha(theme.palette.divider, 0.6)}` }}>
        <DataGrid
          rows={filteredColors}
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
            '& .MuiDataGrid-columnHeader': {
              bgcolor: alpha(theme.palette.primary.main, 0.06),
              fontWeight: 700,
              fontSize: 13,
            },
            '& .MuiDataGrid-row:hover': {
              bgcolor: alpha(theme.palette.primary.main, 0.04),
            },
            '& .MuiDataGrid-cell': {
              borderColor: alpha(theme.palette.divider, 0.4),
            },
          }}
          autoHeight
        />
      </Paper>

      {/* Dialog */}
      <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: 3 } }}>
        <DialogTitle sx={{ fontWeight: 700, fontSize: '1.1rem' }}>{currentColor?.id ? 'Edit Color' : 'Add New Color'}</DialogTitle>
        <Divider />
        <DialogContent sx={{ pt: 2.5 }}>
          <Stack spacing={2.5}>
            <TextField
              label="Color Name"
              fullWidth
              size="small"
              value={currentColor?.name || ''}
              onChange={(e) => setCurrentColor({ ...currentColor, name: e.target.value })}
            />
            <Stack direction="row" spacing={2} alignItems="center">
              <TextField
                label="Hex Code"
                size="small"
                value={currentColor?.hexCode || ''}
                onChange={(e) => setCurrentColor({ ...currentColor, hexCode: e.target.value })}
                sx={{ flex: 1 }}
              />
              <input
                type="color"
                value={currentColor?.hexCode?.startsWith('#') && currentColor?.hexCode?.length === 7 ? currentColor.hexCode : '#000000'}
                onChange={(e) => setCurrentColor({ ...currentColor, hexCode: e.target.value })}
                style={{
                  width: 40,
                  height: 40,
                  border: `1px solid ${theme.palette.divider}`,
                  borderRadius: 4,
                  cursor: 'pointer',
                  padding: 0,
                  backgroundColor: 'transparent',
                }}
              />
            </Stack>
          </Stack>
        </DialogContent>
        <Divider />
        <DialogActions sx={{ p: 2, gap: 1 }}>
          <Button onClick={handleClose} variant="outlined" sx={{ borderRadius: 2, textTransform: 'none' }}>
            Cancel
          </Button>
          <Button onClick={handleSave} variant="contained" sx={{ borderRadius: 2, textTransform: 'none', px: 3 }}>
            {currentColor?.id ? 'Update' : 'Add New'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default AttributeColors;
