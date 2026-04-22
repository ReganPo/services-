import React, { useState, useEffect } from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Button,
  Avatar,
  Rating,
  TextField,
  InputAdornment,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';
import {
  Search as SearchIcon,
  Star as StarIcon,
} from '@mui/icons-material';
import api from '../services/api';

const PersonnelSearch = () => {
  const [personnel, setPersonnel] = useState([]);
  const [filteredPersonnel, setFilteredPersonnel] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [categories, setCategories] = useState([]);
  const [selectedPersonnel, setSelectedPersonnel] = useState(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [orderData, setOrderData] = useState({
    category_id: '',
    description: '',
  });

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    filterPersonnel();
  }, [search, category, personnel]);

  const loadData = async () => {
    try {
      const personnelResponse = await api.get('/personnel/search');
      setPersonnel(personnelResponse.data || []);

      const categoriesResponse = await api.get('/categories');
      setCategories(categoriesResponse.data || []);
    } catch (error) {
      console.error('Error loading data:', error);
    }
  };

  const filterPersonnel = () => {
    let filtered = personnel;

    if (search) {
      filtered = filtered.filter((p) =>
        p.name.toLowerCase().includes(search.toLowerCase()) ||
        p.qualifications?.toLowerCase().includes(search.toLowerCase())
      );
    }

    if (category) {
      filtered = filtered.filter((p) => p.category_id === parseInt(category));
    }

    setFilteredPersonnel(filtered);
  };

  const handleBookPersonnel = (person) => {
    setSelectedPersonnel(person);
    setOrderData({ ...orderData, category_id: person.category_id });
    setOpenDialog(true);
  };

  const handleCreateOrder = async () => {
    try {
      await api.post('/orders', {
        ...orderData,
        personnel_id: selectedPersonnel.id,
      });
      setOpenDialog(false);
      setOrderData({ category_id: '', description: '' });
      setSelectedPersonnel(null);
      // Show success message
    } catch (error) {
      console.error('Error creating order:', error);
    }
  };

  return (
    <Box sx={{ py: 4 }}>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h2" sx={{ mb: 2, fontWeight: 700 }}>
          Find Professional Services
        </Typography>
        <Typography variant="body1" color="textSecondary">
          Browse our network of verified service professionals
        </Typography>
      </Box>

      {/* Search & Filters */}
      <Card sx={{ mb: 4, p: 3 }}>
        <Grid container spacing={2}>
          <Grid item xs={12} sm={6} md={4}>
            <TextField
              fullWidth
              placeholder="Search by name or skills..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon />
                  </InputAdornment>
                ),
              }}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={4}>
            <TextField
              fullWidth
              label="Service Category"
              select
              SelectProps={{ native: true }}
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              <option value="">All Categories</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </TextField>
          </Grid>
          <Grid item xs={12} sm={12} md={4} sx={{ display: 'flex', alignItems: 'center' }}>
            <Typography color="textSecondary">
              {filteredPersonnel.length} professional{filteredPersonnel.length !== 1 ? 's' : ''} found
            </Typography>
          </Grid>
        </Grid>
      </Card>

      {/* Personnel Grid */}
      <Grid container spacing={3}>
        {filteredPersonnel.length > 0 ? (
          filteredPersonnel.map((person) => (
            <Grid item xs={12} sm={6} md={4} key={person.id}>
              <Card sx={{
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                transition: 'all 0.3s',
                '&:hover': {
                  boxShadow: '0 8px 24px rgba(0,0,0,0.15)',
                  transform: 'translateY(-4px)',
                },
              }}>
                <CardContent sx={{ flexGrow: 1 }}>
                  {/* Profile Header */}
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <Avatar
                      sx={{
                        width: 64,
                        height: 64,
                        mr: 2,
                        bgcolor: 'primary.main',
                        fontSize: '1.5rem',
                      }}
                    >
                      {person.name?.charAt(0).toUpperCase()}
                    </Avatar>
                    <Box sx={{ flexGrow: 1 }}>
                      <Typography variant="h6" sx={{ fontWeight: 600 }}>
                        {person.name}
                      </Typography>
                      <Typography variant="caption" color="textSecondary" display="block">
                        {person.category}
                      </Typography>
                    </Box>
                  </Box>

                  {/* Rating */}
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <Rating
                      value={person.rating || 0}
                      readOnly
                      size="small"
                      precision={0.5}
                    />
                    <Typography variant="caption" sx={{ ml: 1 }}>
                      {person.rating || 'No ratings'}
                    </Typography>
                  </Box>

                  {/* Bio */}
                  <Typography variant="body2" color="textSecondary" sx={{ mb: 2 }}>
                    {person.bio || 'No bio added yet'}
                  </Typography>

                  {/* Qualifications */}
                  {person.qualifications && (
                    <Box sx={{ mb: 2 }}>
                      <Typography variant="caption" sx={{ fontWeight: 600, display: 'block', mb: 1 }}>
                        Qualifications
                      </Typography>
                      <Typography variant="caption" color="textSecondary">
                        {person.qualifications}
                      </Typography>
                    </Box>
                  )}

                  {/* Status Chip */}
                  {!person.approved && (
                    <Chip label="Pending Approval" color="warning" size="small" sx={{ mb: 2 }} />
                  )}
                  {person.subscription_active && (
                    <Chip
                      label="Premium Member"
                      color="success"
                      size="small"
                      icon={<StarIcon />}
                      sx={{ mb: 2 }}
                    />
                  )}
                </CardContent>

                <Box sx={{ p: 2, borderTop: '1px solid #eee' }}>
                  <Button
                    fullWidth
                    variant="contained"
                    color="primary"
                    onClick={() => handleBookPersonnel(person)}
                    disabled={!person.approved}
                  >
                    Book Service
                  </Button>
                </Box>
              </Card>
            </Grid>
          ))
        ) : (
          <Grid item xs={12}>
            <Card>
              <CardContent sx={{ textAlign: 'center', py: 6 }}>
                <Typography color="textSecondary" variant="h6">
                  No professionals found matching your criteria
                </Typography>
                <Typography color="textSecondary" sx={{ mt: 1 }}>
                  Try adjusting your search filters
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        )}
      </Grid>

      {/* Book Service Dialog */}
      <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Book Service with {selectedPersonnel?.name}</DialogTitle>
        <DialogContent sx={{ pt: 2 }}>
          <TextField
            fullWidth
            label="Service Details"
            multiline
            rows={4}
            margin="normal"
            value={orderData.description}
            onChange={(e) => setOrderData({ ...orderData, description: e.target.value })}
            placeholder="Describe what you need. Be as specific as possible..."
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDialog(false)}>Cancel</Button>
          <Button onClick={handleCreateOrder} variant="contained" color="primary">
            Request Service
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default PersonnelSearch;
