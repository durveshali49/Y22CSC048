import React, { useState } from 'react';
import {
  TextField,
  Button,
  Grid,
  Card,
  CardContent,
  Typography,
  Box,
  Alert,
  Chip,
  IconButton,
  Tooltip,
  Paper,
  Fade,
  CircularProgress,
  Snackbar
} from '@mui/material';
import {
  Add,
  Remove,
  ContentCopy,
  Launch,
  Timer,
  Link as LinkIcon,
  CheckCircle,
  Error as ErrorIcon
} from '@mui/icons-material';
import axios from 'axios';
import Log from 'logging-middleware/web';

const BACKEND = import.meta.env.VITE_BACKEND_URL;
const TOKEN = import.meta.env.VITE_TOKEN;

export default function Shorten() {
  const [inputs, setInputs] = useState([{url:'', validity:'30', shortcode:'', result:null}]);
  const [loading, setLoading] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'info' });

  function handleChange(i, field, value){
    const copy = [...inputs];
    copy[i][field] = value;
    setInputs(copy);
  }

  function addUrlField() {
    if (inputs.length < 5) {
      setInputs([...inputs, {url:'', validity:'30', shortcode:'', result:null}]);
    }
  }

  function removeUrlField(index) {
    if (inputs.length > 1) {
      const newInputs = inputs.filter((_, i) => i !== index);
      setInputs(newInputs);
    }
  }

  async function handleSubmit(e){
    e.preventDefault();
    setLoading(true);
    const tokenForLog = TOKEN;
    let successCount = 0;
    
    for(let i=0;i<inputs.length;i++){
      const item = inputs[i];
      if(!item.url) continue;
      
      // client-side validation
      try { 
        new URL(item.url); 
      } catch (err) {
        await Log('frontend','error','component',`Invalid URL input: ${item.url}`, tokenForLog);
        copyResult(i, { error: `Invalid URL format: ${item.url}` });
        setLoading(false);
        return;
      }
      
      const payload = { url: item.url };
      if(item.validity) payload.validity = Number(item.validity);
      if(item.shortcode) payload.shortcode = item.shortcode;
      
      try {
        const res = await axios.post(`${BACKEND}/shorturls`, payload);
        copyResult(i, { shortLink: res.data.shortLink, expiry: res.data.expiry });
        await Log('frontend','info','component',`Created ${res.data.shortLink}`, tokenForLog);
        successCount++;
      } catch (err) {
        await Log('frontend','error','component',`Create failed: ${err?.response?.data?.error || err.message}`, tokenForLog);
        copyResult(i, { error: err?.response?.data?.error || err.message });
      }
    }
    
    setLoading(false);
    if (successCount > 0) {
      setSnackbar({
        open: true,
        message: `Successfully created ${successCount} short URL(s)!`,
        severity: 'success'
      });
    }
  }

  function copyResult(i, data){
    const copy = [...inputs];
    copy[i].result = data;
    setInputs(copy);
  }

  const copyToClipboard = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      setSnackbar({
        open: true,
        message: 'Link copied to clipboard!',
        severity: 'success'
      });
    } catch (err) {
      console.error('Failed to copy: ', err);
      setSnackbar({
        open: true,
        message: 'Failed to copy link',
        severity: 'error'
      });
    }
  };

  return (
    <Box>
      {/* Header Section */}
      <Paper 
        elevation={0} 
        sx={{ 
          p: 4, 
          mb: 4, 
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          color: 'white',
          borderRadius: 3
        }}
      >
        <Box sx={{ textAlign: 'center' }}>
          <Typography variant="h4" component="h1" gutterBottom sx={{ fontWeight: 600 }}>
            🔗 Shorten Your URLs
          </Typography>
          <Typography variant="h6" sx={{ opacity: 0.9, mb: 2 }}>
            Transform long URLs into short, shareable links in seconds
          </Typography>
          <Typography variant="body1" sx={{ opacity: 0.8 }}>
            Add up to 5 URLs, set custom expiration times, and create memorable short codes
          </Typography>
        </Box>
      </Paper>

      <form onSubmit={handleSubmit}>
        <Grid container spacing={3}>
          {inputs.map((it, idx) => (
            <Grid item xs={12} key={idx}>
              <Fade in={true} timeout={300}>
                <Card 
                  elevation={2}
                  sx={{
                    transition: 'all 0.3s ease',
                    '&:hover': {
                      transform: 'translateY(-2px)',
                      boxShadow: '0 4px 20px rgba(0,0,0,0.12)'
                    }
                  }}
                >
                  <CardContent sx={{ p: 3 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                      <LinkIcon color="primary" sx={{ mr: 1 }} />
                      <Typography variant="h6" sx={{ flexGrow: 1 }}>
                        URL #{idx + 1}
                      </Typography>
                      {inputs.length > 1 && (
                        <Tooltip title="Remove this URL">
                          <IconButton 
                            onClick={() => removeUrlField(idx)}
                            color="error"
                            size="small"
                          >
                            <Remove />
                          </IconButton>
                        </Tooltip>
                      )}
                    </Box>
                    
                    <Grid container spacing={2}>
                      <Grid item xs={12}>
                        <TextField 
                          label="Enter your long URL here" 
                          placeholder="https://example.com/very/long/url/path"
                          fullWidth 
                          value={it.url} 
                          onChange={e=>handleChange(idx,'url',e.target.value)}
                          variant="outlined"
                          InputProps={{
                            startAdornment: <LinkIcon color="action" sx={{ mr: 1 }} />,
                          }}
                          sx={{
                            '& .MuiOutlinedInput-root': {
                              borderRadius: 2,
                            }
                          }}
                        />
                      </Grid>
                      
                      <Grid item xs={12} sm={6}>
                        <TextField 
                          label="Validity (minutes)" 
                          placeholder="30"
                          value={it.validity} 
                          onChange={e=>handleChange(idx,'validity',e.target.value)}
                          type="number"
                          InputProps={{
                            startAdornment: <Timer color="action" sx={{ mr: 1 }} />,
                          }}
                          helperText="How long should this link work?"
                          sx={{
                            '& .MuiOutlinedInput-root': {
                              borderRadius: 2,
                            }
                          }}
                        />
                      </Grid>
                      
                      <Grid item xs={12} sm={6}>
                        <TextField 
                          label="Custom short code (optional)" 
                          placeholder="my-custom-link"
                          value={it.shortcode} 
                          onChange={e=>handleChange(idx,'shortcode',e.target.value)}
                          helperText="Leave empty for auto-generated code"
                          sx={{
                            '& .MuiOutlinedInput-root': {
                              borderRadius: 2,
                            }
                          }}
                        />
                      </Grid>
                    </Grid>

                    {/* Results Section */}
                    {it.result && (
                      <Box sx={{ mt: 3 }}>
                        {it.result.shortLink && (
                          <Alert 
                            severity="success" 
                            icon={<CheckCircle />}
                            sx={{ borderRadius: 2 }}
                          >
                            <Box>
                              <Typography variant="subtitle2" gutterBottom>
                                ✨ Your short link is ready!
                              </Typography>
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 1 }}>
                                <Chip 
                                  label={it.result.shortLink}
                                  color="primary"
                                  variant="outlined"
                                  sx={{ fontFamily: 'monospace', maxWidth: '300px' }}
                                />
                                <Tooltip title="Copy to clipboard">
                                  <IconButton 
                                    size="small" 
                                    onClick={() => copyToClipboard(it.result.shortLink)}
                                  >
                                    <ContentCopy fontSize="small" />
                                  </IconButton>
                                </Tooltip>
                                <Tooltip title="Open in new tab">
                                  <IconButton 
                                    size="small" 
                                    component="a" 
                                    href={it.result.shortLink} 
                                    target="_blank" 
                                    rel="noreferrer"
                                  >
                                    <Launch fontSize="small" />
                                  </IconButton>
                                </Tooltip>
                              </Box>
                              <Typography variant="caption" color="text.secondary">
                                Expires: {new Date(it.result.expiry).toLocaleString()}
                              </Typography>
                            </Box>
                          </Alert>
                        )}
                        {it.result.error && (
                          <Alert 
                            severity="error" 
                            icon={<ErrorIcon />}
                            sx={{ borderRadius: 2 }}
                          >
                            <Typography variant="subtitle2">
                              Oops! Something went wrong
                            </Typography>
                            <Typography variant="body2" sx={{ mt: 0.5 }}>
                              {it.result.error}
                            </Typography>
                          </Alert>
                        )}
                      </Box>
                    )}
                  </CardContent>
                </Card>
              </Fade>
            </Grid>
          ))}
          
          {/* Action Buttons */}
          <Grid item xs={12}>
            <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', flexWrap: 'wrap' }}>
              <Button
                variant="contained"
                type="submit"
                disabled={loading || inputs.every(input => !input.url)}
                size="large"
                sx={{ 
                  minWidth: 200,
                  height: 48,
                  borderRadius: 3,
                  fontSize: '1.1rem'
                }}
                startIcon={loading ? <CircularProgress size={20} color="inherit" /> : <LinkIcon />}
              >
                {loading ? 'Creating Links...' : 'Create Short URLs'}
              </Button>
              
              {inputs.length < 5 && (
                <Button
                  variant="outlined"
                  onClick={addUrlField}
                  size="large"
                  startIcon={<Add />}
                  sx={{ 
                    minWidth: 150,
                    height: 48,
                    borderRadius: 3
                  }}
                >
                  Add Another URL
                </Button>
              )}
            </Box>
          </Grid>
        </Grid>
      </form>

      {/* Snackbar for notifications */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
      >
        <Alert 
          onClose={() => setSnackbar({ ...snackbar, open: false })} 
          severity={snackbar.severity}
          sx={{ borderRadius: 2 }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}
