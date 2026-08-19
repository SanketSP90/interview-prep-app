import { render, screen } from '@testing-library/react';
import { ThemeProvider } from '@mui/material/styles';
import App from './App';
import theme from './theme';

test('renders the login page for a logged-out user', () => {
  localStorage.removeItem('token');
  render(
    <ThemeProvider theme={theme}>
      <App />
    </ThemeProvider>
  );
  const heading = screen.getByRole('heading', { name: /log in/i });
  expect(heading).toBeInTheDocument();
});
