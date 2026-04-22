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
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Tabs,
  Tab,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  Divider,
  IconButton,
  Tooltip,
} from '@mui/material';
import {
  Add as AddIcon,
  Search as SearchIcon,
  Star as StarIcon,
  Schedule as ScheduleIcon,
  CheckCircle as CheckCircleIcon,
  Favorite as FavoriteIcon,
  FavoriteBorder as FavoriteBorderIcon,
  History as HistoryIcon,
  TrendingUp as TrendingUpIcon,
  Person as PersonIcon,
  Refresh as RefreshIcon,
  ShoppingCart as ShoppingCartIcon,
} from '@mui/icons-material';
import api from '../services/api';
const ClientDashboard = () => {
  const { user } = useAuth();

function TabPanel(props) {
  const { children, value, index, ...other } = props;
  return (
    <div role="tabpanel" hidden={value !== index} {...other}>
      {value === index && <Box sx={{ pt: 3 }}>{children}</Box>}
    </div>
  );
}

const ClientDashboard = () => {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [personnel, setPersonnel] = useState([]);
  const [categories, setCategories] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedTab, setSelectedTab] = useState(0);
  const [stats, setStats] = useState({
    activeOrders: 0,
    completedOrders: 0,
    totalSpent: 0,
    averageRating: 0,
    favoritePersonnel: 0,
    totalReviews: 0,
  });
  const [openDialog, setOpenDialog] = useState(false);
  const [filterStatus, setFilterStatus] = useState('all');
  const [formData, setFormData] = useState({
    category_id: '',
    description: '',
    scheduled_date: '',
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      setLoading(true);
      setError('');

      // Load orders with reviews
      const ordersResponse = await api.get('/orders');
      const ordersData = ordersResponse.data || [];
      setOrders(ordersData);

      // Load categories
      const categoriesResponse = await api.get('/categories');
      setCategories(categoriesResponse.data || []);

      // Load featured personnel
      const personnelResponse = await api.get('/personnel/search');
      setPersonnel(personnelResponse.data ? personnelResponse.data.slice(0, 6) : []);

      // Load user's reviews
      const reviewsResponse = await api.get('/reviews');
      setReviews(reviewsResponse.data || []);

      // Calculate comprehensive stats
      const completedOrders = ordersData.filter((o) => o.status === 'completed');
      const activeOrders = ordersData.filter((o) => ['pending', 'accepted', 'in_progress'].includes(o.status));
      const totalSpent = completedOrders.length * 50; // Placeholder calculation
      const avgRating = reviewsResponse.data?.length > 0
        ? reviewsResponse.data.reduce((sum, r) => sum + r.rating, 0) / reviewsResponse.data.length
        : 0;

      setStats({
        activeOrders: activeOrders.length,
        completedOrders: completedOrders.length,
        totalSpent,
        averageRating: avgRating,
        favoritePersonnel: favorites.length,
        totalReviews: reviewsResponse.data?.length || 0,
      });
    } catch (err) {
      console.error('Error loading dashboard:', err);
      setError('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateOrder = async () => {
    try {
      setError('');
      if (!formData.category_id || !formData.description.trim()) {
        setError('Please fill in all required fields');
        return;
      }

      await api.post('/orders', formData);
      setSuccess('Order created successfully!');
      setOpenDialog(false);
      setFormData({ category_id: '', description: '', scheduled_date: '' });
      setTimeout(() => setSuccess(''), 3000);
      loadDashboard();
    } catch (err) {
      setError(err.response?.data?.error || 'Error creating order');
    }
  };

  const toggleFavorite = async (personnelId) => {
    try {
      // This would be implemented when favorites API is added
      // For now, just toggle locally
      setFavorites(prev =>
        prev.includes(personnelId)
          ? prev.filter(id => id !== personnelId)
          : [...prev, personnelId]
      );
    } catch (err) {
      console.error('Error updating favorites:', err);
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

  const filteredOrders =
    filterStatus === 'all'
      ? orders
      : orders.filter((o) => o.status === filterStatus);

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ py: 4 }}>
      {/* Enhanced Header */}
      <Box sx={{ mb: 5, textAlign: 'center' }}>
        <Typography
          variant="h2"
          sx={{
            mb: 2,
            fontWeight: 800,
            background: 'linear-gradient(45deg, #667eea, #764ba2)',
            backgroundClip: 'text',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}
        >
          Welcome Back, {user?.full_name?.split(' ')[0] || 'Professional'}! 👋
        </Typography>
        <Typography
          variant="h5"
          color="text.secondary"
          sx={{ mb: 3, fontWeight: 400 }}
        >
          Find and book professional services quickly and easily
        </Typography>

        {/* Quick Action Buttons */}
        <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', flexWrap: 'wrap' }}>
          <Button
            variant="contained"
            size="large"
            startIcon={<AddIcon />}
            onClick={() => setOpenDialog(true)}
            sx={{
              px: 4,
              py: 1.5,
              borderRadius: 3,
              fontSize: '1.1rem',
              fontWeight: 600,
              background: 'linear-gradient(45deg, #667eea, #764ba2)',
              boxShadow: '0 4px 15px rgba(102, 126, 234, 0.3)',
              '&:hover': {
                background: 'linear-gradient(45deg, #5a6fd8, #6a4190)',
                boxShadow: '0 6px 20px rgba(102, 126, 234, 0.4)',
                transform: 'translateY(-2px)',
              },
              transition: 'all 0.3s ease',
            }}
          >
            Create New Order
          </Button>
          <Button
            variant="outlined"
            size="large"
            startIcon={<SearchIcon />}
            onClick={() => navigate('/personnel-search')}
            sx={{
              px: 4,
              py: 1.5,
              borderRadius: 3,
              fontSize: '1.1rem',
              fontWeight: 600,
              borderColor: 'primary.main',
              color: 'primary.main',
              '&:hover': {
                borderColor: 'primary.dark',
                backgroundColor: 'rgba(102, 126, 234, 0.08)',
                transform: 'translateY(-2px)',
              },
              transition: 'all 0.3s ease',
            }}
          >
            Find Professionals
          </Button>
        </Box>
      </Box>

      {/* Success Alert */}
      {success && (
        <Alert
          severity="success"
          onClose={() => setSuccess('')}
          sx={{
            mb: 4,
            borderRadius: 2,
            boxShadow: '0 4px 12px rgba(76, 175, 80, 0.2)',
          }}
        >
          {success}
        </Alert>
      )}

      {/* Enhanced Stats Overview */}
      <Grid container spacing={3} sx={{ mb: 5 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card
            sx={{
              borderRadius: 3,
              boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
              transition: 'transform 0.3s ease, box-shadow 0.3s ease',
              '&:hover': {
                transform: 'translateY(-4px)',
                boxShadow: '0 8px 30px rgba(0,0,0,0.12)',
              },
            }}
          >
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box>
                  <Typography color="text.secondary" variant="body2" sx={{ mb: 1, fontWeight: 500 }}>
                    Active Orders
                  </Typography>
                  <Typography
                    variant="h3"
                    sx={{
                      fontWeight: 800,
                      color: 'primary.main',
                      mb: 0.5,
                    }}
                  >
                    {stats.activeOrders}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    In progress
                  </Typography>
                </Box>
                <Box
                  sx={{
                    backgroundColor: 'primary.main',
                    borderRadius: '50%',
                    p: 2,
                    opacity: 0.1,
                  }}
                >
                  <ScheduleIcon sx={{ fontSize: 32, color: 'primary.main' }} />
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card
            sx={{
              borderRadius: 3,
              boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
              transition: 'transform 0.3s ease, box-shadow 0.3s ease',
              '&:hover': {
                transform: 'translateY(-4px)',
                boxShadow: '0 8px 30px rgba(0,0,0,0.12)',
              },
            }}
          >
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box>
                  <Typography color="text.secondary" variant="body2" sx={{ mb: 1, fontWeight: 500 }}>
                    Completed
                  </Typography>
                  <Typography
                    variant="h3"
                    sx={{
                      fontWeight: 800,
                      color: 'success.main',
                      mb: 0.5,
                    }}
                  >
                    {stats.completedOrders}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Successfully done
                  </Typography>
                </Box>
                <Box
                  sx={{
                    backgroundColor: 'success.main',
                    borderRadius: '50%',
                    p: 2,
                    opacity: 0.1,
                  }}
                >
                  <CheckCircleIcon sx={{ fontSize: 32, color: 'success.main' }} />
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card
            sx={{
              borderRadius: 3,
              boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
              transition: 'transform 0.3s ease, box-shadow 0.3s ease',
              '&:hover': {
                transform: 'translateY(-4px)',
                boxShadow: '0 8px 30px rgba(0,0,0,0.12)',
              },
            }}
          >
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box>
                  <Typography color="text.secondary" variant="body2" sx={{ mb: 1, fontWeight: 500 }}>
                    Your Rating
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 0.5 }}>
                    <Typography
                      variant="h3"
                      sx={{
                        fontWeight: 800,
                        color: 'warning.main',
                        mr: 1,
                      }}
                    >
                      {stats.averageRating.toFixed(1)}
                    </Typography>
                    <StarIcon sx={{ color: 'warning.main', fontSize: 24 }} />
                  </Box>
                  <Typography variant="caption" color="text.secondary">
                    Based on {stats.totalReviews} reviews
                  </Typography>
                </Box>
                <Box
                  sx={{
                    backgroundColor: 'warning.main',
                    borderRadius: '50%',
                    p: 2,
                    opacity: 0.1,
                  }}
                >
                  <TrendingUpIcon sx={{ fontSize: 32, color: 'warning.main' }} />
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card
            sx={{
              borderRadius: 3,
              boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
              transition: 'transform 0.3s ease, box-shadow 0.3s ease',
              '&:hover': {
                transform: 'translateY(-4px)',
                boxShadow: '0 8px 30px rgba(0,0,0,0.12)',
              },
            }}
          >
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box>
                  <Typography color="text.secondary" variant="body2" sx={{ mb: 1, fontWeight: 500 }}>
                    Total Spent
                  </Typography>
                  <Typography
                    variant="h3"
                    sx={{
                      fontWeight: 800,
                      color: 'info.main',
                      mb: 0.5,
                    }}
                  >
                    ${stats.totalSpent.toFixed(2)}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Lifetime value
                  </Typography>
                </Box>
                <Box
                  sx={{
                    backgroundColor: 'info.main',
                    borderRadius: '50%',
                    p: 2,
                    opacity: 0.1,
                  }}
                >
                  <HistoryIcon sx={{ fontSize: 32, color: 'info.main' }} />
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
          onClick={() => navigate('/personnel')}
          size="large"
        <Box>
        <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', mb: 4 }}>
  <Button
    variant="contained"
    onClick={() => navigate('/personnel')}
    size="large"
  >
    Browse All Professionals
  </Button>

  <Button
    variant="outlined"
    color="secondary"
    startIcon={<PersonIcon />}
    onClick={() => navigate('/profile')}
    size="large"
  >
    Update Profile
  </Button>
</Box>
      </Box>

      {/* Tabbed Content */}
      <Card>
        <CardContent>
          <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 2 }}>
            <Tabs value={selectedTab} onChange={(e, val) => setSelectedTab(val)}>
              <Tab label="My Orders" />
              <Tab label="Recent Reviews" />
              <Tab label="Favorite Personnel" />
            </Tabs>
          </Box>

          {/* Orders Tab */}
          <TabPanel value={selectedTab} index={0}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
              <Box>
                <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>
                  Your Orders
                </Typography>
                <Typography variant="body1" color="text.secondary">
                  {filteredOrders.length} of {orders.length} orders
                </Typography>
              </Box>
              <FormControl sx={{ minWidth: 180 }}>
                <InputLabel size="small">Filter by Status</InputLabel>
                <Select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  label="Filter by Status"
                  size="small"
                  sx={{ borderRadius: 2 }}
                >
                  <MenuItem value="all">All Orders ({orders.length})</MenuItem>
                  <MenuItem value="pending">Pending</MenuItem>
                  <MenuItem value="accepted">Accepted</MenuItem>
                  <MenuItem value="in_progress">In Progress</MenuItem>
                  <MenuItem value="completed">Completed</MenuItem>
                  <MenuItem value="cancelled">Cancelled</MenuItem>
                </Select>
              </FormControl>
            </Box>

            {filteredOrders && filteredOrders.length > 0 ? (
              <Grid container spacing={3}>
                {filteredOrders.map((order) => (
                  <Grid item xs={12} sm={6} lg={4} key={order.id}>
                    <Card
                      sx={{
                        height: '100%',
                        display: 'flex',
                        flexDirection: 'column',
                        cursor: 'pointer',
                        borderRadius: 3,
                        boxShadow: '0 2px 12px rgba(0,0,0,0.08)',
                        transition: 'all 0.3s ease',
                        border: '1px solid rgba(0,0,0,0.06)',
                        '&:hover': {
                          boxShadow: '0 8px 25px rgba(0,0,0,0.15)',
                          transform: 'translateY(-4px)',
                          borderColor: 'primary.main',
                        },
                      }}
                      onClick={() => navigate(`/orders/${order.id}`)}
                    >
                      <CardContent sx={{ flexGrow: 1, p: 3 }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                          <Chip
                            label={order.status.replace('_', ' ').toUpperCase()}
                            color={getStatusColor(order.status)}
                            size="small"
                            sx={{
                              fontWeight: 600,
                              fontSize: '0.7rem',
                              borderRadius: 1,
                            }}
                          />
                          <Typography
                            variant="caption"
                            color="text.secondary"
                            sx={{ fontWeight: 500 }}
                          >
                            #{order.id}
                          </Typography>
                        </Box>

                        <Typography
                          variant="h6"
                          sx={{
                            mb: 2,
                            fontWeight: 700,
                            color: 'text.primary',
                            lineHeight: 1.3,
                          }}
                        >
                          {order.category?.name || 'Professional Service'}
                        </Typography>

                        <Typography
                          variant="body2"
                          color="text.secondary"
                          sx={{
                            mb: 3,
                            display: '-webkit-box',
                            WebkitLineClamp: 3,
                            WebkitBoxOrient: 'vertical',
                            overflow: 'hidden',
                            lineHeight: 1.5,
                          }}
                        >
                          {order.description}
                        </Typography>

                        {order.personnel && (
                          <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                            <Avatar
                              sx={{
                                width: 32,
                                height: 32,
                                mr: 1.5,
                                bgcolor: 'primary.main',
                                fontSize: '0.9rem',
                                fontWeight: 600,
                              }}
                            >
                              {order.personnel.user?.full_name?.charAt(0).toUpperCase()}
                            </Avatar>
                            <Box>
                              <Typography variant="body2" sx={{ fontWeight: 600 }}>
                                {order.personnel.user?.full_name}
                              </Typography>
                              <Typography variant="caption" color="text.secondary">
                                Service Provider
                              </Typography>
                            </Box>
                          </Box>
                        )}

                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 'auto' }}>
                          <Typography variant="caption" color="text.secondary">
                            {new Date(order.created_at).toLocaleDateString('en-US', {
                              month: 'short',
                              day: 'numeric',
                              year: 'numeric',
                            })}
                          </Typography>
                          <Button
                            size="small"
                            variant="outlined"
                            sx={{
                              borderRadius: 2,
                              textTransform: 'none',
                              fontSize: '0.8rem',
                            }}
                          >
                            View Details
                          </Button>
                        </Box>
                      </CardContent>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            ) : (
              <Box
                sx={{
                  textAlign: 'center',
                  py: 8,
                  px: 3,
                  backgroundColor: 'grey.50',
                  borderRadius: 3,
                  border: '2px dashed',
                  borderColor: 'grey.300',
                }}
              >
                <Box sx={{ mb: 3 }}>
                  <ShoppingCartIcon sx={{ fontSize: 64, color: 'grey.400', mb: 2 }} />
                  <Typography variant="h5" color="text.secondary" sx={{ mb: 1, fontWeight: 600 }}>
                    No orders found
                  </Typography>
                  <Typography variant="body1" color="text.secondary">
                    {filterStatus === 'all'
                      ? "You haven't created any orders yet. Start by creating your first service request!"
                      : `No ${filterStatus.replace('_', ' ')} orders found. Try changing your filter.`
                    }
                  </Typography>
                </Box>
                <Button
                  variant="contained"
                  size="large"
                  startIcon={<AddIcon />}
                  onClick={() => setOpenDialog(true)}
                  sx={{
                    borderRadius: 3,
                    px: 4,
                    py: 1.5,
                    fontSize: '1.1rem',
                    fontWeight: 600,
                    background: 'linear-gradient(45deg, #667eea, #764ba2)',
                    boxShadow: '0 4px 15px rgba(102, 126, 234, 0.3)',
                    '&:hover': {
                      background: 'linear-gradient(45deg, #5a6fd8, #6a4190)',
                      boxShadow: '0 6px 20px rgba(102, 126, 234, 0.4)',
                    },
                  }}
                >
                  Create Your First Order
                </Button>
              </Box>
            )}
          </TabPanel>

          {/* Reviews Tab */}
          <TabPanel value={selectedTab} index={1}>
            <Typography variant="h5" sx={{ fontWeight: 600, mb: 3 }}>
              Your Reviews ({reviews.length})
            </Typography>

            {reviews && reviews.length > 0 ? (
              <List>
                {reviews.map((review, index) => (
                  <React.Fragment key={review.id}>
                    <ListItem alignItems="flex-start">
                      <ListItemAvatar>
                        <Avatar sx={{ bgcolor: 'primary.main' }}>
                          <StarIcon />
                        </Avatar>
                      </ListItemAvatar>
                      <ListItemText
                        primary={
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Rating value={review.rating} readOnly size="small" />
                            <Typography variant="body2" color="textSecondary">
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
                  No reviews yet. Complete an order to leave a review!
                </Typography>
              </Box>
            )}
          </TabPanel>

          {/* Favorites Tab */}
          <TabPanel value={selectedTab} index={2}>
            <Typography variant="h5" sx={{ fontWeight: 600, mb: 3 }}>
              Favorite Personnel ({favorites.length})
            </Typography>

            {favorites && favorites.length > 0 ? (
              <Grid container spacing={2}>
                {personnel.filter(p => favorites.includes(p.id)).map((person) => (
                  <Grid item xs={12} sm={6} md={4} key={person.id}>
                    <Card>
                      <CardContent>
                        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
                          <Box sx={{ display: 'flex', alignItems: 'center' }}>
                            <Avatar sx={{ mr: 2 }}>
                              {person.user?.full_name?.charAt(0)}
                            </Avatar>
                            <Box>
                              <Typography variant="h6">{person.user?.full_name}</Typography>
                              <Typography variant="body2" color="textSecondary">
                                {person.category?.name}
                              </Typography>
                            </Box>
                          </Box>
                          <IconButton onClick={() => toggleFavorite(person.id)}>
                            <FavoriteIcon color="error" />
                          </IconButton>
                        </Box>

                        <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                          <Rating value={person.rating || 0} readOnly size="small" />
                          <Typography variant="body2" sx={{ ml: 1 }}>
                            ({person.reviews_count || 0})
                          </Typography>
                        </Box>

                        <Button
                          variant="outlined"
                          size="small"
                          onClick={() => navigate(`/personnel/${person.id}`)}
                          sx={{ mt: 1 }}
                        >
                          View Profile
                        </Button>
                      </CardContent>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            ) : (
              <Box sx={{ textAlign: 'center', py: 4 }}>
                <Typography variant="h6" color="textSecondary" sx={{ mb: 2 }}>
                  No favorite personnel yet
                </Typography>
                <Button
                  variant="contained"
                  startIcon={<SearchIcon />}
                  onClick={() => navigate('/personnel')}
                >
                  Browse Professionals
                </Button>
              </Box>
            )}
          </TabPanel>
        </CardContent>
      </Card>

      {/* Create Order Dialog */}
      <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Create New Order</DialogTitle>
        <DialogContent>
          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

          <FormControl fullWidth sx={{ mt: 2, mb: 2 }}>
            <InputLabel>Service Category *</InputLabel>
            <Select
              value={formData.category_id}
              onChange={(e) => setFormData({ ...formData, category_id: e.target.value })}
              label="Service Category"
            >
              {categories.map((category) => (
                <MenuItem key={category.id} value={category.id}>
                  {category.name}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <TextField
            fullWidth
            label="Service Description *"
            multiline
            rows={4}
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            sx={{ mb: 2 }}
            placeholder="Describe the service you need..."
          />

          <TextField
            fullWidth
            label="Preferred Date & Time"
            type="datetime-local"
            value={formData.scheduled_date}
            onChange={(e) => setFormData({ ...formData, scheduled_date: e.target.value })}
            InputLabelProps={{ shrink: true }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDialog(false)}>Cancel</Button>
          <Button onClick={handleCreateOrder} variant="contained">
            Create Order
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )}};
export default ClientDashboard;