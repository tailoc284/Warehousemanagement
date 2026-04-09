import { Theme } from '@mui/material';
import { Components } from '@mui/material/styles/components';

const AppBar: Components<Omit<Theme, 'components'>>['MuiAppBar'] = {
  defaultProps: {},
  styleOverrides: {
    root: () => ({
      backgroundColor: 'rgba(8, 8, 8, 0.6)',
      backdropFilter: 'blur(20px)',
      boxShadow: 'none',
      borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
      backgroundImage: 'none',
    }),
  },
};

export default AppBar;
