import { Theme } from '@mui/material';
import { Components } from '@mui/material/styles/components';

const Avatar: Components<Omit<Theme, 'components'>>['MuiAvatar'] = {
  defaultProps: {},
  styleOverrides: {
    root: () => ({
      borderRadius: '12px',
    }),
    img: () => ({
      objectFit: 'cover',
      overflow: 'auto',
    }),
  },
};

export default Avatar;
