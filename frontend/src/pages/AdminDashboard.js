import React, { useState, useEffect } from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Alert,
  CircularProgress,
  Tabs,
  Tab,
  Avatar,
  Badge,
  IconButton,
  Tooltip,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  Divider,
  LinearProgress,
  Rating,
} from '@mui/material';
import {
  Check as CheckIcon,
  Close as CloseIcon,
  Delete as DeleteIcon,
  People as PeopleIcon,
  ShoppingCart as ShoppingCartIcon,
  MonetizationOn as MonetizationOnIcon,
  TrendingUp as TrendingUpIcon,
  Category as CategoryIcon,
  Visibility as VisibilityIcon,
  Block as BlockIcon,
  Restore as RestoreIcon,
  Analytics as AnalyticsIcon,
  Refresh as RefreshIcon,
  Star as StarIcon,
  Schedule as ScheduleIcon,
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

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalOrders: 0,
    totalRevenue: 0,
    pendingPersonnel: 0,
    activeOrders: 0,
    completedOrders: 0,
    totalPersonnel: 0,
    totalCategories: 0,
  });
  const [pendingPersonnel, setPendingPersonnel] = useState([]);
  const [allUsers, setAllUsers] = useState([]);
  const [allOrders, setAllOrders] = useState([]);
  const [categories, setCategories] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [openDialog, setOpenDialog] = useState(false);
  const [newCategory, setNewCategory] = useState({ name: '', description: '' });
  const [selectedTab, setSelectedTab] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState('');

  useEffect(() => {
    loadAdminData();
  }, []);

  const loadAdminData = async () => {
    setLoading(true);
    setError(null);
    try {
      // Load comprehensive stats
      const statsResponse = await api.get('/admin/stats');
      setStats(statsResponse.data || {});

      // Load pending personnel
      const personnelResponse = await api.get('/admin/pending-personnel');
      setPendingPersonnel(personnelResponse.data || []);

      // Load all users
      const usersResponse = await api.get('/admin/users');
      setAllUsers(usersResponse.data || []);

      // Load all orders
      const ordersResponse = await api.get('/admin/orders');
      setAllOrders(ordersResponse.data || []);

      // Load categories
      const categoriesResponse = await api.get('/categories');
      setCategories(categoriesResponse.data || []);

      // Load recent reviews
      const reviewsResponse = await api.get('/admin/reviews');
      setReviews(reviewsResponse.data || []);
    } catch (error) {
      console.error('Error loading admin data:', error);
      setError(error.message || 'Failed to load admin data');
    } finally {
      setLoading(false);
    }
  };

  const handleApprovePersonnel = async (personnelId) => {
    try {
      setError('');
      await api.put(`/admin/personnel/${personnelId}`, { approved: true });
      setSuccess('Personnel approved successfully!');
      setTimeout(() => setSuccess(''), 3000);
      loadAdminData();
    } catch (error) {
      setError('Failed to approve personnel');
    }
  };

  const handleRejectPersonnel = async (personnelId) => {
    try {
      setError('');
      await api.delete(`/admin/personnel/${personnelId}`);
      setSuccess('Personnel rejected successfully!');
      setTimeout(() => setSuccess(''), 3000);
      loadAdminData();
    } catch (error) {
      setError('Failed to reject personnel');
    }
  };

  const handleUserAction = async (userId, action) => {
    try {
      setError('');
      await api.put(`/admin/users/${userId}`, { action });
      setSuccess(`User ${action} successfully!`);
      setTimeout(() => setSuccess(''), 3000);
      loadAdminData();
    } catch (error) {
      setError(`Failed to ${action} user`);
    }
  };

  const handleAddCategory = async () => {
    try {
      setError('');
      if (!newCategory.name.trim()) {
        setError('Category name is required');
        return;
      }

      await api.post('/categories', newCategory);
      setSuccess('Category added successfully!');
      setOpenDialog(false);
      setNewCategory({ name: '', description: '' });
      setTimeout(() => setSuccess(''), 3000);
      loadAdminData();
    } catch (error) {
      setError('Failed to add category');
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

  const getUserRoleColor = (role) => {
    const colors = {
      admin: 'error',
      personnel: 'primary',
      client: 'success',
    };
    return colors[role] || 'default';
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

      {/* Enhanced Stats Overview */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box>
                  <Typography color="textSecondary" variant="body2" sx={{ mb: 0.5 }}>
                    Total Users
                  </Typography>
                  <Typography variant="h4" sx={{ fontWeight: 700, color: 'primary.main' }}>
                    {stats.totalUsers || 0}
                  </Typography>
                </Box>
                <PeopleIcon sx={{ fontSize: 40, opacity: 0.3 }} />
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
                    Active Orders
                  </Typography>
                  <Typography variant="h4" sx={{ fontWeight: 700, color: 'success.main' }}>
                    {stats.activeOrders || 0}
                  </Typography>
                </Box>
                <ShoppingCartIcon sx={{ fontSize: 40, opacity: 0.3 }} />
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
                    Pending Approvals
                  </Typography>
                  <Typography variant="h4" sx={{ fontWeight: 700, color: 'warning.main' }}>
                    {stats.pendingPersonnel || 0}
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
                    Total Revenue
                  </Typography>
                  <Typography variant="h4" sx={{ fontWeight: 700, color: 'info.main' }}>
                    ${stats.totalRevenue || 0}
                  </Typography>
                </Box>
                <MonetizationOnIcon sx={{ fontSize: 40, opacity: 0.3 }} />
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
              <Tab label="Personnel Approvals" />
              <Tab label="User Management" />
              <Tab label="Order Monitoring" />
              <Tab label="Categories" />
              <Tab label="Analytics" />
            </Tabs>
          </Box>

          {/* Personnel Approvals Tab */}
          <TabPanel value={selectedTab} index={0}>
            <Typography variant="h5" sx={{ fontWeight: 600, mb: 3 }}>
              Pending Personnel Approvals ({pendingPersonnel.length})
            </Typography>

            {pendingPersonnel.length > 0 ? (
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow sx={{ backgroundColor: '#f5f5f5' }}>
                      <TableCell>Profile</TableCell>
                      <TableCell>Category</TableCell>
                      <TableCell>Experience</TableCell>
                      <TableCell>Location</TableCell>
                      <TableCell>Applied</TableCell>
                      <TableCell>Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {pendingPersonnel.map((person) => (
                      <TableRow key={person.id} hover>
                        <TableCell>
                          <Box sx={{ display: 'flex', alignItems: 'center' }}>
                            <Avatar sx={{ mr: 2 }}>
                              {person.user?.full_name?.charAt(0)}
                            </Avatar>
                            <Box>
                              <Typography variant="body1" sx={{ fontWeight: 500 }}>
                                {person.user?.full_name}
                              </Typography>
                              <Typography variant="body2" color="textSecondary">
                                {person.user?.email}
                              </Typography>
                            </Box>
                          </Box>
                        </TableCell>
                        <TableCell>{person.category?.name}</TableCell>
                        <TableCell>{person.experience_years} years</TableCell>
                        <TableCell>{person.location}</TableCell>
                        <TableCell>{new Date(person.created_at).toLocaleDateString()}</TableCell>
                        <TableCell>
                          <Tooltip title="Approve">
                            <IconButton
                              color="success"
                              onClick={() => handleApprovePersonnel(person.id)}
                              sx={{ mr: 1 }}
                            >
                              <CheckIcon />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Reject">
                            <IconButton
                              color="error"
                              onClick={() => handleRejectPersonnel(person.id)}
                            >
                              <CloseIcon />
                            </IconButton>
                          </Tooltip>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            ) : (
              <Box sx={{ textAlign: 'center', py: 6 }}>
                <Typography variant="h6" color="textSecondary">
                  No pending approvals
                </Typography>
              </Box>
            )}
          </TabPanel>

          {/* User Management Tab */}
          <TabPanel value={selectedTab} index={1}>
            <Typography variant="h5" sx={{ fontWeight: 600, mb: 3 }}>
              User Management ({allUsers.length})
            </Typography>

            {allUsers.length > 0 ? (
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow sx={{ backgroundColor: '#f5f5f5' }}>
                      <TableCell>User</TableCell>
                      <TableCell>Role</TableCell>
                      <TableCell>Status</TableCell>
                      <TableCell>Joined</TableCell>
                      <TableCell>Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {allUsers.map((user) => (
                      <TableRow key={user.id} hover>
                        <TableCell>
                          <Box sx={{ display: 'flex', alignItems: 'center' }}>
                            <Avatar sx={{ mr: 2 }}>
                              {user.full_name?.charAt(0)}
                            </Avatar>
                            <Box>
                              <Typography variant="body1" sx={{ fontWeight: 500 }}>
                                {user.full_name}
                              </Typography>
                              <Typography variant="body2" color="textSecondary">
                                {user.email}
                              </Typography>
                            </Box>
                          </Box>
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={user.role}
                            color={getUserRoleColor(user.role)}
                            size="small"
                          />
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={user.is_active ? 'Active' : 'Inactive'}
                            color={user.is_active ? 'success' : 'error'}
                            size="small"
                          />
                        </TableCell>
                        <TableCell>{new Date(user.created_at).toLocaleDateString()}</TableCell>
                        <TableCell>
                          {user.is_active ? (
                            <Tooltip title="Deactivate">
                              <IconButton
                                color="warning"
                                onClick={() => handleUserAction(user.id, 'deactivate')}
                              >
                                <BlockIcon />
                              </IconButton>
                            </Tooltip>
                          ) : (
                            <Tooltip title="Reactivate">
                              <IconButton
                                color="success"
                                onClick={() => handleUserAction(user.id, 'activate')}
                              >
                                <RestoreIcon />
                              </IconButton>
                            </Tooltip>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            ) : (
              <Box sx={{ textAlign: 'center', py: 6 }}>
                <Typography variant="h6" color="textSecondary">
                  No users found
                </Typography>
              </Box>
            )}
          </TabPanel>

          {/* Order Monitoring Tab */}
          <TabPanel value={selectedTab} index={2}>
            <Typography variant="h5" sx={{ fontWeight: 600, mb: 3 }}>
              Order Monitoring ({allOrders.length})
            </Typography>

            {allOrders.length > 0 ? (
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow sx={{ backgroundColor: '#f5f5f5' }}>
                      <TableCell>Order ID</TableCell>
                      <TableCell>Client</TableCell>
                      <TableCell>Personnel</TableCell>
                      <TableCell>Category</TableCell>
                      <TableCell>Status</TableCell>
                      <TableCell>Created</TableCell>
                      <TableCell>Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {allOrders.slice(0, 20).map((order) => (
                      <TableRow key={order.id} hover>
                        <TableCell sx={{ fontWeight: 500 }}>#{order.id}</TableCell>
                        <TableCell>{order.client?.full_name}</TableCell>
                        <TableCell>{order.personnel?.user?.full_name || 'Unassigned'}</TableCell>
                        <TableCell>{order.category?.name}</TableCell>
                        <TableCell>
                          <Chip
                            label={order.status.replace('_', ' ')}
                            color={getStatusColor(order.status)}
                            size="small"
                          />
                        </TableCell>
                        <TableCell>{new Date(order.created_at).toLocaleDateString()}</TableCell>
                        <TableCell>
                          <Tooltip title="View Details">
                            <IconButton color="primary">
                              <VisibilityIcon />
                            </IconButton>
                          </Tooltip>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            ) : (
              <Box sx={{ textAlign: 'center', py: 6 }}>
                <Typography variant="h6" color="textSecondary">
                  No orders found
                </Typography>
              </Box>
            )}
          </TabPanel>

          {/* Categories Tab */}
          <TabPanel value={selectedTab} index={3}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
              <Typography variant="h5" sx={{ fontWeight: 600 }}>
                Service Categories ({categories.length})
              </Typography>
              <Button
                variant="contained"
                color="primary"
                startIcon={<CategoryIcon />}
                onClick={() => setOpenDialog(true)}
              >
                Add Category
              </Button>
            </Box>

            <Grid container spacing={2}>
              {categories.map((cat) => (
                <Grid item xs={12} sm={6} md={4} key={cat.id}>
                  <Card variant="outlined">
                    <CardContent>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <Box>
                          <Typography variant="h6" sx={{ fontWeight: 600, mb: 1 }}>
                            {cat.name}
                          </Typography>
                          <Typography variant="body2" color="textSecondary">
                            {cat.description}
                          </Typography>
                        </Box>
                        <Chip
                          label={`${cat.personnel_count || 0} providers`}
                          size="small"
                          color="primary"
                        />
                      </Box>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          </TabPanel>

          {/* Analytics Tab */}
          <TabPanel value={selectedTab} index={4}>
            <Typography variant="h5" sx={{ fontWeight: 600, mb: 3 }}>
              System Analytics
            </Typography>

            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
                      Order Status Distribution
                    </Typography>
                    <Box sx={{ mb: 2 }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                        <Typography variant="body2">Completed</Typography>
                        <Typography variant="body2">{stats.completedOrders || 0}</Typography>
                      </Box>
                      <LinearProgress
                        variant="determinate"
                        value={allOrders.length > 0 ? ((stats.completedOrders || 0) / allOrders.length) * 100 : 0}
                        sx={{ height: 8, borderRadius: 4 }}
                      />
                    </Box>
                    <Box sx={{ mb: 2 }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                        <Typography variant="body2">Active</Typography>
                        <Typography variant="body2">{stats.activeOrders || 0}</Typography>
                      </Box>
                      <LinearProgress
                        variant="determinate"
                        value={allOrders.length > 0 ? ((stats.activeOrders || 0) / allOrders.length) * 100 : 0}
                        color="warning"
                        sx={{ height: 8, borderRadius: 4 }}
                      />
                    </Box>
                  </CardContent>
                </Card>
              </Grid>

              <Grid item xs={12} md={6}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
                      Recent Reviews
                    </Typography>
                    <List>
                      {reviews.slice(0, 5).map((review, index) => (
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
                                    by {review.client?.full_name}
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
                          {index < reviews.slice(0, 5).length - 1 && <Divider />}
                        </React.Fragment>
                      ))}
                    </List>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          </TabPanel>
        </CardContent>
      </Card>

      {/* Add Category Dialog */}
      <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Add New Service Category</DialogTitle>
        <DialogContent sx={{ pt: 2 }}>
          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}

          <TextField
            fullWidth
            label="Category Name *"
            margin="normal"
            value={newCategory.name}
            onChange={(e) => setNewCategory({ ...newCategory, name: e.target.value })}
            placeholder="e.g., Plumbing, Electrical, Cleaning"
          />

          <TextField
            fullWidth
            label="Description"
            multiline
            rows={3}
            margin="normal"
            value={newCategory.description}
            onChange={(e) => setNewCategory({ ...newCategory, description: e.target.value })}
            placeholder="Describe this service category..."
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDialog(false)}>Cancel</Button>
          <Button onClick={handleAddCategory} variant="contained" color="primary">
            Add Category
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default AdminDashboard;