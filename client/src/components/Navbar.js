import React from 'react';
import { AppBar, Toolbar, Typography, Button, Box, Stack } from '@mui/material';
import { Link, useLocation } from 'react-router-dom';
import TerminalIcon from '@mui/icons-material/Terminal';
import SpaceDashboardOutlinedIcon from '@mui/icons-material/SpaceDashboardOutlined';
import QuizOutlinedIcon from '@mui/icons-material/QuizOutlined';
import EmojiEventsOutlinedIcon from '@mui/icons-material/EmojiEventsOutlined';
import PersonOutlineIcon from '@mui/icons-material/PersonOutline';
import AdminPanelSettingsOutlinedIcon from '@mui/icons-material/AdminPanelSettingsOutlined';
import LoginIcon from '@mui/icons-material/Login';
import HowToRegIcon from '@mui/icons-material/HowToReg';
import LogoutIcon from '@mui/icons-material/Logout';

const navLink = (label, to, icon) => ({ label, to, icon });

function StatusDot() {
  return (
    <Box
      sx={{
        width: 8,
        height: 8,
        borderRadius: '50%',
        bgcolor: 'primary.main',
        boxShadow: '0 0 0 0 rgba(79,216,196,0.6)',
        animation: 'pulse 2s infinite',
        '@keyframes pulse': {
          '0%': { boxShadow: '0 0 0 0 rgba(79,216,196,0.55)' },
          '70%': { boxShadow: '0 0 0 6px rgba(79,216,196,0)' },
          '100%': { boxShadow: '0 0 0 0 rgba(79,216,196,0)' },
        },
      }}
    />
  );
}

function BrandLogo({ homeTo }) {
  return (
    <Stack
      component={Link}
      to={homeTo}
      direction="row"
      alignItems="center"
      spacing={1.25}
      sx={{ textDecoration: 'none', flexGrow: 1 }}
    >
      <Box
        sx={{
          width: 36,
          height: 36,
          borderRadius: '10px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          bgcolor: 'rgba(79,216,196,0.10)',
          border: '1px solid',
          borderColor: 'primary.main',
          color: 'primary.main',
        }}
      >
        <TerminalIcon fontSize="small" />
      </Box>
      <Box>
        <Typography
          sx={{
            color: 'text.primary',
            fontFamily: '"Space Grotesk", sans-serif',
            fontWeight: 700,
            fontSize: '1.05rem',
            lineHeight: 1.1,
          }}
        >
          Interview<Box component="span" sx={{ color: 'primary.main' }}>Prep</Box>
        </Typography>
        <Stack direction="row" alignItems="center" spacing={0.6}>
          <StatusDot />
          <Typography
            variant="caption"
            sx={{ color: 'text.secondary', fontFamily: '"IBM Plex Mono", monospace', fontSize: '0.65rem' }}
          >
            system online
          </Typography>
        </Stack>
      </Box>
    </Stack>
  );
}

function Navbar({ isLoggedIn, onLogout, isAdmin }) {
  const location = useLocation();

  let links;
  if (!isLoggedIn) {
    links = [
      navLink('Login', '/login', <LoginIcon fontSize="small" />),
      navLink('Register', '/register', <HowToRegIcon fontSize="small" />),
    ];
  } else if (isAdmin) {
    // Admin accounts only ever see score-facing views — no quiz-taking UI.
    links = [
      navLink('Leaderboard', '/leaderboard', <EmojiEventsOutlinedIcon fontSize="small" />),
      navLink('Admin', '/admin', <AdminPanelSettingsOutlinedIcon fontSize="small" />),
    ];
  } else {
    links = [
      navLink('Dashboard', '/dashboard', <SpaceDashboardOutlinedIcon fontSize="small" />),
      navLink('Quiz', '/quiz', <QuizOutlinedIcon fontSize="small" />),
      navLink('Leaderboard', '/leaderboard', <EmojiEventsOutlinedIcon fontSize="small" />),
      navLink('Profile', '/profile', <PersonOutlineIcon fontSize="small" />),
    ];
  }

  const homeTo = !isLoggedIn ? '/login' : isAdmin ? '/admin' : '/dashboard';

  return (
    <AppBar position="static" elevation={0}>
      <Toolbar sx={{ gap: 2, flexWrap: 'wrap', py: 1 }}>
        <BrandLogo homeTo={homeTo} />

        <Stack direction="row" spacing={0.75} alignItems="center">
          {links.map((link) => {
            const active = location.pathname === link.to;
            const isAdminLink = link.to === '/admin';
            return (
              <Button
                key={link.to}
                component={Link}
                to={link.to}
                startIcon={link.icon}
                sx={{
                  fontFamily: '"IBM Plex Mono", monospace',
                  fontSize: '0.82rem',
                  px: 1.75,
                  py: 0.75,
                  borderRadius: '999px',
                  color: active ? (isAdminLink ? 'secondary.main' : 'primary.main') : 'text.secondary',
                  bgcolor: active
                    ? isAdminLink
                      ? 'rgba(245,166,35,0.10)'
                      : 'rgba(79,216,196,0.10)'
                    : 'transparent',
                  border: '1px solid',
                  borderColor: active ? (isAdminLink ? 'secondary.main' : 'primary.main') : 'transparent',
                  '&:hover': {
                    bgcolor: isAdminLink ? 'rgba(245,166,35,0.08)' : 'rgba(79,216,196,0.08)',
                  },
                }}
              >
                {link.label}
              </Button>
            );
          })}
          {isLoggedIn && (
            <Button
              onClick={onLogout}
              startIcon={<LogoutIcon fontSize="small" />}
              variant="outlined"
              color="secondary"
              size="small"
              sx={{
                ml: 0.5,
                fontFamily: '"IBM Plex Mono", monospace',
                fontSize: '0.8rem',
                borderRadius: '999px',
                px: 1.75,
              }}
            >
              Logout
            </Button>
          )}
        </Stack>
      </Toolbar>
    </AppBar>
  );
}

export default Navbar;
