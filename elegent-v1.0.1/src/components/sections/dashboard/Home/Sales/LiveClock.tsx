import { useState, useEffect } from 'react';
import { Typography, Stack } from '@mui/material';
import IconifyIcon from 'components/base/IconifyIcon';

const LiveClock = () => {
    const [time, setTime] = useState(new Date());

    useEffect(() => {
        const timer = setInterval(() => setTime(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);

    const formatDate = (date: Date) => {
        return date.toLocaleDateString('vi-VN', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    };

    const formatTime = (date: Date) => {
        return date.toLocaleTimeString('vi-VN', {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
        });
    };

    return (
        <Stack direction="row" spacing={2} alignItems="center">
            <Stack alignItems="flex-end">
                <Typography variant="h6" sx={{ fontWeight: 700, color: 'primary.main', lineHeight: 1 }}>
                    {formatTime(time)}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                    {formatDate(time)}
                </Typography>
            </Stack>
            <IconifyIcon icon="ph:clock-bold" width={32} height={32} color="primary.main" />
        </Stack>
    );
};

export default LiveClock;
