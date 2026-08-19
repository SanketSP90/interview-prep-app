import React, { useEffect, useMemo, useState } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  TextField,
  Button,
  Stack,
  InputAdornment,
  CircularProgress,
  Chip,
  Tooltip,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import { Line, Radar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
  Title,
  Tooltip as ChartTooltip,
  Legend,
} from 'chart.js';
import { toast } from 'react-toastify';
import api from '../api';
import { colors } from '../theme';

ChartJS.register(
  CategoryScale,
  LinearScale,
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
  Title,
  ChartTooltip,
  Legend
);

const BADGES = [
  { id: 'first', label: 'First Steps', icon: '🚀', test: (s) => s.quizzes >= 1 },
  { id: 'perfect', label: 'Perfectionist', icon: '🎯', test: (s) => s.hasPerfect },
  { id: 'ten', label: 'Getting Serious', icon: '🔥', test: (s) => s.quizzes >= 10 },
  { id: 'rounded', label: 'Well Rounded', icon: '🧭', test: (s) => s.categoriesTried >= 5 },
  { id: 'notes', label: 'Note Taker', icon: '📝', test: (s) => s.notesCount >= 5 },
  { id: 'ace', label: 'High Achiever', icon: '⭐', test: (s) => s.avg >= 80 },
];

function ScoreGauge({ percent }) {
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (percent / 100) * circumference;
  return (
    <Box sx={{ position: 'relative', width: 130, height: 130, mx: 'auto' }}>
      <svg width="130" height="130" viewBox="0 0 130 130">
        <circle cx="65" cy="65" r={radius} fill="none" stroke={colors.border} strokeWidth="10" />
        <circle
          cx="65"
          cy="65"
          r={radius}
          fill="none"
          stroke={colors.accent}
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          transform="rotate(-90 65 65)"
          style={{ transition: 'stroke-dashoffset 0.8s ease' }}
        />
      </svg>
      <Box sx={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column' }}>
        <Typography variant="h4">{percent}%</Typography>
        <Typography variant="caption" sx={{ color: 'text.secondary' }}>avg score</Typography>
      </Box>
    </Box>
  );
}

function Dashboard() {
  const [quizResults, setQuizResults] = useState([]);
  const [notes, setNotes] = useState([]);
  const [displayName, setDisplayName] = useState('');
  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [search, setSearch] = useState('');
  const [editNoteId, setEditNoteId] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [editContent, setEditContent] = useState('');

  useEffect(() => {
    api
      .get('/profile')
      .then((res) => {
        if (res.data.success) {
          setQuizResults(res.data.user.quizResults || []);
          setNotes(res.data.user.notes || []);
          setDisplayName(res.data.user.displayName || '');
        } else {
          toast.error(res.data.message || 'Could not load dashboard');
        }
      })
      .catch(() => toast.error('Error connecting to server'))
      .finally(() => setLoading(false));
  }, []);

  const handleAddNote = async () => {
    if (!title.trim() || !content.trim()) {
      toast.error('Add a title and some content first');
      return;
    }
    try {
      const res = await api.post('/add-note', { title, content });
      if (res.data.success) {
        setNotes(res.data.notes);
        setTitle('');
        setContent('');
        toast.success('Note saved');
      }
    } catch (err) {
      toast.error('Error adding note');
    }
  };

  const handleDeleteNote = async (noteId) => {
    try {
      const res = await api.delete(`/delete-note/${noteId}`);
      if (res.data.success) {
        setNotes(res.data.notes);
        toast.info('Note deleted');
      }
    } catch (err) {
      toast.error('Error deleting note');
    }
  };

  const handleEditNote = async () => {
    try {
      const res = await api.put(`/edit-note/${editNoteId}`, {
        title: editTitle,
        content: editContent,
      });
      if (res.data.success) {
        setNotes(res.data.notes);
        setEditNoteId(null);
        setEditTitle('');
        setEditContent('');
        toast.success('Note updated');
      }
    } catch (err) {
      toast.error('Error editing note');
    }
  };

  const filteredNotes = useMemo(() => {
    if (!search.trim()) return notes;
    const q = search.toLowerCase();
    return notes.filter(
      (n) => n.title?.toLowerCase().includes(q) || n.content?.toLowerCase().includes(q)
    );
  }, [notes, search]);

  const validResults = useMemo(() => quizResults.filter((r) => !r.flagged), [quizResults]);

  const stats = useMemo(() => {
    const scores = validResults.map((r) => (r.total ? (r.score / r.total) * 100 : 0));
    const avg = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0;
    const best = scores.length ? Math.round(Math.max(...scores)) : 0;
    const hasPerfect = scores.some((s) => Math.round(s) === 100);
    const categoriesTried = new Set(validResults.map((r) => r.categoryName).filter(Boolean)).size;
    const flaggedCount = quizResults.filter((r) => r.flagged).length;
    return { quizzes: validResults.length, notesCount: notes.length, avg, best, hasPerfect, categoriesTried, flaggedCount };
  }, [validResults, quizResults, notes]);

  const categoryBreakdown = useMemo(() => {
    const byCategory = {};
    validResults.forEach((r) => {
      if (!r.categoryName || !r.total) return;
      const pct = Math.round((r.score / r.total) * 100);
      if (!byCategory[r.categoryName] || pct > byCategory[r.categoryName]) {
        byCategory[r.categoryName] = pct;
      }
    });
    return Object.entries(byCategory)
      .map(([name, best]) => ({ name, best }))
      .sort((a, b) => b.best - a.best);
  }, [validResults]);

  const radarData = {
    labels: categoryBreakdown.map((c) => c.name),
    datasets: [
      {
        label: 'Best score %',
        data: categoryBreakdown.map((c) => c.best),
        backgroundColor: 'rgba(79,216,196,0.2)',
        borderColor: colors.accent,
        pointBackgroundColor: colors.accent,
      },
    ],
  };

  const radarOptions = {
    responsive: true,
    scales: {
      r: {
        min: 0,
        max: 100,
        angleLines: { color: colors.border },
        grid: { color: colors.border },
        pointLabels: { color: colors.textMuted, font: { size: 11 } },
        ticks: { color: colors.textMuted, backdropColor: 'transparent', stepSize: 20 },
      },
    },
    plugins: { legend: { display: false } },
  };

  const chartData = {
    labels: validResults.map((r) => new Date(r.date).toLocaleDateString()),
    datasets: [
      {
        label: 'Quiz Score %',
        data: validResults.map((r) => (r.total ? Math.round((r.score / r.total) * 100) : 0)),
        borderColor: colors.accent,
        backgroundColor: 'rgba(79,216,196,0.15)',
        tension: 0.3,
        fill: true,
        pointBackgroundColor: colors.accent,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: { labels: { color: colors.textMuted } },
      title: { display: true, text: 'Quiz Score % Trends', color: colors.textPrimary },
    },
    scales: {
      x: { ticks: { color: colors.textMuted }, grid: { color: colors.border } },
      y: { min: 0, max: 100, ticks: { color: colors.textMuted }, grid: { color: colors.border } },
    },
  };

  if (loading) {
    return (
      <Stack alignItems="center" sx={{ mt: 10 }}>
        <CircularProgress />
      </Stack>
    );
  }

  return (
    <Box sx={{ flexGrow: 1, p: { xs: 2, sm: 3 } }}>
      <Typography variant="overline" sx={{ color: 'primary.main' }}>
        overview
      </Typography>
      <Typography variant="h4" gutterBottom>
        {displayName ? `Welcome back, ${displayName}` : 'Dashboard'}
      </Typography>

      <Grid container spacing={3}>
        {/* Score gauge + stat cards */}
        <Grid item xs={12} md={4}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <ScoreGauge percent={stats.avg} />
              <Stack direction="row" justifyContent="space-around" sx={{ mt: 2 }}>
                <Box sx={{ textAlign: 'center' }}>
                  <Typography variant="h6">{stats.quizzes}</Typography>
                  <Typography variant="caption" sx={{ color: 'text.secondary' }}>quizzes</Typography>
                </Box>
                <Box sx={{ textAlign: 'center' }}>
                  <Typography variant="h6" sx={{ color: 'primary.main' }}>{stats.best}%</Typography>
                  <Typography variant="caption" sx={{ color: 'text.secondary' }}>best</Typography>
                </Box>
                <Box sx={{ textAlign: 'center' }}>
                  <Typography variant="h6">{stats.notesCount}</Typography>
                  <Typography variant="caption" sx={{ color: 'text.secondary' }}>notes</Typography>
                </Box>
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        {/* Achievement badges */}
        <Grid item xs={12} md={8}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 2 }}>Achievements</Typography>
              <Stack direction="row" spacing={1.5} sx={{ flexWrap: 'wrap', rowGap: 1.5 }}>
                {BADGES.map((b) => {
                  const earned = b.test(stats);
                  return (
                    <Tooltip key={b.id} title={earned ? 'Unlocked' : 'Not yet unlocked'}>
                      <Chip
                        label={`${b.icon} ${b.label}`}
                        sx={{
                          fontFamily: '"IBM Plex Mono", monospace',
                          fontSize: '0.8rem',
                          opacity: earned ? 1 : 0.35,
                          bgcolor: earned ? 'rgba(79,216,196,0.12)' : 'transparent',
                          border: '1px solid',
                          borderColor: earned ? 'primary.main' : 'divider',
                        }}
                      />
                    </Tooltip>
                  );
                })}
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        {/* Category performance radar */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 1 }}>Performance by Category</Typography>
              {categoryBreakdown.length > 0 ? (
                <Radar data={radarData} options={radarOptions} />
              ) : (
                <Typography sx={{ color: 'text.secondary' }}>
                  Take a few quizzes across categories to see your strengths here.
                </Typography>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Quiz history timeline */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 1.5 }}>Recent Activity</Typography>
              {quizResults.length > 0 ? (
                <Stack spacing={0}>
                  {quizResults
                    .slice()
                    .reverse()
                    .slice(0, 8)
                    .map((r, idx) => (
                      <Box
                        key={idx}
                        sx={{
                          pl: 2,
                          py: 1,
                          borderLeft: '2px solid',
                          borderColor: r.flagged
                            ? 'error.main'
                            : r.mode === 'practice'
                            ? 'secondary.main'
                            : 'primary.main',
                        }}
                      >
                        <Stack direction="row" spacing={1} alignItems="center" sx={{ flexWrap: 'wrap', rowGap: 0.5 }}>
                          {r.categoryName && (
                            <Chip
                              size="small"
                              label={r.categoryName}
                              sx={{ fontFamily: '"IBM Plex Mono", monospace', fontSize: '0.7rem' }}
                            />
                          )}
                          <Typography sx={{ fontWeight: 600 }}>
                            {r.total ? Math.round((r.score / r.total) * 100) : 0}%
                          </Typography>
                          {r.flagged && (
                            <Chip
                              size="small"
                              label="⚠️ flagged — tab switching"
                              color="error"
                              variant="outlined"
                              sx={{ fontSize: '0.68rem' }}
                            />
                          )}
                        </Stack>
                        <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                          {r.score}/{r.total} · {new Date(r.date).toLocaleString()}
                        </Typography>
                      </Box>
                    ))}
                </Stack>
              ) : (
                <Typography sx={{ color: 'text.secondary' }}>No quiz results yet — take the quiz to see history here.</Typography>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Add Note */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 2 }}>Add a note</Typography>
              <TextField
                fullWidth
                label="Title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                sx={{ mb: 2 }}
              />
              <TextField
                fullWidth
                label="Content"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                multiline
                rows={3}
                sx={{ mb: 2 }}
              />
              <Button variant="contained" onClick={handleAddNote}>
                Add Note
              </Button>
            </CardContent>
          </Card>
        </Grid>

        {/* Score trend chart */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6">Score Trends</Typography>
              {validResults.length > 0 ? (
                <Line data={chartData} options={chartOptions} />
              ) : (
                <Typography sx={{ color: 'text.secondary' }}>No quiz data yet to display chart.</Typography>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Notes list (single source of truth — search + edit + delete) */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2, flexWrap: 'wrap', rowGap: 1 }}>
                <Typography variant="h6">Your Notes</Typography>
                <TextField
                  size="small"
                  placeholder="Search notes..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <SearchIcon fontSize="small" sx={{ color: 'text.secondary' }} />
                      </InputAdornment>
                    ),
                  }}
                  sx={{ minWidth: 220 }}
                />
              </Stack>

              {filteredNotes.length === 0 && (
                <Typography sx={{ color: 'text.secondary' }}>
                  {notes.length === 0 ? 'No notes yet — add one above.' : 'No notes match your search.'}
                </Typography>
              )}

              <Grid container spacing={2}>
                {filteredNotes.map((note) => (
                  <Grid item xs={12} sm={6} md={4} key={note._id}>
                    <Card sx={{ bgcolor: 'background.default', height: '100%' }}>
                      <CardContent>
                        {editNoteId === note._id ? (
                          <>
                            <TextField
                              fullWidth
                              size="small"
                              label="Title"
                              value={editTitle}
                              onChange={(e) => setEditTitle(e.target.value)}
                              sx={{ mb: 1.5 }}
                            />
                            <TextField
                              fullWidth
                              size="small"
                              label="Content"
                              value={editContent}
                              onChange={(e) => setEditContent(e.target.value)}
                              multiline
                              rows={3}
                              sx={{ mb: 1.5 }}
                            />
                            <Stack direction="row" spacing={1}>
                              <Button size="small" variant="contained" onClick={handleEditNote}>
                                Save
                              </Button>
                              <Button size="small" variant="outlined" onClick={() => setEditNoteId(null)}>
                                Cancel
                              </Button>
                            </Stack>
                          </>
                        ) : (
                          <>
                            <Typography sx={{ fontWeight: 600 }}>{note.title}</Typography>
                            <Typography sx={{ color: 'text.secondary', fontSize: '0.9rem', my: 1 }}>
                              {note.content}
                            </Typography>
                            <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                              {new Date(note.date).toLocaleString()}
                            </Typography>
                            <Stack direction="row" spacing={1} sx={{ mt: 1.5 }}>
                              <Button
                                size="small"
                                variant="outlined"
                                onClick={() => {
                                  setEditNoteId(note._id);
                                  setEditTitle(note.title);
                                  setEditContent(note.content);
                                }}
                              >
                                Edit
                              </Button>
                              <Button
                                size="small"
                                variant="outlined"
                                color="error"
                                onClick={() => handleDeleteNote(note._id)}
                              >
                                Delete
                              </Button>
                            </Stack>
                          </>
                        )}
                      </CardContent>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}

export default Dashboard;
