import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import { 
  CssBaseline, 
  AppBar, 
  Toolbar, 
  Typography, 
  Container, 
  Button,
  ThemeProvider,
  createTheme,
  Box,
  IconButton
} from '@mui/material';
import { Link as LinkIcon, BarChart, GitHub } from '@mui/icons-material';
import Shorten from './pages/Shorten';
import Stats from './pages/Stats';

// Create a modern, user-friendly theme
const theme = createTheme({
  palette: {
    primary: {
      main: '#1976d2',
      light: '#42a5f5',
      dark: '#1565c0',
    },
    secondary: {
      main: '#dc004e',
    },
    background: {
      default: '#f5f5f5',
    },
  },
  typography: {
    fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',
    h4: {
      fontWeight: 600,
    },
    h6: {
      fontWeight: 500,
    },
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          textTransform: 'none',
          fontWeight: 500,
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
        },
      },
    },
  },
});

function App() {
  return (
    <ThemeProvider theme={theme}>
      <BrowserRouter>
        <CssBaseline />
        <AppBar 
          position="static" 
          elevation={2}
          sx={{ 
            background: 'linear-gradient(45deg, #1976d2 30%, #42a5f5 90%)',
          }}
        >
          <Toolbar>
            <LinkIcon sx={{ mr: 2 }} />
            <Typography 
              variant="h6" 
              component="div" 
              sx={{ 
                flexGrow: 1,
                fontWeight: 600,
                letterSpacing: '0.5px'
              }}
            >
              QuickLink - URL Shortener
            </Typography>
            <Button 
              color="inherit" 
              component={Link} 
              to="/"
              startIcon={<LinkIcon />}
              sx={{ 
                mr: 1,
                '&:hover': {
                  backgroundColor: 'rgba(255,255,255,0.1)',
                }
              }}
            >
              Shorten
            </Button>
            <Button 
              color="inherit" 
              component={Link} 
              to="/stats"
              startIcon={<BarChart />}
              sx={{
                '&:hover': {
                  backgroundColor: 'rgba(255,255,255,0.1)',
                }
              }}
            >
              Analytics
            </Button>
          </Toolbar>
        </AppBar>
        
        <Box 
          sx={{ 
            minHeight: 'calc(100vh - 64px)',
            backgroundColor: theme.palette.background.default,
            py: 4
          }}
        >
          <Container maxWidth="lg">
            <Routes>
              <Route path="/" element={<Shorten />} />
              <Route path="/stats" element={<Stats />} />
            </Routes>
          </Container>
        </Box>
        
        {/* Footer */}
        <Box 
          component="footer" 
          sx={{ 
            backgroundColor: '#1976d2',
            color: 'white',
            py: 2,
            textAlign: 'center'
          }}
        >
          <Typography variant="body2">
            © 2024 QuickLink URL Shortener - Made with ❤️ for easy sharing
          </Typography>
        </Box>
      </BrowserRouter>
    </ThemeProvider>
  );
}

createRoot(document.getElementById('root')).render(<App />);
