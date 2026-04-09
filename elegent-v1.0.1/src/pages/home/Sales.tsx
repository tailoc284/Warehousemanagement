import Grid from '@mui/material/Unstable_Grid2';
import { Stack, Typography, Box, Button, TextField } from '@mui/material';
import IconifyIcon from 'components/base/IconifyIcon';
import { ReactElement, useState } from 'react';
import LiveClock from 'components/sections/dashboard/Home/Sales/LiveClock';
import TopSellingProduct from 'components/sections/dashboard/Home/Sales/TopSellingProduct/TopSellingProduct';
import WebsiteVisitors from 'components/sections/dashboard/Home/Sales/WebsiteVisitors/WebsiteVisitors';
import SaleInfoCards from 'components/sections/dashboard/Home/Sales/SaleInfoSection/SaleInfoCards';
import BuyersProfile from 'components/sections/dashboard/Home/Sales/BuyersProfile/BuyersProfile';
import NewCustomers from 'components/sections/dashboard/Home/Sales/NewCustomers/NewCustomers';
import Revenue from 'components/sections/dashboard/Home/Sales/Revenue/Revenue';

const Sales = (): ReactElement => {
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const handleExport = () => {
    let url = 'http://localhost:5175/api/Dashboard/export';
    const params = new URLSearchParams();
    if (startDate) params.append('startDate', startDate);
    if (endDate) params.append('endDate', endDate);
    if (params.toString()) url += `?${params.toString()}`;
    window.open(url, '_blank');
  };

  return (
    <Stack spacing={3.75} sx={{ width: '100%' }}>
      <Stack direction="row" justifyContent="space-between" alignItems="center">
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 800, color: 'primary.main' }}>
            Analytics Dashboard
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Welcome back! Here's what's happening with your store today.
          </Typography>
        </Box>
        <Stack direction="row" spacing={2} alignItems="center">
          <TextField
            type="date"
            label="From"
            InputLabelProps={{ shrink: true }}
            size="small"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
          />
          <TextField
            type="date"
            label="To"
            InputLabelProps={{ shrink: true }}
            size="small"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
          />
          <Button
            variant="outlined"
            color="success"
            startIcon={<IconifyIcon icon="mdi:microsoft-excel" />}
            onClick={handleExport}
            sx={{ borderRadius: 2, textTransform: 'none', fontWeight: 600 }}
          >
            Export Report
          </Button>
          <LiveClock />
        </Stack>
      </Stack>

      <Grid
        container
        columns={12}
        spacing={3.75}
        sx={{ width: '100%', m: 0 }}
      >
      <Grid xs={12}>
        <SaleInfoCards startDate={startDate} endDate={endDate} />
      </Grid>
      <Grid xs={12} md={8}>
        <Revenue startDate={startDate} endDate={endDate} />
      </Grid>
      <Grid xs={12} md={4}>
        <WebsiteVisitors />
      </Grid>
      <Grid xs={12} lg={8}>
        <TopSellingProduct />
      </Grid>
      <Grid xs={12} lg={4}>
        <Stack
          direction={{ xs: 'column', sm: 'row', lg: 'column' }}
          gap={3.75}
          height={1}
          width={1}
        >
          <NewCustomers />
          <BuyersProfile />
        </Stack>
      </Grid>
      </Grid>
    </Stack>
  );
};

export default Sales;
