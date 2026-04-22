import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Chip,
  Avatar,
  Rating,
  Divider,
  Grid,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
  Timeline,
  TimelineItem,
  TimelineSeparator,
  TimelineConnector,
  TimelineContent,
  TimelineDot,
  Stepper,
  Step,
  StepLabel,
  CircularProgress,
} from '@mui/material';
import {
  Check as CheckIcon,
  Info as InfoIcon,
  Star as StarIcon,
  Group as GroupIcon,
  CalendarToday as CalendarTodayIcon,
  Phone as PhoneIcon,
  MessageOutlined as MessageIcon,
} from '@mui/icons-material';
import api from '../services/api';

const OrderDetail = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [openReviewDialog, setOpenReviewDialog] = useState(false);
  const [reviewData, setReviewData] = useState({
    rating: 5,
    comment: '',
  });
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');

  useEffect(() => {
    loadOrderDetails();
  }, [id]);

  const loadOrderDetails = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/orders/${id}`);
      setOrder(response.data);
    } catch (error) {
      console.error('Error loading order:', error);
    } finally {
      setLoading(false);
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

  const getStatusStep = (status) => {
    const steps = {
      pending: 0,
      accepted: 1,
      in_progress: 2,
      completed: 3,
    };
    return steps[status] || 0;
  };

  const handleStatusUpdate = async (newStatus) => {
    try {
      await api.put(`/orders/${id}`, { status: newStatus });
      loadOrderDetails();
    } catch (error) {
      console.error('Error updating order:', error);
    }
  };

  const handleSubmitReview = async () => {
    try {
      await api.post('/reviews', {
        order_id: id,
        rating: reviewData.rating,
        comment: reviewData.comment,
      });
      setOpenReviewDialog(false);
      loadOrderDetails();
    } catch (error) {
      console.error('Error submitting review:', error);
    }
  };

  const handleSendMessage = async () => {
    if (!newMessage.trim()) return;
    try {
      // This would call a messaging endpoint when implemented
      setMessages([...messages, { id: Date.now(), sender: user.id, content: newMessage }]);
      setNewMessage('');
    } catch (error) {
      console.error('Error sending message:', error);
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
        <CircularProgress />
      </Box>
    );
  }

  if (!order) {
    return (
      <Box sx={{ py: 4 }}>
        <Alert severity="error">Order not found</Alert>
      </Box>
    );
  }

  const isClient = user?.role === 'client';
  const isPersonnel = user?.role === 'personnel';

  return (
    <Box sx={{ py: 4 }}>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h3" sx={{ fontWeight: 700 }}>
            Order #{order.id}
          </Typography>
          <Chip
            label={order.status}
            color={getStatusColor(order.status)}
            size="large"
            sx={{ fontSize: '0.95rem', height: '40px' }}
          />
        </Box>
        <Typography variant="body1" color="textSecondary">
          {order.category} • Created {new Date(order.created_at).toLocaleDateString()}
        </Typography>
      </Box>

      <Grid container spacing={3}>
        {/* Main Content */}
        <Grid item xs={12} md={8}>
          {/* Status Timeline */}
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Typography variant="h6" sx={{ fontWeight: 600, mb: 3 }}>
                Order Progress
              </Typography>
              <Stepper activeStep={getStatusStep(order.status)}>
                <Step>
                  <StepLabel>Pending</StepLabel>
                </Step>
                <Step>
                  <StepLabel>Accepted</StepLabel>
                </Step>
                <Step>
                  <StepLabel>In Progress</StepLabel>
                </Step>
                <Step>
                  <StepLabel>Completed</StepLabel>
                </Step>
              </Stepper>
            </CardContent>
          </Card>

          {/* Order Details */}
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
                Order Details
              </Typography>
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <Typography color="textSecondary" variant="body2">
                    Service Category
                  </Typography>
                  <Typography variant="body1" sx={{ fontWeight: 500 }}>
                    {order.category}
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography color="textSecondary" variant="body2">
                    Scheduled Date
                  </Typography>
                  <Typography variant="body1" sx={{ fontWeight: 500 }}>
                    {order.scheduled_date
                      ? new Date(order.scheduled_date).toLocaleDateString()
                      : 'Not scheduled'}
                  </Typography>
                </Grid>
                <Grid item xs={12}>
                  <Typography color="textSecondary" variant="body2">
                    Description
                  </Typography>
                  <Typography variant="body1" sx={{ mt: 1 }}>
                    {order.description}
                  </Typography>
                </Grid>
              </Grid>
            </CardContent>
          </Card>

          {/* Messages Section */}
          <Card>
            <CardContent>
              <Typography variant="h6" sx={{ fontWeight: 600, mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
                <MessageIcon /> Messages
              </Typography>
              <Box sx={{ maxHeight: '300px', overflowY: 'auto', mb: 2 }}>
                {messages.length > 0 ? (
                  messages.map((msg) => (
                    <Box
                      key={msg.id}
                      sx={{
                        mb: 2,
                        p: 1.5,
                        bgcolor: msg.sender === user.id ? '#e3f2fd' : '#f5f5f5',
                        borderRadius: 1,
                      }}
                    >
                      <Typography variant="body2">{msg.content}</Typography>
                    </Box>
                  ))
                ) : (
                  <Typography color="textSecondary" variant="body2">
                    No messages yet
                  </Typography>
                )}
              </Box>
              <Box sx={{ display: 'flex', gap: 1 }}>
                <TextField
                  fullWidth
                  size="small"
                  placeholder="Type a message..."
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                />
                <Button
                  variant="contained"
                  color="primary"
                  onClick={handleSendMessage}
                  sx={{ minWidth: 'auto', px: 2 }}
                >
                  Send
                </Button>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Sidebar */}
        <Grid item xs={12} md={4}>
          {/* Client Info */}
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
                Client Information
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <Avatar sx={{ mr: 2, bgcolor: 'primary.main' }}>
                  {order.client_name?.charAt(0).toUpperCase()}
                </Avatar>
                <Box>
                  <Typography variant="body1" sx={{ fontWeight: 500 }}>
                    {order.client_name}
                  </Typography>
                  <Typography variant="caption" color="textSecondary">
                    {order.client_email}
                  </Typography>
                </Box>
              </Box>
              {order.client_phone && (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                  <PhoneIcon sx={{ fontSize: '1.2rem' }} />
                  <Typography variant="body2">{order.client_phone}</Typography>
                </Box>
              )}
            </CardContent>
          </Card>

          {/* Personnel Info */}
          {order.personnel_id && (
            <Card sx={{ mb: 3 }}>
              <CardContent>
                <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
                  Service Provider
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <Avatar sx={{ mr: 2, bgcolor: 'success.main' }}>
                    {order.personnel_name?.charAt(0).toUpperCase()}
                  </Avatar>
                  <Box>
                    <Typography variant="body1" sx={{ fontWeight: 500 }}>
                      {order.personnel_name}
                    </Typography>
                    <Rating value={order.personnel_rating || 4} readOnly size="small" sx={{ mt: 0.5 }} />
                  </Box>
                </Box>
                {order.personnel_phone && (
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                    <PhoneIcon sx={{ fontSize: '1.2rem' }} />
                    <Typography variant="body2">{order.personnel_phone}</Typography>
                  </Box>
                )}
              </CardContent>
            </Card>
          )}

          {/* Action Buttons */}
          <Card>
            <CardContent>
              {order.status === 'pending' && isPersonnel && (
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                  <Button
                    fullWidth
                    variant="contained"
                    color="success"
                    startIcon={<CheckIcon />}
                    onClick={() => handleStatusUpdate('accepted')}
                  >
                    Accept Order
                  </Button>
                  <Button
                    fullWidth
                    variant="outlined"
                    color="error"
                    onClick={() => handleStatusUpdate('cancelled')}
                  >
                    Decline
                  </Button>
                </Box>
              )}

              {order.status === 'accepted' && isPersonnel && (
                <Button
                  fullWidth
                  variant="contained"
                  color="primary"
                  onClick={() => handleStatusUpdate('in_progress')}
                >
                  Start Work
                </Button>
              )}

              {order.status === 'in_progress' && isPersonnel && (
                <Button
                  fullWidth
                  variant="contained"
                  color="success"
                  onClick={() => handleStatusUpdate('completed')}
                >
                  Complete Order
                </Button>
              )}

              {order.status === 'completed' && isClient && !order.reviewed && (
                <Button
                  fullWidth
                  variant="contained"
                  color="primary"
                  startIcon={<StarIcon />}
                  onClick={() => setOpenReviewDialog(true)}
                >
                  Leave Review
                </Button>
              )}

              {order.status === 'completed' && order.reviewed && (
                <Alert severity="success" icon={<CheckIcon />}>
                  You've reviewed this order
                </Alert>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Review Dialog */}
      <Dialog open={openReviewDialog} onClose={() => setOpenReviewDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Leave a Review</DialogTitle>
        <DialogContent sx={{ pt: 2 }}>
          <Typography variant="body2" color="textSecondary" sx={{ mb: 2 }}>
            How would you rate this service?
          </Typography>
          <Box sx={{ display: 'flex', gap: 1, mb: 3 }}>
            <Rating
              size="large"
              value={reviewData.rating}
              onChange={(e, value) => setReviewData({ ...reviewData, rating: value })}
            />
          </Box>
          <TextField
            fullWidth
            multiline
            rows={4}
            label="Your Review"
            placeholder="Share your experience with this service provider..."
            value={reviewData.comment}
            onChange={(e) => setReviewData({ ...reviewData, comment: e.target.value })}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenReviewDialog(false)}>Cancel</Button>
          <Button variant="contained" color="primary" onClick={handleSubmitReview}>
            Submit Review
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default OrderDetail;
