import React from 'react';
import { Box, Typography, Button } from '@mui/material';
import { Link } from 'react-router-dom';

function NotFound() {
  return (
    <Box sx={{ maxWidth: 480, mx: 'auto', mt: 10, textAlign: 'center', px: 2 }}>
      <Typography
        variant="overline"
        sx={{ color: 'primary.main', letterSpacing: '0.15em' }}
      >
        error 404
      </Typography>
      <Typography variant="h4" sx={{ mt: 1 }}>
        Route not found
      </Typography>
      <Typography sx={{ color: 'text.secondary', mt: 1.5 }}>
        That page doesn't exist. Head back to your dashboard to keep studying.
      </Typography>
      <Button component={Link} to="/dashboard" variant="contained" sx={{ mt: 3 }}>
        Back to dashboard
      </Button>
    </Box>
  );
}

export default NotFound;
