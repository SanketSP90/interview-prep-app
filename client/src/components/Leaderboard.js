import React, { useEffect, useState } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  Stack,
  Tabs,
  Tab,
  CircularProgress,
} from '@mui/material';
import { toast } from 'react-toastify';
import api from '../api';
import { groups, categories } from '../data/quizBank';

const MEDALS = ['🥇', '🥈', '🥉'];

function CategoryBoard({ category, entries }) {
  return (
    <Card
      sx={{
        height: '100%',
        transition: 'transform 0.2s ease, box-shadow 0.2s ease',
        '&:hover': { transform: 'translateY(-3px)', boxShadow: '0 8px 24px rgba(0,0,0,0.35)' },
      }}
    >
      <CardContent>
        <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 1.5 }}>
          <Typography sx={{ fontSize: '1.3rem' }}>{category.emoji}</Typography>
          <Typography sx={{ fontWeight: 600 }}>{category.name}</Typography>
        </Stack>

        {entries.length === 0 ? (
          <Typography sx={{ color: 'text.secondary', fontSize: '0.85rem' }}>
            No scores yet — be the first!
          </Typography>
        ) : (
          <Stack spacing={0.75}>
            {entries.map((e, idx) => (
              <Stack
                key={idx}
                direction="row"
                alignItems="center"
                justifyContent="space-between"
                sx={{
                  py: 0.6,
                  px: 1,
                  borderRadius: 1.5,
                  bgcolor: idx < 3 ? 'rgba(79,216,196,0.06)' : 'transparent',
                  animation: 'fadeSlideIn 0.4s ease both',
                  animationDelay: `${idx * 40}ms`,
                  '@keyframes fadeSlideIn': {
                    from: { opacity: 0, transform: 'translateX(-6px)' },
                    to: { opacity: 1, transform: 'translateX(0)' },
                  },
                }}
              >
                <Stack direction="row" alignItems="center" spacing={1}>
                  <Typography sx={{ width: 24, fontSize: idx < 3 ? '1.1rem' : '0.85rem', color: 'text.secondary' }}>
                    {MEDALS[idx] || `#${idx + 1}`}
                  </Typography>
                  <Typography sx={{ fontSize: '0.9rem' }}>{e.displayName}</Typography>
                </Stack>
                <Typography
                  sx={{
                    fontFamily: '"IBM Plex Mono", monospace',
                    fontWeight: 600,
                    color: e.best === 100 ? 'primary.main' : 'text.secondary',
                  }}
                >
                  {e.best}%
                </Typography>
              </Stack>
            ))}
          </Stack>
        )}
      </CardContent>
    </Card>
  );
}

function Leaderboard() {
  const [data, setData] = useState({});
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState(0);

  useEffect(() => {
    api
      .get('/leaderboard')
      .then((res) => {
        if (res.data.success) setData(res.data.leaderboard);
        else toast.error(res.data.message || 'Could not load leaderboard');
      })
      .catch(() => toast.error('Error connecting to server'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <Stack alignItems="center" sx={{ mt: 10 }}>
        <CircularProgress />
      </Stack>
    );
  }

  const activeGroup = groups[tab];
  const groupCategories = categories.filter((c) => c.group === activeGroup);

  return (
    <Box sx={{ maxWidth: 1100, mx: 'auto', mt: { xs: 3, sm: 5 }, px: 2 }}>
      <Typography variant="overline" sx={{ color: 'primary.main' }}>
        community
      </Typography>
      <Typography variant="h4" gutterBottom>
        🏆 Leaderboard
      </Typography>
      <Typography sx={{ color: 'text.secondary', mb: 3 }}>
        Top scores per category, across everyone practicing on this app.
      </Typography>

      <Tabs
        value={tab}
        onChange={(e, v) => setTab(v)}
        sx={{ mb: 3 }}
        textColor="primary"
        indicatorColor="primary"
      >
        {groups.map((g) => (
          <Tab key={g} label={g} sx={{ fontFamily: '"IBM Plex Mono", monospace' }} />
        ))}
      </Tabs>

      <Grid container spacing={2.5}>
        {groupCategories.map((c) => (
          <Grid item xs={12} sm={6} md={4} key={c.id}>
            <CategoryBoard category={c} entries={data[c.name] || []} />
          </Grid>
        ))}
      </Grid>
    </Box>
  );
}

export default Leaderboard;
