import { createTheme } from '@mui/material/styles';

// Design tokens — a "control room" palette: deep navy rather than pure
// black, a teal/amber duo instead of a single neon accent, and a mono
// face used deliberately for data/labels/nav (this app is built by
// someone who spends their day in SIEM dashboards and terminals).
export const colors = {
  bg: '#0A0F1C',
  surface: '#121A2C',
  surfaceAlt: '#182238',
  border: '#232E47',
  accent: '#4FD8C4',
  accentDim: '#2E9C8C',
  amber: '#F5A623',
  danger: '#F16565',
  textPrimary: '#E7ECF3',
  textMuted: '#8993A8',
};

const theme = createTheme({
  palette: {
    mode: 'dark',
    background: {
      default: colors.bg,
      paper: colors.surface,
    },
    primary: { main: colors.accent, contrastText: '#04140F' },
    secondary: { main: colors.amber, contrastText: '#1A1200' },
    error: { main: colors.danger },
    text: { primary: colors.textPrimary, secondary: colors.textMuted },
    divider: colors.border,
  },
  typography: {
    fontFamily: '"Inter", system-ui, sans-serif',
    h4: { fontFamily: '"Space Grotesk", sans-serif', fontWeight: 700, letterSpacing: '-0.01em' },
    h5: { fontFamily: '"Space Grotesk", sans-serif', fontWeight: 700, letterSpacing: '-0.01em' },
    h6: { fontFamily: '"Space Grotesk", sans-serif', fontWeight: 600 },
    button: { fontFamily: '"IBM Plex Mono", monospace', fontWeight: 600, textTransform: 'none', letterSpacing: 0 },
    overline: { fontFamily: '"IBM Plex Mono", monospace', letterSpacing: '0.08em' },
    caption: { fontFamily: '"IBM Plex Mono", monospace' },
  },
  shape: { borderRadius: 10 },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          backgroundImage:
            'radial-gradient(circle at 15% 0%, rgba(79,216,196,0.06), transparent 40%), radial-gradient(circle at 85% 20%, rgba(245,166,35,0.05), transparent 35%)',
          backgroundAttachment: 'fixed',
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
          border: `1px solid ${colors.border}`,
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          backgroundColor: colors.surface,
          border: `1px solid ${colors.border}`,
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          transition: 'transform 0.15s ease, box-shadow 0.15s ease',
          '&:hover': { transform: 'translateY(-1px)' },
        },
        contained: {
          boxShadow: 'none',
          '&:hover': { boxShadow: '0 6px 18px rgba(79,216,196,0.25)' },
        },
      },
    },
    MuiTextField: {
      defaultProps: { variant: 'outlined' },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          transition: 'box-shadow 0.15s ease',
          '&.Mui-focused': {
            boxShadow: '0 0 0 3px rgba(79,216,196,0.15)',
          },
        },
      },
    },
    MuiCardActionArea: {
      styleOverrides: {
        root: {
          transition: 'transform 0.15s ease',
          '&:hover': { transform: 'translateY(-2px)' },
        },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          backgroundColor: 'rgba(10,15,28,0.85)',
          backdropFilter: 'blur(10px)',
          borderBottom: `1px solid ${colors.border}`,
        },
      },
    },
  },
});

export default theme;
