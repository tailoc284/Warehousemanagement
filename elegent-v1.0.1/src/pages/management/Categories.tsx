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
import { categoryApi } from 'services/api';

const Categories = (): ReactElement => {
  const theme = useTheme();
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [currentCategory, setCurrentCategory] = useState<any>(null);
  const [searchText, setSearchText] = useState('');
  const [selectedRowIds, setSelectedRowIds] = useState<any[]>([]);

  const fetchCategories = async () => {
    setLoading(true);
    try {
      const response = await categoryApi.getAll();
      setCategories(response.data);
    } catch (error) {
      console.error('Error fetching categories:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleOpen = (category: any = null) => {
    setCurrentCategory(category || { name: '' });
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
    setCurrentCategory(null);
  };

  const handleSave = async () => {
    try {
      const { parentCategory, products, ...categoryData } = currentCategory;
      if (currentCategory.id) {
        await categoryApi.update(currentCategory.id, categoryData);
      } else {
        await categoryApi.create(categoryData);
      }
      fetchCategories();
      handleClose();
    } catch (error) {
      console.error('Error saving category:', error);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await categoryApi.delete(id);
      fetchCategories();
    } catch (error) {
      console.error('Error deleting category:', error);
    }
  };

  const handleDeleteSelected = async () => {
    try {
      await Promise.all(selectedRowIds.map((id) => categoryApi.delete(id)));
      setSelectedRowIds([]);
      fetchCategories();
    } catch (error) {
      console.error('Error deleting categories:', error);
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
      field: 'id',
      headerName: 'ID',
      width: 70,
      renderCell: (params) => (
        <Chip label={params.value} size="small" variant="outlined" sx={{ fontWeight: 600, fontSize: 11 }} />
      ),
    },
    {
      field: 'name',
      headerName: 'Category Name',
      flex: 1,
      renderCell: (params) => (
        <Typography variant="body2" fontWeight={500}>
          {params.value}
        </Typography>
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
          <ActionButton title="View Details" color="success" icon="mdi:eye" onClick={() => console.log('View details:', params.row)} />
          <ActionButton title="Edit" color="info" icon="mdi:pencil" onClick={() => handleOpen(params.row)} />
          <ActionButton title="Delete" color="error" icon="mdi:close" onClick={() => handleDelete(params.row.id)} />
        </Stack>
      ),
    },
  ];

  const filteredCategories = categories.filter((c) =>
    c.name?.toLowerCase().includes(searchText.toLowerCase()) ||
    c.slug?.toLowerCase().includes(searchText.toLowerCase()),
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
          background: `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.08)} 0%, ${alpha(theme.palette.success.main, 0.04)} 100%)`,
          border: `1px solid ${alpha(theme.palette.primary.main, 0.12)}`,
        }}
      >
        <Stack direction="row" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={2}>
          <Box>
            <Typography variant="h5" fontWeight={700} gutterBottom>
              Category Management
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Total <strong>{categories.length}</strong> categories
            </Typography>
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
              placeholder="Search categories..."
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
          rows={filteredCategories}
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
        <DialogTitle sx={{ fontWeight: 700, fontSize: '1.1rem' }}>{currentCategory?.id ? 'Edit Category' : 'Add New Category'}</DialogTitle>
        <Divider />
        <DialogContent sx={{ pt: 2.5 }}>
          <Stack spacing={2.5}>
            <TextField
              label="Category Name"
              fullWidth
              size="small"
              value={currentCategory?.name || ''}
              onChange={(e) => setCurrentCategory({ ...currentCategory, name: e.target.value })}
            />
            <TextField
              label="Slug"
              fullWidth
              size="small"
              value={currentCategory?.slug || ''}
              onChange={(e) => setCurrentCategory({ ...currentCategory, slug: e.target.value })}
            />
            <TextField
              label="Image URL"
              fullWidth
              size="small"
              value={currentCategory?.imageUrl || ''}
              onChange={(e) => setCurrentCategory({ ...currentCategory, imageUrl: e.target.value })}
            />
            <TextField
              label="Parent Category ID"
              type="number"
              fullWidth
              size="small"
              value={currentCategory?.parentCategoryId || ''}
              onChange={(e) => setCurrentCategory({ ...currentCategory, parentCategoryId: parseInt(e.target.value) || null })}
            />
          </Stack>
        </DialogContent>
        <Divider />
        <DialogActions sx={{ p: 2, gap: 1 }}>
          <Button onClick={handleClose} variant="outlined" sx={{ borderRadius: 2, textTransform: 'none' }}>
            Cancel
          </Button>
          <Button onClick={handleSave} variant="contained" sx={{ borderRadius: 2, textTransform: 'none', px: 3 }}>
            {currentCategory?.id ? 'Update' : 'Add New'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Categories;
