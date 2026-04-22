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
} from '@mui/material';
import {
  Check as CheckIcon,
  Close as CloseIcon,
  Delete as DeleteIcon,
} from '@mui/icons-material';
import api from '../services/api';

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalOrders: 0,
    totalRevenue: 0,
    pendingPersonnel: 0,
  });
  const [pendingPersonnel, setPendingPersonnel] = useState([]);
  const [categories, setCategories] = useState([]);
  const [openDialog, setOpenDialog] = useState(false);
  const [newCategory, setNewCategory] = useState({ name: '', description: '' });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadAdminData();
  }, []);

  const loadAdminData = async () => {
    setLoading(true);
    setError(null);
    try {
      console.log('Fetching admin stats...');
      const statsResponse = await api.get('/admin/stats');
      console.log('Stats response:', statsResponse.data);
      setStats(statsResponse.data);

      console.log('Fetching pending personnel...');
      const personnelResponse = await api.get('/admin/pending-personnel');
      console.log('Personnel response:', personnelResponse.data);
      setPendingPersonnel(personnelResponse.data || []);

      console.log('Fetching categories...');
      const categoriesResponse = await api.get('/categories');
      console.log('Categories response:', categoriesResponse.data);
      setCategories(categoriesResponse.data || []);
    } catch (error) {
      console.error('Error loading admin data:', error);
      setError(error.message || 'Failed to load admin data');
    } finally {
      setLoading(false);
    }
  };

  const handleApprovePersonnel = async (personnelId) => {
    try {
      await api.put(`/admin/personnel/${personnelId}`, { approved: true });
      loadAdminData();
    } catch (error) {
      console.error('Error approving personnel:', error);
    }
  };

  const handleRejectPersonnel = async (personnelId) => {
    try {
      await api.delete(`/admin/personnel/${personnelId}`);
      loadAdminData();
    } catch (error) {
      console.error('Error rejecting personnel:', error);
    }
  };

  const handleAddCategory = async () => {
    try {
      await api.post('/categories', newCategory);
      setOpenDialog(false);
      setNewCategory({ name: '', description: '' });
      loadAdminData();
    } catch (error) {
      console.error('Error adding category:', error);
    }
  };

  return (
    <Box sx={{ py: 4 }}>
      {/* Error Alert */}
      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {/* Stats Overview */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {[
          { label: 'Total Users', value: stats.totalUsers, color: 'primary' },
          { label: 'Total Orders', value: stats.totalOrders, color: 'success' },
          { label: 'Pending Approvals', value: stats.pendingPersonnel, color: 'warning' },
          { label: 'Revenue', value: `$${stats.totalRevenue}`, color: 'info' },
        ].map((stat, index) => (
          <Grid item xs={12} sm={6} md={3} key={index}>
            <Card>
              <CardContent>
                <Typography color="textSecondary" gutterBottom>
                  {stat.label}
                </Typography>
                <Typography variant="h4" sx={{ fontWeight: 700, color: `${stat.color}.main` }}>
                  {stat.value}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Categories Section */}
      <Card sx={{ mb: 4 }}>
        <CardContent>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Typography variant="h5" sx={{ fontWeight: 600 }}>
              Service Categories
            </Typography>
            <Button
              variant="contained"
              color="primary"
              onClick={() => setOpenDialog(true)}
            >
              + Add Category
            </Button>
          </Box>

          <Grid container spacing={2}>
            {categories.map((cat) => (
              <Grid item xs={12} sm={6} md={4} key={cat.id}>
                <Card variant="outlined">
                  <CardContent>
                    <Typography variant="h6" sx={{ fontWeight: 600 }}>
                      {cat.name}
                    </Typography>
                    <Typography variant="body2" color="textSecondary">
                      {cat.description}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </CardContent>
      </Card>

      {/* Pending Personnel Approvals */}
      <Card>
        <CardContent>
          <Typography variant="h5" sx={{ fontWeight: 600, mb: 2 }}>
            Pending Personnel Approvals ({pendingPersonnel.length})
          </Typography>

          {pendingPersonnel.length > 0 ? (
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow sx={{ backgroundColor: '#f5f5f5' }}>
                    <TableCell>Name</TableCell>
                    <TableCell>Email</TableCell>
                    <TableCell>Category</TableCell>
                    <TableCell>Applied</TableCell>
                    <TableCell>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {pendingPersonnel.map((person) => (
                    <TableRow key={person.id} hover>
                      <TableCell sx={{ fontWeight: 500 }}>{person.name}</TableCell>
                      <TableCell>{person.email}</TableCell>
                      <TableCell>{person.category}</TableCell>
                      <TableCell>{new Date(person.created_at).toLocaleDateString()}</TableCell>
                      <TableCell>
                        <Button
                          size="small"
                          variant="contained"
                          color="success"
                          startIcon={<CheckIcon />}
                          onClick={() => handleApprovePersonnel(person.id)}
                          sx={{ mr: 1 }}
                        >
                          Approve
                        </Button>
                        <Button
                          size="small"
                          variant="outlined"
                          color="error"
                          startIcon={<CloseIcon />}
                          onClick={() => handleRejectPersonnel(person.id)}
                        >
                          Reject
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          ) : (
            <Typography color="textSecondary" sx={{ textAlign: 'center', py: 3 }}>
              No pending approvals
            </Typography>
          )}
        </CardContent>
      </Card>

      {/* Add Category Dialog */}
      <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Add New Service Category</DialogTitle>
        <DialogContent sx={{ pt: 2 }}>
          <TextField
            fullWidth
            label="Category Name"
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
