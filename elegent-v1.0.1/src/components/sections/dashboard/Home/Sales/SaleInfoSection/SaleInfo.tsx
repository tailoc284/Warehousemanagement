import { ReactElement } from 'react';
import { Card, CardContent, CardMedia, Stack, Typography, Box } from '@mui/material';
import IconifyIcon from 'components/base/IconifyIcon';
import Image from 'components/base/Image';
import { currencyFormat } from 'helpers/format-functions';

type SaleInfoProps = {
  image?: string;
  title: string;
  sales: number;
  increment: number;
  date?: string;
};

const SaleInfo = ({ image, title, sales, increment, date }: SaleInfoProps): ReactElement => {
  return (
    <Card
      sx={{
        width: 1,
        borderRadius: '20px',
        backgroundColor: 'rgba(255, 255, 255, 0.03)',
        backdropFilter: 'blur(10px)',
        border: '1px solid rgba(255, 255, 255, 0.05)',
        position: 'relative',
        overflow: 'hidden',
        transition: 'transform 0.3s ease',
        '&:hover': {
          transform: 'translateY(-5px)',
          backgroundColor: 'rgba(255, 255, 255, 0.05)',
        },
      }}
    >
      <CardContent sx={{ p: 3, ':last-child': { pb: 3 } }}>
        <Stack direction="row" spacing={2} alignItems="center">
          <Box
            sx={{
              width: 50,
              height: 50,
              borderRadius: '12px',
              backgroundColor: 'rgba(57, 255, 20, 0.1)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'primary.main',
              boxShadow: '0 0 15px rgba(57, 255, 20, 0.2)',
            }}
          >
            <IconifyIcon icon={image || "ph:chart-line-up-bold"} width={28} height={28} />
          </Box>
          <Box sx={{ flexGrow: 1 }}>
            <Typography variant="body2" color="text.secondary" fontWeight={500}>
              {title}
            </Typography>
            <Typography variant="h4" sx={{ fontWeight: 700, mt: 0.5 }}>
              {title.toLowerCase().includes('revenue') ? currencyFormat(sales) : Number(sales).toLocaleString()}
            </Typography>
          </Box>
        </Stack>
        
        <Stack direction="row" spacing={1} alignItems="center" sx={{ mt: 2 }}>
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              px: 1,
              py: 0.5,
              borderRadius: '8px',
              backgroundColor: increment >= 0 ? 'rgba(57, 255, 20, 0.1)' : 'rgba(255, 49, 49, 0.1)',
              color: increment >= 0 ? 'primary.main' : 'error.main',
              fontSize: '0.75rem',
              fontWeight: 700,
            }}
          >
            <IconifyIcon 
              icon={increment >= 0 ? "ph:trend-up-bold" : "ph:trend-down-bold"} 
              width={14} 
              height={14} 
              style={{ marginRight: 4 }}
            />
            {Math.abs(increment)}%
          </Box>
          <Typography variant="caption" color="text.secondary">
            {date || 'vs last month'}
          </Typography>
        </Stack>
      </CardContent>
    </Card>
  );
};

export default SaleInfo;
