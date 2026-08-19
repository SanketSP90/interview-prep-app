import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Box,
  Typography,
  Button,
  Radio,
  RadioGroup,
  FormControlLabel,
  Paper,
  LinearProgress,
  Stack,
  Card,
  CardActionArea,
  CardContent,
  Chip,
  ToggleButton,
  ToggleButtonGroup,
} from '@mui/material';
import { toast } from 'react-toastify';
import confetti from 'canvas-confetti';
import api from '../api';
import { categories, groups, questionBank } from '../data/quizBank';

const LENGTH_OPTIONS = [5, 10, 'All'];
const MAX_VIOLATIONS = 3;

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function fireConfetti() {
  const duration = 1500;
  const end = Date.now() + duration;
  (function frame() {
    confetti({ particleCount: 4, angle: 60, spread: 60, origin: { x: 0 }, colors: ['#4FD8C4', '#F5A623', '#E7ECF3'] });
    confetti({ particleCount: 4, angle: 120, spread: 60, origin: { x: 1 }, colors: ['#4FD8C4', '#F5A623', '#E7ECF3'] });
    if (Date.now() < end) requestAnimationFrame(frame);
  })();
  confetti({ particleCount: 120, spread: 100, origin: { y: 0.5 }, colors: ['#4FD8C4', '#F5A623', '#E7ECF3'] });
}

function gradeFor(percent) {
  if (percent === 100) return { label: 'Perfect score!', color: 'primary.main' };
  if (percent >= 80) return { label: 'Excellent', color: 'primary.main' };
  if (percent >= 50) return { label: 'Good effort', color: 'secondary.main' };
  return { label: 'Keep practicing', color: 'error.main' };
}

// ---------- Step 1: category + settings picker ----------
function QuizPicker({ onStart }) {
  const [categoryId, setCategoryId] = useState(null);
  const [length, setLength] = useState(5);
  const [mode, setMode] = useState('test');

  return (
    <Box sx={{ maxWidth: 900, mx: 'auto', mt: { xs: 3, sm: 5 }, px: 2 }}>
      <Typography variant="overline" sx={{ color: 'primary.main' }}>
        practice
      </Typography>
      <Typography variant="h4" gutterBottom>
        Choose a quiz
      </Typography>
      <Typography sx={{ color: 'text.secondary', mb: 3, fontSize: '0.85rem' }}>
        ⚠️ Switching tabs or windows during a quiz counts as a violation. After {MAX_VIOLATIONS} warnings, the quiz ends automatically and is flagged.
      </Typography>

      {groups.map((group) => (
        <Box key={group} sx={{ mb: 4 }}>
          <Typography variant="h6" sx={{ mb: 1.5, color: 'text.secondary' }}>
            {group}
          </Typography>
          <Stack direction="row" spacing={2} sx={{ flexWrap: 'wrap', rowGap: 2 }}>
            {categories
              .filter((c) => c.group === group)
              .map((c) => (
                <Card
                  key={c.id}
                  sx={{
                    width: 220,
                    border: categoryId === c.id ? '1px solid' : undefined,
                    borderColor: categoryId === c.id ? 'primary.main' : undefined,
                  }}
                >
                  <CardActionArea onClick={() => setCategoryId(c.id)} sx={{ height: '100%' }}>
                    <CardContent>
                      <Typography sx={{ fontSize: '1.4rem' }}>{c.emoji}</Typography>
                      <Typography sx={{ fontWeight: 600, mt: 0.5 }}>{c.name}</Typography>
                      <Typography sx={{ color: 'text.secondary', fontSize: '0.82rem', mt: 0.5 }}>
                        {c.blurb}
                      </Typography>
                      <Typography variant="caption" sx={{ color: 'text.secondary', mt: 1, display: 'block' }}>
                        {questionBank[c.id].length} questions
                      </Typography>
                    </CardContent>
                  </CardActionArea>
                </Card>
              ))}
          </Stack>
        </Box>
      ))}

      {categoryId && (
        <Paper sx={{ p: 3, mt: 2 }}>
          <Stack direction="row" spacing={4} sx={{ flexWrap: 'wrap', rowGap: 2 }} alignItems="center">
            <Box>
              <Typography variant="overline" sx={{ color: 'text.secondary' }}>
                number of questions
              </Typography>
              <Box>
                <ToggleButtonGroup
                  value={length}
                  exclusive
                  onChange={(e, val) => val && setLength(val)}
                  size="small"
                >
                  {LENGTH_OPTIONS.map((n) => (
                    <ToggleButton key={n} value={n} sx={{ fontFamily: '"IBM Plex Mono", monospace' }}>
                      {n}
                    </ToggleButton>
                  ))}
                </ToggleButtonGroup>
              </Box>
            </Box>

            <Box>
              <Typography variant="overline" sx={{ color: 'text.secondary' }}>
                mode
              </Typography>
              <Box>
                <ToggleButtonGroup
                  value={mode}
                  exclusive
                  onChange={(e, val) => val && setMode(val)}
                  size="small"
                >
                  <ToggleButton value="test" sx={{ fontFamily: '"IBM Plex Mono", monospace' }}>
                    Test (scored at end)
                  </ToggleButton>
                  <ToggleButton value="practice" sx={{ fontFamily: '"IBM Plex Mono", monospace' }}>
                    Practice (instant feedback)
                  </ToggleButton>
                </ToggleButtonGroup>
              </Box>
            </Box>

            <Button
              variant="contained"
              size="large"
              sx={{ ml: { sm: 'auto' } }}
              onClick={() => onStart({ categoryId, length, mode })}
            >
              Start quiz
            </Button>
          </Stack>
        </Paper>
      )}
    </Box>
  );
}

