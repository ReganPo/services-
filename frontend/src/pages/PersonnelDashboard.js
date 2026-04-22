import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Button,
  Chip,
  Avatar,
  Rating,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Alert,
  CircularProgress,
  Tabs,
  Tab,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  Divider,
  IconButton,
  Tooltip,
  LinearProgress,
  Badge,
  Switch,
  FormControlLabel,
} from '@mui/material';
import {
  Edit as EditIcon,
  Star as StarIcon,
  Schedule as ScheduleIcon,
  CheckCircle as CheckCircleIcon,
  MonetizationOn as MonetizationOnIcon,
  TrendingUp as TrendingUpIcon,
  Person as PersonIcon,
  Verified as VerifiedIcon,
  Warning as WarningIcon,
  Refresh as RefreshIcon,
  Visibility as VisibilityIcon,
  ThumbUp as ThumbUpIcon,
  ThumbDown as ThumbDownIcon,
} from '@mui/icons-material';
import api from '../services/api';

function TabPanel(props) {
  const { children, value, index, ...other } = props;
  return (
    <div role="tabpanel" hidden={value !== index} {...other}>
      {value === index && <Box sx={{ pt: 3 }}>{children}</Box>}
    </div>
  );
}

const PersonnelDashboard = () => {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [personnelProfile, setPersonnelProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedTab, setSelectedTab] = useState(0);
  const [stats, setStats] = useState({
    acceptedOrders: 0,
    completedOrders: 0,
    totalEarnings: 0,
    averageRating: 0,
    totalReviews: 0,
    profileCompletion: 0,
  });
  const [availability, setAvailability] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      setLoading(true);
      setError('');

      // Load personnel profile
      const profileResponse = await api.get('/personnel/profile');
      const profile = profileResponse.data;
      setPersonnelProfile(profile);
      setAvailability(profile.is_available !== false);

      // Load orders assigned to this personnel
      const ordersResponse = await api.get('/personnel/orders');
      const ordersData = ordersResponse.data || [];
      setOrders(ordersData);

      // Load reviews for this personnel
      const reviewsResponse = await api.get('/personnel/reviews');
      setReviews(reviewsResponse.data || []);

      // Calculate comprehensive stats
      const acceptedOrders = ordersData.filter((o) => o.status === 'accepted').length;
      const completedOrders = ordersData.filter((o) => o.status === 'completed').length;
      const totalEarnings = completedOrders * 50; // Placeholder calculation
      const avgRating = reviewsResponse.data?.length > 0
        ? reviewsResponse.data.reduce((sum, r) => sum + r.rating, 0) / reviewsResponse.data.length
        : 0;

      // Calculate profile completion percentage
      const profileFields = [
        profile.bio,
        profile.experience_years,
        profile.hourly_rate,
        profile.location,
        profile.skills,
        profile.certifications,
        profile.portfolio_url,
        profile.phone,
        profile.address,
      ];
      const completedFields = profileFields.filter(field => field && field.toString().trim() !== '').length;
      const profileCompletion = Math.round((completedFields / profileFields.length) * 100);

      setStats({
        acceptedOrders,
        completedOrders,
        totalEarnings,
        averageRating: avgRating,
        totalReviews: reviewsResponse.data?.length || 0,
        profileCompletion,
      });
    } catch (err) {
      console.error('Error loading dashboard:', err);
      setError('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const handleAvailabilityToggle = async () => {
    try {
      setError('');
      await api.put('/personnel/availability', { is_available: !availability });
      setAvailability(!availability);
      setSuccess('Availability updated successfully!');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError('Failed to update availability');
    }
  };

  const updateOrderStatus = async (orderId, newStatus) => {
    try {
      setError('');
      await api.put(`/orders/${orderId}/status`, { status: newStatus });
      setSuccess(`Order ${newStatus.replace('_', ' ')} successfully!`);
      setTimeout(() => setSuccess(''), 3000);
      loadDashboard();
    } catch (err) {
      setError('Failed to update order status');
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: 'warning',
      accepted: 'info',
      in_progress: 'primary',
      completed: 'success',
      cancelled: 'error',
    };
    return colors[status] || 'default';
  };

  const getStatusActions = (order) => {
    switch (order.status) {
      case 'pending':
        return (
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Button
              size="small"
              variant="contained"
              color="success"
              onClick={() => updateOrderStatus(order.id, 'accepted')}
            >
              Accept
            </Button>
            <Button
              size="small"
              variant="outlined"
              color="error"
              onClick={() => updateOrderStatus(order.id, 'cancelled')}
            >
              Decline
            </Button>
          </Box>
        );
      case 'accepted':
        return (
          <Button
            size="small"
            variant="contained"
            color="primary"
            onClick={() => updateOrderStatus(order.id, 'in_progress')}
          >
            Start Work
          </Button>
        );
      case 'in_progress':
        return (
          <Button
            size="small"
            variant="contained"
            color="success"
            onClick={() => updateOrderStatus(order.id, 'completed')}
          >
            Complete
          </Button>
        );
      default:
        return null;
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ py: 4 }}>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h2" sx={{ mb: 1, fontWeight: 700 }}>
          Welcome Back, {personnelProfile?.user?.full_name || 'Professional'}!
        </Typography>
        <Typography variant="body1" color="textSecondary">
          Manage your services and grow your business
        </Typography>
      </Box>

      {/* Success/Error Alerts */}
      {success && (
        <Alert severity="success" onClose={() => setSuccess('')} sx={{ mb: 3 }}>
          {success}
        </Alert>
      )}
      {error && (
        <Alert severity="error" onClose={() => setError('')} sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {/* Profile Status */}
      {personnelProfile && (
        <Card sx={{ mb: 4 }}>
          <CardContent>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Badge
                  overlap="circular"
                  anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                  badgeContent={
                    personnelProfile.is_approved ? (
                      <VerifiedIcon sx={{ bgcolor: 'success.main', color: 'white', borderRadius: '50%', p: 0.5 }} />
                    ) : (
                      <WarningIcon sx={{ bgcolor: 'warning.main', color: 'white', borderRadius: '50%', p: 0.5 }} />
                    )
                  }
                >
                  <Avatar sx={{ width: 60, height: 60 }}>
                    {personnelProfile.user?.full_name?.charAt(0)}
                  </Avatar>
                </Badge>
                <Box>
                  <Typography variant="h5" sx={{ fontWeight: 600 }}>
                    {personnelProfile.user?.full_name}
                  </Typography>
                  <Typography variant="body2" color="textSecondary">
                    {personnelProfile.category?.name} • {personnelProfile.experience_years || 0} years experience
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.5 }}>
                    <Rating value={stats.averageRating} readOnly size="small" />
                    <Typography variant="body2" color="textSecondary">
                      ({stats.totalReviews} reviews)
                    </Typography>
                  </Box>
                </Box>
              </Box>

              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={availability}
                      onChange={handleAvailabilityToggle}
                      color="primary"
                    />
                  }
                  label="Available"
                  labelPlacement="start"
                />
                <Button
                  variant="outlined"
                  startIcon={<EditIcon />}
                  onClick={() => navigate('/profile')}
                >
                  Edit Profile
                </Button>
              </Box>
            </Box>

            {/* Profile Completion */}
            <Box sx={{ mb: 2 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                <Typography variant="body2" color="textSecondary">
                  Profile Completion
                </Typography>
                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                  {stats.profileCompletion}%
                </Typography>
              </Box>
              <LinearProgress
                variant="determinate"
                value={stats.profileCompletion}
                sx={{
                  height: 8,
                  borderRadius: 4,
                  bgcolor: 'grey.200',
                  '& .MuiLinearProgress-bar': {
                    borderRadius: 4,
                  },
                }}
              />
            </Box>

            {!personnelProfile.is_approved && (
              <Alert severity="warning" sx={{ mt: 2 }}>
                Your profile is pending approval. Complete your profile to increase approval chances.
              </Alert>
            )}
          </CardContent>
        </Card>
      )}

      {/* Enhanced Stats Overview */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box>
                  <Typography color="textSecondary" variant="body2" sx={{ mb: 0.5 }}>
                    Active Jobs
                  </Typography>
                  <Typography variant="h4" sx={{ fontWeight: 700, color: 'primary.main' }}>
                    {stats.acceptedOrders}
                  </Typography>
                </Box>
                <ScheduleIcon sx={{ fontSize: 40, opacity: 0.3 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box>
                  <Typography color="textSecondary" variant="body2" sx={{ mb: 0.5 }}>
                    Completed
                  </Typography>
                  <Typography variant="h4" sx={{ fontWeight: 700, color: 'success.main' }}>
                    {stats.completedOrders}
                  </Typography>
                </Box>
                <CheckCircleIcon sx={{ fontSize: 40, opacity: 0.3 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box>
                  <Typography color="textSecondary" variant="body2" sx={{ mb: 0.5 }}>
                    Earnings
                  </Typography>
                  <Typography variant="h4" sx={{ fontWeight: 700, color: 'success.main' }}>
                    ${stats.totalEarnings.toFixed(2)}
                  </Typography>
                </Box>
                <MonetizationOnIcon sx={{ fontSize: 40, opacity: 0.3 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box>
                  <Typography color="textSecondary" variant="body2" sx={{ mb: 0.5 }}>
                    Rating
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <Typography variant="h4" sx={{ fontWeight: 700, color: 'warning.main', mr: 1 }}>
                      {stats.averageRating.toFixed(1)}
                    </Typography>
                    <StarIcon sx={{ color: 'warning.main' }} />
                  </Box>
                </Box>
                <TrendingUpIcon sx={{ fontSize: 40, opacity: 0.3 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Tabbed Content */}
      <Card>
        <CardContent>
          <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 2 }}>
            <Tabs value={selectedTab} onChange={(e, val) => setSelectedTab(val)}>
              <Tab label="My Jobs" />
              <Tab label="Reviews & Ratings" />
              <Tab label="Performance" />
            </Tabs>
          </Box>

          {/* Jobs Tab */}
          <TabPanel value={selectedTab} index={0}>
            <Typography variant="h5" sx={{ fontWeight: 600, mb: 3 }}>
              Your Jobs ({orders.length})
            </Typography>

            {orders && orders.length > 0 ? (
              <Grid container spacing={2}>
                {orders.map((order) => (
                  <Grid item xs={12} sm={6} md={4} key={order.id}>
                    <Card
                      sx={{
                        height: '100%',
                        display: 'flex',
                        flexDirection: 'column',
                        transition: 'all 0.3s',
                        '&:hover': {
                          boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                          transform: 'translateY(-2px)',
                        },
                      }}
                    >
                      <CardContent sx={{ flexGrow: 1 }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                          <Chip
                            label={order.status.replace('_', ' ')}
                            color={getStatusColor(order.status)}
                            size="small"
                          />
                          <Typography variant="caption" color="textSecondary">
                            #{order.id}
                          </Typography>
                        </Box>

                        <Typography variant="h6" sx={{ mb: 1, fontWeight: 600 }}>
                          {order.category?.name || 'Service'}
                        </Typography>

                        <Typography variant="body2" color="textSecondary" sx={{ mb: 2, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                          {order.description}
                        </Typography>

                        {order.client && (
                          <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                            <Avatar sx={{ width: 24, height: 24, mr: 1 }}>
                              {order.client.full_name?.charAt(0)}
                            </Avatar>
                            <Typography variant="body2">
                              {order.client.full_name}
                            </Typography>
                          </Box>
                        )}

                        <Typography variant="caption" color="textSecondary" sx={{ mb: 2, display: 'block' }}>
                          Created: {new Date(order.created_at).toLocaleDateString()}
                        </Typography>

                        {getStatusActions(order)}
                      </CardContent>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            ) : (
              <Box sx={{ textAlign: 'center', py: 4 }}>
                <Typography variant="h6" color="textSecondary">
                  No jobs assigned yet. Update your availability to get more orders!
                </Typography>
              </Box>
            )}
          </TabPanel>

          {/* Reviews Tab */}
          <TabPanel value={selectedTab} index={1}>
            <Typography variant="h5" sx={{ fontWeight: 600, mb: 3 }}>
              Customer Reviews ({reviews.length})
            </Typography>

            {reviews && reviews.length > 0 ? (
              <List>
                {reviews.map((review, index) => (
                  <React.Fragment key={review.id}>
                    <ListItem alignItems="flex-start">
                      <ListItemAvatar>
                        <Avatar sx={{ bgcolor: 'primary.main' }}>
                          <PersonIcon />
                        </Avatar>
                      </ListItemAvatar>
                      <ListItemText
                        primary={
                          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                              <Rating value={review.rating} readOnly size="small" />
                              <Typography variant="body2" color="textSecondary">
                                by {review.client?.full_name || 'Anonymous'}
                              </Typography>
                            </Box>
                            <Typography variant="caption" color="textSecondary">
                              {new Date(review.created_at).toLocaleDateString()}
                            </Typography>
                          </Box>
                        }
                        secondary={
                          <Typography variant="body2" color="textSecondary" sx={{ mt: 1 }}>
                            {review.comment || 'No comment provided'}
                          </Typography>
                        }
                      />
                    </ListItem>
                    {index < reviews.length - 1 && <Divider />}
                  </React.Fragment>
                ))}
              </List>
            ) : (
              <Box sx={{ textAlign: 'center', py: 4 }}>
                <Typography variant="h6" color="textSecondary">
                  No reviews yet. Complete your first job to start building reviews!
                </Typography>
              </Box>
            )}
          </TabPanel>

          {/* Performance Tab */}
          <TabPanel value={selectedTab} index={2}>
            <Typography variant="h5" sx={{ fontWeight: 600, mb: 3 }}>
              Performance Analytics
            </Typography>

            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
                      Job Completion Rate
                    </Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                      <Box sx={{ flex: 1 }}>
                        <LinearProgress
                          variant="determinate"
                          value={orders.length > 0 ? (stats.completedOrders / orders.length) * 100 : 0}
                          sx={{ height: 10, borderRadius: 5 }}
                        />
                      </Box>
                      <Typography variant="h6" sx={{ fontWeight: 700, color: 'success.main' }}>
                        {orders.length > 0 ? Math.round((stats.completedOrders / orders.length) * 100) : 0}%
                      </Typography>
                    </Box>
                    <Typography variant="body2" color="textSecondary" sx={{ mt: 1 }}>
                      {stats.completedOrders} of {orders.length} jobs completed
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>

              <Grid item xs={12} md={6}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
                      Customer Satisfaction
                    </Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                      <Rating value={stats.averageRating} readOnly size="large" />
                      <Typography variant="h4" sx={{ fontWeight: 700, color: 'warning.main' }}>
                        {stats.averageRating.toFixed(1)}
                      </Typography>
                    </Box>
                    <Typography variant="body2" color="textSecondary" sx={{ mt: 1 }}>
                      Based on {stats.totalReviews} reviews
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>

              <Grid item xs={12} md={6}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
                      Response Time
                    </Typography>
                    <Typography variant="h4" sx={{ fontWeight: 700, color: 'info.main' }}>
                      ~2.5 hours
                    </Typography>
                    <Typography variant="body2" color="textSecondary" sx={{ mt: 1 }}>
                      Average time to accept new jobs
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>

              <Grid item xs={12} md={6}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
                      Monthly Growth
                    </Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <TrendingUpIcon sx={{ color: 'success.main' }} />
                      <Typography variant="h4" sx={{ fontWeight: 700, color: 'success.main' }}>
                        +15%
                      </Typography>
                    </Box>
                    <Typography variant="body2" color="textSecondary" sx={{ mt: 1 }}>
                      Jobs completed this month
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          </TabPanel>
        </CardContent>
      </Card>
    </Box>
  );
};

export default PersonnelDashboard;
