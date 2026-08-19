import React, { useEffect, useMemo, useState } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  TableContainer,
  Chip,
  Stack,
  CircularProgress,
  TableSortLabel,
} from '@mui/material';
import { toast } from 'react-toastify';
import api from '../api';

// Professional scores overview — deliberately no quiz-by-quiz detail,
// notes content, or account-modification actions. Purely read-only.
const COLUMNS = [
  { key: 'displayName', label: 'Name' },
  { key: 'email', label: 'Email' },
  { key: 'avgScore', label: 'Avg %' },
  { key: 'bestScore', label: 'Best %' },
  { key: 'flaggedAttempts', label: 'Flagged' },
];

function AdminPanel() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sortKey, setSortKey] = useState('bestScore');
  const [sortDir, setSortDir] = useState('desc');

  useEffect(() => {
    api
      .get('/admin/users')
      .then((res) => {
        if (res.data.success) setUsers(res.data.users);
        else toast.error(res.data.message || 'Could not load admin data');
      })
      .catch(() => toast.error('Error connecting to server (or you may not have admin access)'))
      .finally(() => setLoading(false));
  }, []);

  const handleSort = (key) => {
    if (sortKey === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir('desc');
    }
  };

  const sortedUsers = useMemo(() => {
    const copy = [...users];
    copy.sort((a, b) => {
      const av = a[sortKey];
      const bv = b[sortKey];
      if (typeof av === 'string') {
        return sortDir === 'asc' ? av.localeCompare(bv) : bv.localeCompare(av);
      }
      return sortDir === 'asc' ? av - bv : bv - av;
    });
    return copy;
  }, [users, sortKey, sortDir]);

  const totals = useMemo(() => {
    const avgOfAvgs = users.length
      ? Math.round(users.reduce((sum, u) => sum + u.avgScore, 0) / users.length)
      : 0;
    const flaggedTotal = users.reduce((sum, u) => sum + u.flaggedAttempts, 0);
    return { userCount: users.length, avgOfAvgs, flaggedTotal };
  }, [users]);

  if (loading) {
    return (
      <Stack alignItems="center" sx={{ mt: 10 }}>
        <CircularProgress />
      </Stack>
    );
  }

  return (
    <Box sx={{ maxWidth: 900, mx: 'auto', mt: { xs: 3, sm: 5 }, px: 2 }}>
      <Typography variant="overline" sx={{ color: 'secondary.main' }}>
        admin
      </Typography>
      <Typography variant="h4" gutterBottom>
        Score Overview
      </Typography>
      <Typography sx={{ color: 'text.secondary', mb: 3, fontSize: '0.85rem' }}>
        A read-only performance summary across all users. Flagged attempts (tab-switch violations) are excluded from averages and best scores. Users manage their own passwords via login/registration.
      </Typography>

      <Stack direction="row" spacing={2} sx={{ mb: 3, flexWrap: 'wrap', rowGap: 2 }}>
        <Card sx={{ flex: 1, minWidth: 140 }}>
          <CardContent>
            <Typography variant="overline" sx={{ color: 'text.secondary' }}>Total users</Typography>
            <Typography variant="h4">{totals.userCount}</Typography>
          </CardContent>
        </Card>
        <Card sx={{ flex: 1, minWidth: 140 }}>
          <CardContent>
            <Typography variant="overline" sx={{ color: 'text.secondary' }}>Average score</Typography>
            <Typography variant="h4" sx={{ color: 'primary.main' }}>{totals.avgOfAvgs}%</Typography>
          </CardContent>
        </Card>
        <Card sx={{ flex: 1, minWidth: 140 }}>
          <CardContent>
            <Typography variant="overline" sx={{ color: 'text.secondary' }}>Flagged attempts</Typography>
            <Typography variant="h4" sx={{ color: totals.flaggedTotal > 0 ? 'error.main' : 'text.primary' }}>
              {totals.flaggedTotal}
            </Typography>
          </CardContent>
        </Card>
      </Stack>

      <Card>
        <CardContent>
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  {COLUMNS.map((col) => (
                    <TableCell key={col.key}>
                      <TableSortLabel
                        active={sortKey === col.key}
                        direction={sortKey === col.key ? sortDir : 'asc'}
                        onClick={() => handleSort(col.key)}
                        sx={{ fontFamily: '"IBM Plex Mono", monospace', fontSize: '0.8rem' }}
                      >
                        {col.label}
                      </TableSortLabel>
                    </TableCell>
                  ))}
                  <TableCell sx={{ fontFamily: '"IBM Plex Mono", monospace', fontSize: '0.8rem' }}>Role</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {sortedUsers.map((u) => (
                  <TableRow key={u.id} hover>
                    <TableCell>{u.displayName || '—'}</TableCell>
                    <TableCell sx={{ color: 'text.secondary' }}>{u.email}</TableCell>
                    <TableCell>{u.avgScore}%</TableCell>
                    <TableCell sx={{ color: u.bestScore === 100 ? 'primary.main' : 'text.primary' }}>
                      {u.bestScore}%
                    </TableCell>
                    <TableCell>
                      {u.flaggedAttempts > 0 ? (
                        <Chip size="small" label={u.flaggedAttempts} color="error" variant="outlined" />
                      ) : (
                        <Typography sx={{ color: 'text.secondary', fontSize: '0.85rem' }}>0</Typography>
                      )}
                    </TableCell>
                    <TableCell>
                      {u.isAdmin ? (
                        <Chip size="small" label="Admin" color="secondary" />
                      ) : (
                        <Chip size="small" label="User" variant="outlined" />
                      )}
                    </TableCell>
                  </TableRow>
                ))}
                {sortedUsers.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={6} sx={{ color: 'text.secondary', textAlign: 'center', py: 3 }}>
                      No users registered yet.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>
    </Box>
  );
}

export default AdminPanel;
