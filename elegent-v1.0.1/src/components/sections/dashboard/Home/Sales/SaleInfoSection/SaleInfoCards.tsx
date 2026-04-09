import { Stack, CircularProgress } from '@mui/material';
import { useState, useEffect } from 'react';
import { dashboardApi } from 'services/api';
import SaleInfo from './SaleInfo';

interface SaleInfoCardsProps {
  startDate?: string;
  endDate?: string;
}

const SaleInfoCards = ({ startDate, endDate }: SaleInfoCardsProps) => {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      setLoading(true);
      try {
        const response = await dashboardApi.getStats(startDate, endDate);
        setStats(response.data);
      } catch (error) {
        console.error('Error fetching dashboard stats:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, [startDate, endDate]);

  if (loading) return <Stack direction="row" justifyContent="center" sx={{ py: 4 }}><CircularProgress color="primary" /></Stack>;

  const cards = [
    { id: 1, title: 'Total Revenue', sales: stats?.totalRevenue || 0, increment: 12, image: 'ph:currency-dollar-bold' },
    { id: 2, title: 'Total Orders', sales: stats?.totalOrders || 0, increment: 5, image: 'ph:shopping-cart-bold' },
    { id: 3, title: 'Total Products', sales: stats?.totalProducts || 0, increment: 8, image: 'ph:package-bold' },
    { id: 4, title: 'Total Users', sales: stats?.totalUsers || 0, increment: 2, image: 'ph:users-four-bold' },
  ];

  return (
    <Stack direction={{ xs: 'column', md: 'row' }} justifyContent="space-between" gap={3.75}>
      {cards.map((card) => (
        <SaleInfo
          key={card.id}
          title={card.title}
          image={card.image}
          sales={card.sales}
          increment={card.increment}
        />
      ))}
    </Stack>
  );
};

export default SaleInfoCards;
