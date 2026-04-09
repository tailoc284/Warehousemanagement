import { TypographyOptions } from '@mui/material/styles/createTypography';
import pxToRem from './functions/px-to-rem';

const typography: TypographyOptions = {
  fontFamily: ['Outfit', 'sans-serif'].join(','),
  h1: {
    fontSize: pxToRem(40),
    fontWeight: 800,
    fontFamily: 'Outfit',
    letterSpacing: '-0.02em',
  },
  h2: {
    fontSize: pxToRem(28),
    fontWeight: 700,
    fontFamily: 'Outfit',
    letterSpacing: '-0.01em',
  },
  h3: {
    fontSize: pxToRem(25),
    fontWeight: 700,
    fontFamily: 'Outfit',
  },
  h4: {
    fontSize: pxToRem(22),
    fontWeight: 700,
    fontFamily: 'Outfit',
  },
  h5: {
    fontSize: pxToRem(20),
    fontWeight: 600,
    fontFamily: 'Outfit',
  },
  h6: {
    fontSize: pxToRem(18),
    fontWeight: 600,
    fontFamily: 'Outfit',
  },
  subtitle1: {
    fontSize: pxToRem(16),
    fontWeight: 500,
    fontFamily: 'Outfit',
  },
  subtitle2: {
    fontSize: pxToRem(16),
    fontWeight: 400,
    fontFamily: 'Outfit',
  },
  body1: {
    fontSize: pxToRem(14),
    fontWeight: 400,
    fontFamily: 'Outfit',
  },
  body2: {
    fontSize: pxToRem(12),
    fontWeight: 400,
    fontFamily: 'Outfit',
  },
  caption: {
    fontFamily: 'Outfit',
  },
  button: {
    fontFamily: 'Outfit',
    fontWeight: 600,
    textTransform: 'none',
  },
};

export default typography;
