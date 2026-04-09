import { PaletteOptions } from '@mui/material';
import { neonGreen, dark, white, smoke } from './colors';

const palette: PaletteOptions = {
  mode: 'dark',
  primary: {
    main: '#39FF14', // Extreme Neon Green
    light: '#70FF5C',
    dark: '#00D400',
    contrastText: '#000000',
  },
  secondary: {
    main: '#A0A0A0',
    light: '#E0E0E0',
    dark: '#505050',
  },
  info: {
    main: '#00D1FF', // Cyan hack
  },
  error: {
    main: '#FF3131',
  },
  background: {
    default: '#080808', // Depth black
    paper: '#141414', // Surface gray
  },
  text: {
    primary: '#FFFFFF',
    secondary: '#B0B0B0',
    disabled: '#505050',
  },
  divider: 'rgba(255, 255, 255, 0.05)',
};

export default palette;