// ---------- Step 2: the running quiz ----------
function QuizRunner({ config, onExit }) {
  const category = categories.find((c) => c.id === config.categoryId);
  const questions = useMemo(() => {
    const all = shuffle(questionBank[config.categoryId]);
    const n = config.length === 'All' ? all.length : Math.min(config.length, all.length);
    return all.slice(0, n);
  }, [config]);

  const [current, setCurrent] = useState(0);
  const [selected, setSelected] = useState('');
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const [terminated, setTerminated] = useState(false);
  const [saving, setSaving] = useState(false);
  const [revealed, setRevealed] = useState(false); // practice mode instant feedback
  const [violations, setViolations] = useState(0);

  const violationsRef = useRef(0);
  const scoreRef = useRef(0);
  scoreRef.current = score;

  const isPractice = config.mode === 'practice';
  const q = questions[current];

  const saveResult = async (finalScore, flagged, violationCount) => {
    setSaving(true);
    try {
      await api.post('/quiz-result', {
        score: finalScore,
        total: questions.length,
        category: category.id,
        categoryName: category.name,
        mode: config.mode,
        flagged: !!flagged,
        violations: violationCount || 0,
      });
    } catch (err) {
      toast.error('Could not save your quiz result');
    } finally {
      setSaving(false);
    }
  };

  const advance = (finalScore) => {
    if (current + 1 < questions.length) {
      setCurrent(current + 1);
      setSelected('');
      setRevealed(false);
      return;
    }
    setFinished(true);
    saveResult(finalScore, false, violationsRef.current);
    const percent = Math.round((finalScore / questions.length) * 100);
    if (percent === 100) fireConfetti();
  };

  // ---- Anti-cheating: detect tab/window switches while the quiz is active ----
  useEffect(() => {
    if (finished || terminated) return;

    const handleVisibilityChange = () => {
      if (!document.hidden) return; // only counts when the user actually leaves
      violationsRef.current += 1;
      const count = violationsRef.current;
      setViolations(count);

      if (count >= MAX_VIOLATIONS) {
        setTerminated(true);
        setFinished(true);
        saveResult(scoreRef.current, true, count);
        toast.error(`Quiz terminated: ${MAX_VIOLATIONS} tab-switch violations reached.`, { autoClose: 6000 });
      } else {
        toast.warn(
          `⚠️ Warning ${count}/${MAX_VIOLATIONS}: leaving the tab during a quiz is not allowed. ${MAX_VIOLATIONS - count} more will end your quiz.`,
          { autoClose: 5000 }
        );
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [finished, terminated, questions.length]);

  const handleCheck = () => {
    const correct = selected === q.answer;
    const newScore = correct ? score + 1 : score;
    if (correct) setScore(newScore);
    setRevealed(true);
  };

  const handleNext = () => {
    if (isPractice) {
      advance(score);
      return;
    }
    const correct = selected === q.answer;
    const newScore = correct ? score + 1 : score;
    if (correct) setScore(newScore);
    advance(newScore);
  };

  const progress = ((current + (finished ? 1 : 0)) / questions.length) * 100;
  const percent = Math.round((score / questions.length) * 100);
  const grade = gradeFor(percent);

  if (finished) {
    if (terminated) {
      return (
        <Box sx={{ maxWidth: 520, mx: 'auto', mt: { xs: 4, sm: 6 }, px: 2 }}>
          <Paper sx={{ p: 4, textAlign: 'center', border: '1px solid', borderColor: 'error.main' }}>
            <Typography variant="overline" sx={{ color: 'error.main' }}>
              quiz terminated
            </Typography>
            <Typography variant="h5" sx={{ mt: 1 }}>
              🚫 Flagged for repeated tab-switching
            </Typography>
            <Typography sx={{ color: 'text.secondary', mt: 2 }}>
              You reached {MAX_VIOLATIONS} out of {MAX_VIOLATIONS} warnings, so this attempt was ended early
              and recorded as flagged. Your partial score ({score}/{current + 1} answered) has been saved
              for reference{saving ? ' — saving...' : ''}.
            </Typography>
            <Stack direction="row" spacing={2} justifyContent="center" sx={{ mt: 3 }}>
              <Button variant="outlined" onClick={onExit}>
                Back to quizzes
              </Button>
            </Stack>
          </Paper>
        </Box>
      );
    }

    return (
      <Box sx={{ maxWidth: 520, mx: 'auto', mt: { xs: 4, sm: 6 }, px: 2 }}>
        <Paper sx={{ p: 4, textAlign: 'center' }}>
          <Typography variant="overline" sx={{ color: 'primary.main' }}>
            {category.name} · quiz complete
          </Typography>
          <Typography variant="h3" sx={{ mt: 1 }}>
            {percent}%
          </Typography>
          <Chip label={grade.label} sx={{ mt: 1.5, bgcolor: grade.color, color: '#04140F', fontWeight: 600 }} />
          <Typography sx={{ color: 'text.secondary', mt: 2 }}>
            You scored {score} out of {questions.length}
            {saving ? ' — saving...' : ''}
          </Typography>
          <Stack direction="row" spacing={2} justifyContent="center" sx={{ mt: 3 }}>
            <Button variant="outlined" onClick={onExit}>
              Choose another quiz
            </Button>
          </Stack>
        </Paper>
      </Box>
    );
  }

  return (
    <Box
      sx={{ maxWidth: 560, mx: 'auto', mt: { xs: 4, sm: 6 }, px: 2, userSelect: 'none' }}
      onCopy={(e) => {
        e.preventDefault();
        toast.info('Copying quiz content is disabled during a quiz.');
      }}
      onContextMenu={(e) => e.preventDefault()}
    >
      <Paper sx={{ p: 4 }}>
        <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
          <Typography variant="overline" sx={{ color: 'primary.main' }}>
            {category.emoji} {category.name} · question {current + 1} of {questions.length}
          </Typography>
          <Stack direction="row" spacing={1}>
            {violations > 0 && (
              <Chip
                size="small"
                label={`⚠️ ${violations}/${MAX_VIOLATIONS}`}
                color="error"
                variant="outlined"
                sx={{ fontFamily: '"IBM Plex Mono", monospace', fontSize: '0.7rem' }}
              />
            )}
            {q.difficulty && (
              <Chip
                size="small"
                label={q.difficulty}
                sx={{ fontFamily: '"IBM Plex Mono", monospace', fontSize: '0.7rem' }}
              />
            )}
          </Stack>
        </Stack>
        <LinearProgress variant="determinate" value={progress} sx={{ mb: 3, height: 6, borderRadius: 3 }} />
        <Typography variant="h6" sx={{ mb: 2 }}>
          {q.question}
        </Typography>
        <RadioGroup value={selected} onChange={(e) => !revealed && setSelected(e.target.value)}>
          {q.options.map((opt, idx) => {
            let color = 'text.primary';
            if (isPractice && revealed) {
              if (opt === q.answer) color = 'primary.main';
              else if (opt === selected) color = 'error.main';
            }
            return (
              <FormControlLabel
                key={idx}
                value={opt}
                control={<Radio disabled={isPractice && revealed} />}
                label={opt}
                sx={{ color }}
              />
            );
          })}
        </RadioGroup>

        {isPractice && revealed && (
          <Typography sx={{ mt: 1, color: selected === q.answer ? 'primary.main' : 'error.main', fontWeight: 600 }}>
            {selected === q.answer ? 'Correct!' : `Correct answer: ${q.answer}`}
          </Typography>
        )}

        {isPractice ? (
          !revealed ? (
            <Button variant="contained" fullWidth sx={{ mt: 3, py: 1.2 }} onClick={handleCheck} disabled={!selected}>
              Check answer
            </Button>
          ) : (
            <Button variant="contained" fullWidth sx={{ mt: 3, py: 1.2 }} onClick={() => advance(score)}>
              {current + 1 === questions.length ? 'Finish' : 'Next question'}
            </Button>
          )
        ) : (
          <Button variant="contained" fullWidth sx={{ mt: 3, py: 1.2 }} onClick={handleNext} disabled={!selected}>
            {current + 1 === questions.length ? 'Finish' : 'Next'}
          </Button>
        )}
      </Paper>
    </Box>
  );
}

function Quiz() {
  const [config, setConfig] = useState(null);

  if (!config) {
    return <QuizPicker onStart={setConfig} />;
  }
  return <QuizRunner key={JSON.stringify(config)} config={config} onExit={() => setConfig(null)} />;
}

export default Quiz;
