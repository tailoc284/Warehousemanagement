import { Theme } from '@mui/material';
import { Components } from '@mui/material/styles/components';
import pxToRem from 'theme/functions/px-to-rem';

const OutlinedInput: Components<Omit<Theme, 'components'>>['MuiOutlinedInput'] = {
  defaultProps: {
    autoComplete: 'off',
  },
  styleOverrides: {
    root: ({ theme }) => ({
      borderRadius: '12px',
      borderWidth: pxToRem(1),
      borderStyle: 'solid',
      borderColor: theme.palette.divider,
      backgroundColor: 'rgba(255, 255, 255, 0.02)',
      transition: 'all 0.2s ease-in-out',
      '&:hover': {
        backgroundColor: 'rgba(255, 255, 255, 0.04)',
        borderColor: 'rgba(255, 255, 255, 0.1)',
      },
      '&.Mui-focused': {
        backgroundColor: 'rgba(57, 255, 20, 0.02)',
        borderColor: theme.palette.primary.main,
        boxShadow: `0 0 10px ${theme.palette.primary.main}33`,
      },
      '& .MuiOutlinedInput-notchedOutline': {
        border: 'none',
      },
    }),
    input: ({ theme }) => ({
      paddingLeft: pxToRem(16),
      paddingTop: pxToRem(14),
      paddingBottom: pxToRem(14),
      fontSize: '0.9rem',
      color: theme.palette.text.primary,
      '&::placeholder': {
        opacity: 0.5,
        color: theme.palette.text.secondary,
      },
    }),
    notchedOutline: ({ theme }) => ({
      borderColor: theme.palette.divider,
      '&:hover': {
        borderColor: theme.palette.primary.main,
      },
    }),
    adornedEnd: ({ theme }) => ({
      color: 'inherit',
    }),
    inputAdornedEnd: ({ theme }) => ({
      color: 'inherit',
    }),
    adornedStart: ({ theme }) => ({
      color: 'inherit',
    }),
    inputAdornedStart: ({ theme }) => ({
      color: 'inherit',
    }),
  },
};

export default OutlinedInput;
