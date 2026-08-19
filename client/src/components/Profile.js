import React, { useEffect, useState } from 'react';
import { Typography, Button, Box, Paper, Avatar, Stack, CircularProgress, Chip } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import api from '../api';

function Profile({ onLogout }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    api
      .get('/profile')
      .then((res) => {
        if (res.data.success) {
          setUser(res.data.user);
        } else {
          toast.error(res.data.message || 'Could not load profile');
        }
      })
      .catch(() => toast.error('Error connecting to server'))
      .finally(() => setLoading(false));
  }, []);

  const handleLogout = () => {
    if (onLogout) onLogout();
    navigate('/login');
  };

  const initial = user?.displayName
    ? user.displayName[0].toUpperCase()
    : user?.email
    ? user.email[0].toUpperCase()
    : '?';
  const quizCount = user?.quizResults?.length || 0;
  const noteCount = user?.notes?.length || 0;

  return (
    <Box sx={{ maxWidth: 420, mx: 'auto', mt: { xs: 4, sm: 8 }, px: 2 }}>
      <Paper sx={{ p: 4 }}>
        <Typography variant="overline" sx={{ color: 'primary.main' }}>
          account
        </Typography>
        <Typography variant="h5" sx={{ mb: 3 }}>
          Profile
        </Typography>

        {loading && (
          <Stack alignItems="center" sx={{ py: 3 }}>
            <CircularProgress size={28} />
          </Stack>
        )}

        {!loading && user && (
          <>
            <Stack direction="row" spacing={2} alignItems="center" sx={{ mb: 3 }}>
              <Avatar sx={{ bgcolor: 'primary.main', color: '#04140F', fontWeight: 700 }}>
                {initial}
              </Avatar>
              <Box>
                <Stack direction="row" spacing={1} alignItems="center">
                  <Typography sx={{ fontWeight: 600 }}>{user.displayName || user.email}</Typography>
                  {user.isAdmin && <Chip size="small" label="Admin" color="secondary" />}
                </Stack>
                <Typography sx={{ color: 'text.secondary', fontSize: '0.85rem' }}>{user.email}</Typography>
                <Typography sx={{ color: 'text.secondary', fontSize: '0.85rem' }}>
                  {quizCount} quiz{quizCount === 1 ? '' : 'zes'} taken · {noteCount} note
                  {noteCount === 1 ? '' : 's'} saved
                </Typography>
              </Box>
            </Stack>
            <Button variant="outlined" color="secondary" fullWidth onClick={handleLogout}>
              Logout
            </Button>
          </>
        )}

        {!loading && !user && (
          <Typography sx={{ color: 'text.secondary' }}>
            Please log in to view your profile.
          </Typography>
        )}
      </Paper>
    </Box>
  );
}

export default Profile;
