import { ReactElement, useRef, useState, useEffect } from 'react';
import { Box, Stack, Typography, useTheme, CircularProgress, Dialog, IconButton, AppBar, Toolbar } from '@mui/material';
import IconifyIcon from 'components/base/IconifyIcon';
import EChartsReactCore from 'echarts-for-react/lib/core';
import RevenueChart from './RevenueChart';
import { LineSeriesOption } from 'echarts';
import { dashboardApi } from 'services/api';

interface RevenueProps {
  startDate?: string;
  endDate?: string;
}

const Revenue = ({ startDate, endDate }: RevenueProps): ReactElement => {
  const theme = useTheme();
  const chartRef = useRef<EChartsReactCore | null>(null);
  const [chartData, setChartData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [openFullScreen, setOpenFullScreen] = useState(false);

  const handleToggleFullScreen = () => {
    setOpenFullScreen(!openFullScreen);
  };

  useEffect(() => {
    const fetchChart = async () => {
      setLoading(true);
      try {
        const response = await dashboardApi.getStats(startDate, endDate);
        setChartData(response.data.revenueChart);
      } catch (error) {
        console.error('Error fetching chart data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchChart();
  }, [startDate, endDate]);

  const lineChartColors = [theme.palette.primary.main];

  const seriesData: LineSeriesOption[] = [
    {
      id: 1,
      data: chartData.map(d => d.revenue),
      type: 'line',
      smooth: true,
      color: lineChartColors[0],
      name: 'Revenue',
      areaStyle: {
        color: {
          type: 'linear',
          x: 0, y: 0, x2: 0, y2: 1,
          colorStops: [
            { offset: 0, color: 'rgba(57, 255, 20, 0.3)' },
            { offset: 1, color: 'rgba(57, 255, 20, 0)' }
          ]
        }
      },
      lineStyle: { width: 4 },
      showSymbol: true,
      symbolSize: 8,
    }
  ];

  if (loading) return <Stack alignItems="center" justifyContent="center" height={460}><CircularProgress /></Stack>;

  return (
    <>
      <Stack
        bgcolor="rgba(255, 255, 255, 0.03)"
        sx={{ backdropFilter: 'blur(10px)', border: '1px solid rgba(255, 255, 255, 0.05)' }}
        borderRadius={5}
        minHeight={460}
        height={1}
      >
        <Stack padding={3.75} direction="row" alignItems="center" justifyContent="space-between">
          <Box>
            <Typography variant="h5" color="text.primary" fontWeight={700}>
              Revenue Trend
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Last 7 days performance
            </Typography>
          </Box>
          <IconButton onClick={handleToggleFullScreen} color="inherit">
            <IconifyIcon icon="mdi:fullscreen" width={24} height={24} />
          </IconButton>
        </Stack>
        <Box flex={1}>
          <RevenueChart
            chartRef={chartRef}
            sx={{ minHeight: 1 }}
            seriesData={seriesData}
            legendData={[{ name: 'Revenue', icon: 'circle' }]}
            colors={lineChartColors}
            xAxisData={chartData.map(d => d.date)}
          />
        </Box>
      </Stack>

      <Dialog 
        fullScreen 
        open={openFullScreen} 
        onClose={handleToggleFullScreen}
        PaperProps={{
          sx: {
            bgcolor: 'background.default',
            backgroundImage: 'none',
          }
        }}
      >
        <Stack padding={3} direction="row" alignItems="center" justifyContent="space-between" borderBottom={1} borderColor="divider">
          <Box>
            <Typography variant="h4" color="text.primary" fontWeight={700}>
              Revenue Trend - Full Overview
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Detailed view of the last 7 days performance
            </Typography>
          </Box>
          <IconButton onClick={handleToggleFullScreen} color="inherit" size="large">
            <IconifyIcon icon="mdi:close" width={32} height={32} />
          </IconButton>
        </Stack>
        <Box flex={1} padding={4} minHeight={0}>
          <RevenueChart
            chartRef={chartRef}
            sx={{ minHeight: '100%', height: '100%' }}
            seriesData={seriesData}
            legendData={[{ name: 'Revenue', icon: 'circle' }]}
            colors={lineChartColors}
            xAxisData={chartData.map(d => d.date)}
          />
        </Box>
      </Dialog>
    </>
  );
};

export default Revenue;
