import { Box, BoxProps } from '@mui/material';
import { Icon, IconProps } from '@iconify/react';

interface IconifyProps extends BoxProps {
  icon: IconProps['icon'];
}

const IconifyIcon = ({ icon, width, height, ...rest }: IconifyProps) => {
  return (
    <Box
      {...rest}
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        ...rest.sx,
      }}
    >
      <Icon icon={icon} width={(width as any) || '1em'} height={(height as any) || '1em'} />
    </Box>
  );
};

export default IconifyIcon;
