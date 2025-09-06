import React, { useEffect, useState } from 'react';
import {
  List,
  ListItem,
  ListItemText,
  Button,
  Typography,
  Card,
  CardContent,
  Box,
  Paper,
  Grid,
  Chip,
  IconButton,
  Tooltip,
  Avatar,
  ListItemAvatar,
  Divider,
  Alert,
  CircularProgress,
  Fade
} from '@mui/material';
import {
  BarChart,
  Link as LinkIcon,
  Visibility,
  Schedule,
  Public,
  Refresh,
  Launch,
  ContentCopy,
  TrendingUp,
  AccessTime
} from '@mui/icons-material';
import axios from 'axios';
import Log from 'logging-middleware/web';

const BACKEND = import.meta.env.VITE_BACKEND_URL;
const TOKEN = import.meta.env.VITE_TOKEN;

export default function Stats(){
  const [items, setItems] = useState([]);
  const [detail, setDetail] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(()=>{ fetchList(); }, []);

  async function fetchList(){
    try {
      setRefreshing(true);
      const res = await axios.get(`${BACKEND}/shorturls`);
      setItems(res.data);
      await Log('frontend','info','component','Fetched list', TOKEN);
    } catch(err){
      await Log('frontend','error','component','Fetch list failed', TOKEN);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  async function view(code){
    try {
      const res = await axios.get(`${BACKEND}/shorturls/${code}`);
      setDetail(res.data);
      await Log('frontend','info','component',`Viewed stats ${code}`, TOKEN);
    } catch(err){
      await Log('frontend','error','component',`View stats failed ${code}`, TOKEN);
      alert('Error fetching stats');
    }
  }

  const copyToClipboard = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch (err) {
      console.error('Failed to copy: ', err);
    }
  };

  const totalClicks = items.reduce((sum, item) => sum + (item.totalClicks || 0), 0);
  const activeUrls = items.filter(item => new Date(item.expiry) > new Date()).length;

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
        <CircularProgress size={60} />
      </Box>
    );
  }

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
            📈 Analytics Dashboard
          </Typography>
          <Typography variant="h6" sx={{ opacity: 0.9, mb: 2 }}>
            Track your shortened URLs performance and engagement
          </Typography>
        </Box>
        
        {/* Stats Cards */}
        <Grid container spacing={3} sx={{ mt: 2 }}>
          <Grid item xs={12} sm={4}>
            <Card sx={{ textAlign: 'center', bgcolor: 'rgba(255,255,255,0.1)', color: 'white' }}>
              <CardContent>
                <TrendingUp sx={{ fontSize: 40, mb: 1 }} />
                <Typography variant="h4" sx={{ fontWeight: 600 }}>
                  {totalClicks}
                </Typography>
                <Typography variant="body2">
                  Total Clicks
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={4}>
            <Card sx={{ textAlign: 'center', bgcolor: 'rgba(255,255,255,0.1)', color: 'white' }}>
              <CardContent>
                <LinkIcon sx={{ fontSize: 40, mb: 1 }} />
                <Typography variant="h4" sx={{ fontWeight: 600 }}>
                  {items.length}
                </Typography>
                <Typography variant="body2">
                  Total URLs
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={4}>
            <Card sx={{ textAlign: 'center', bgcolor: 'rgba(255,255,255,0.1)', color: 'white' }}>
              <CardContent>
                <AccessTime sx={{ fontSize: 40, mb: 1 }} />
                <Typography variant="h4" sx={{ fontWeight: 600 }}>
                  {activeUrls}
                </Typography>
                <Typography variant="body2">
                  Active URLs
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Paper>

      <Grid container spacing={3}>
        {/* URLs List */}
        <Grid item xs={12} md={detail ? 6 : 12}>
          <Card elevation={2} sx={{ borderRadius: 3 }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <Typography variant="h5" sx={{ flexGrow: 1, fontWeight: 600 }}>
                  Your Shortened URLs
                </Typography>
                <Tooltip title="Refresh list">
                  <IconButton 
                    onClick={fetchList} 
                    disabled={refreshing}
                    color="primary"
                  >
                    <Refresh sx={{ 
                      animation: refreshing ? 'spin 1s linear infinite' : 'none',
                      '@keyframes spin': {
                        '0%': { transform: 'rotate(0deg)' },
                        '100%': { transform: 'rotate(360deg)' }
                      }
                    }} />
                  </IconButton>
                </Tooltip>
              </Box>
              
              {items.length === 0 ? (
                <Alert severity="info" sx={{ borderRadius: 2 }}>
                  <Typography variant="h6">No URLs yet!</Typography>
                  <Typography>Start by creating your first short URL.</Typography>
                </Alert>
              ) : (
                <List sx={{ maxHeight: '600px', overflow: 'auto' }}>
                  {items.map((it, index) => {
                    const isExpired = new Date(it.expiry) <= new Date();
                    return (
                      <Fade in={true} timeout={300} key={it.shortcode}>
                        <Box>
                          <ListItem
                            sx={{
                              borderRadius: 2,
                              mb: 1,
                              '&:hover': {
                                bgcolor: 'action.hover'
                              }
                            }}
                          >
                            <ListItemAvatar>
                              <Avatar 
                                sx={{ 
                                  bgcolor: isExpired ? 'grey.400' : 'primary.main'
                                }}
                              >
                                <LinkIcon />
                              </Avatar>
                            </ListItemAvatar>
                            <ListItemText
                              primary={
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                                  <Typography 
                                    variant="subtitle1" 
                                    sx={{ 
                                      fontFamily: 'monospace',
                                      fontWeight: 600,
                                      color: isExpired ? 'text.disabled' : 'primary.main'
                                    }}
                                  >
                                    {it.shortcode}
                                  </Typography>
                                  {isExpired && (
                                    <Chip 
                                      label="Expired" 
                                      size="small" 
                                      color="error" 
                                      variant="outlined"
                                    />
                                  )}
                                  <Chip 
                                    label={`${it.totalClicks} clicks`} 
                                    size="small" 
                                    color="primary" 
                                    variant="outlined"
                                    icon={<Visibility />}
                                  />
                                </Box>
                              }
                              secondary={
                                <Box>
                                  <Typography 
                                    variant="body2" 
                                    color="text.secondary"
                                    sx={{ 
                                      overflow: 'hidden',
                                      textOverflow: 'ellipsis',
                                      whiteSpace: 'nowrap',
                                      maxWidth: '300px'
                                    }}
                                  >
                                    {it.originalUrl}
                                  </Typography>
                                  <Typography variant="caption" color="text.disabled">
                                    Created: {new Date(it.createdAt).toLocaleDateString()} | 
                                    Expires: {new Date(it.expiry).toLocaleDateString()}
                                  </Typography>
                                </Box>
                              }
                            />
                            <Box sx={{ display: 'flex', gap: 1 }}>
                              <Tooltip title="View detailed analytics">
                                <Button
                                  onClick={() => view(it.shortcode)}
                                  variant="outlined"
                                  size="small"
                                  startIcon={<BarChart />}
                                >
                                  Details
                                </Button>
                              </Tooltip>
                            </Box>
                          </ListItem>
                          {index < items.length - 1 && <Divider />}
                        </Box>
                      </Fade>
                    );
                  })}
                </List>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Detailed Analytics */}
        {detail && (
          <Grid item xs={12} md={6}>
            <Fade in={true} timeout={300}>
              <Card elevation={2} sx={{ borderRadius: 3 }}>
                <CardContent>
                  <Typography variant="h5" gutterBottom sx={{ fontWeight: 600 }}>
                    🔍 Detailed Analytics
                  </Typography>
                  
                  <Box sx={{ mb: 3 }}>
                    <Typography variant="h6" color="primary" gutterBottom>
                      {detail.originalUrl}
                    </Typography>
                    
                    <Grid container spacing={2} sx={{ mb: 2 }}>
                      <Grid item xs={6}>
                        <Paper sx={{ p: 2, textAlign: 'center', bgcolor: 'primary.light', color: 'white' }}>
                          <Typography variant="h4" sx={{ fontWeight: 600 }}>
                            {detail.totalClicks}
                          </Typography>
                          <Typography variant="body2">
                            Total Clicks
                          </Typography>
                        </Paper>
                      </Grid>
                      <Grid item xs={6}>
                        <Paper sx={{ p: 2, textAlign: 'center', bgcolor: 'secondary.light', color: 'white' }}>
                          <Typography variant="h4" sx={{ fontWeight: 600 }}>
                            {detail.clicks.length}
                          </Typography>
                          <Typography variant="body2">
                            Unique Visits
                          </Typography>
                        </Paper>
                      </Grid>
                    </Grid>
                    
                    <Box sx={{ display: 'flex', gap: 1, mb: 2, flexWrap: 'wrap' }}>
                      <Chip 
                        icon={<Schedule />} 
                        label={`Created: ${new Date(detail.createdAt).toLocaleString()}`}
                        variant="outlined"
                        size="small"
                      />
                      <Chip 
                        icon={<AccessTime />} 
                        label={`Expires: ${new Date(detail.expiry).toLocaleString()}`}
                        variant="outlined"
                        size="small"
                        color={new Date(detail.expiry) <= new Date() ? 'error' : 'default'}
                      />
                    </Box>
                  </Box>

                  <Typography variant="h6" gutterBottom sx={{ fontWeight: 600, mt: 3 }}>
                    📊 Click History
                  </Typography>
                  
                  {detail.clicks.length === 0 ? (
                    <Alert severity="info" sx={{ borderRadius: 2 }}>
                      No clicks recorded yet. Share your link to see analytics!
                    </Alert>
                  ) : (
                    <Box sx={{ maxHeight: '400px', overflow: 'auto' }}>
                      {detail.clicks.slice().reverse().map((c, i) => (
                        <Card 
                          key={i} 
                          variant="outlined" 
                          sx={{ mb: 2, borderRadius: 2 }}
                        >
                          <CardContent sx={{ p: 2 }}>
                            <Grid container spacing={2}>
                              <Grid item xs={12} sm={6}>
                                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                                  <AccessTime sx={{ mr: 1, fontSize: 16, color: 'text.secondary' }} />
                                  <Typography variant="body2" sx={{ fontWeight: 500 }}>
                                    {new Date(c.timestamp).toLocaleString()}
                                  </Typography>
                                </Box>
                              </Grid>
                              <Grid item xs={12} sm={6}>
                                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                                  <Public sx={{ mr: 1, fontSize: 16, color: 'text.secondary' }} />
                                  <Typography variant="body2" color="text.secondary">
                                    {c.location || 'Unknown location'}
                                  </Typography>
                                </Box>
                              </Grid>
                              <Grid item xs={12}>
                                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                  <Launch sx={{ mr: 1, fontSize: 16, color: 'text.secondary' }} />
                                  <Typography 
                                    variant="body2" 
                                    color="text.secondary"
                                    sx={{ 
                                      overflow: 'hidden',
                                      textOverflow: 'ellipsis',
                                      whiteSpace: 'nowrap'
                                    }}
                                  >
                                    From: {c.referrer === 'direct' ? 'Direct access' : c.referrer}
                                  </Typography>
                                </Box>
                              </Grid>
                            </Grid>
                          </CardContent>
                        </Card>
                      ))}
                    </Box>
                  )}
                </CardContent>
              </Card>
            </Fade>
          </Grid>
        )}
      </Grid>
    </Box>
  );
}
