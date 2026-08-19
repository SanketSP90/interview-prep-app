import React from 'react';
import { Box, Typography, Stack } from '@mui/material';
import ShieldOutlinedIcon from '@mui/icons-material/ShieldOutlined';
import QueryStatsOutlinedIcon from '@mui/icons-material/QueryStatsOutlined';
import LanIcon from '@mui/icons-material/Lan';
import SupportAgentIcon from '@mui/icons-material/SupportAgent';

const FEATURES = [
  { icon: <ShieldOutlinedIcon fontSize="small" />, label: 'SOC / SIEM analyst practice' },
  { icon: <QueryStatsOutlinedIcon fontSize="small" />, label: 'Data analyst & language quizzes' },
  { icon: <LanIcon fontSize="small" />, label: 'Networking & database drills' },
  { icon: <SupportAgentIcon fontSize="small" />, label: 'IT support & management scenarios' },
];

function StatusDot() {
  return (
    <Box
      sx={{
        width: 8,
        height: 8,
        borderRadius: '50%',
        bgcolor: 'primary.main',
        animation: 'pulse 2s infinite',
        '@keyframes pulse': {
          '0%': { boxShadow: '0 0 0 0 rgba(79,216,196,0.55)' },
          '70%': { boxShadow: '0 0 0 8px rgba(79,216,196,0)' },
          '100%': { boxShadow: '0 0 0 0 rgba(79,216,196,0)' },
        },
      }}
    />
  );
}

// Shared split layout for Login / Register: a branded panel on the left
// (hidden on small screens) and the form on the right.
function AuthLayout({ children }) {
  return (
    <Box
      sx={{
        display: 'flex',
        minHeight: 'calc(100vh - 64px)',
        alignItems: 'stretch',
      }}
    >
      {/* Branding panel */}
      <Box
        sx={{
          flex: 1,
          display: { xs: 'none', md: 'flex' },
          flexDirection: 'column',
          justifyContent: 'center',
          px: 6,
          position: 'relative',
          overflow: 'hidden',
          borderRight: '1px solid',
          borderColor: 'divider',
          background:
            'radial-gradient(circle at 20% 20%, rgba(79,216,196,0.10), transparent 45%), radial-gradient(circle at 80% 70%, rgba(245,166,35,0.08), transparent 40%)',
        }}
      >
        <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 3 }}>
          <StatusDot />
          <Typography
            variant="overline"
            sx={{ color: 'primary.main', letterSpacing: '0.15em' }}
          >
            system online
          </Typography>
        </Stack>

        <Typography
          variant="h3"
          sx={{
            fontSize: { md: '2.1rem', lg: '2.5rem' },
            lineHeight: 1.15,
            mb: 2,
            animation: 'fadeSlideUp 0.6s ease both',
            '@keyframes fadeSlideUp': {
              from: { opacity: 0, transform: 'translateY(12px)' },
              to: { opacity: 1, transform: 'translateY(0)' },
            },
          }}
        >
          Practice like it's the real interview.
        </Typography>
        <Typography sx={{ color: 'text.secondary', mb: 4, maxWidth: 380 }}>
          130+ questions across roles, languages, and core knowledge — with a leaderboard
          to see how you stack up.
        </Typography>

        <Stack spacing={2}>
          {FEATURES.map((f, idx) => (
            <Stack
              key={f.label}
              direction="row"
              alignItems="center"
              spacing={1.5}
              sx={{
                color: 'text.secondary',
                animation: 'fadeSlideUp 0.6s ease both',
                animationDelay: `${120 + idx * 90}ms`,
              }}
            >
              <Box
                sx={{
                  width: 32,
                  height: 32,
                  borderRadius: '8px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'primary.main',
                  bgcolor: 'rgba(79,216,196,0.08)',
                  border: '1px solid',
                  borderColor: 'divider',
                }}
              >
                {f.icon}
              </Box>
              <Typography sx={{ fontSize: '0.92rem' }}>{f.label}</Typography>
            </Stack>
          ))}
        </Stack>
      </Box>

      {/* Form panel */}
      <Box
        sx={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          px: 2,
          py: 6,
        }}
      >
        <Box
          sx={{
            width: '100%',
            maxWidth: 420,
            animation: 'fadeSlideUp 0.5s ease both',
            '@keyframes fadeSlideUp': {
              from: { opacity: 0, transform: 'translateY(10px)' },
              to: { opacity: 1, transform: 'translateY(0)' },
            },
          }}
        >
          {children}
        </Box>
      </Box>
    </Box>
  );
}

export default AuthLayout;
