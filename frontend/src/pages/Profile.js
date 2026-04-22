import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  Box,
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  Grid,
  Avatar,
  Alert,
  Divider,
  Chip,
  Rating,
  Tab,
  Tabs,
} from '@mui/material';
import { Edit as EditIcon, Save as SaveIcon } from '@mui/icons-material';
import api from '../services/api';

function TabPanel(props) {
  const { children, value, index, ...other } = props;
  return (
    <div role="tabpanel" hidden={value !== index} {...other}>
      {value === index && <Box sx={{ pt: 3 }}>{children}</Box>}
    </div>
  );
}

const Profile = () => {
  const { user, refreshUser } = useAuth();
  const [editMode, setEditMode] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [selectedTab, setSelectedTab] = useState(0);
  const [formData, setFormData] = useState({
    full_name: user?.full_name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    bio: user?.bio || '',
    category: user?.category || '',
  });

  React.useEffect(() => {
    setFormData({
      full_name: user?.full_name || '',
      email: user?.email || '',
      phone: user?.phone || '',
      bio: user?.bio || '',
      category: user?.category || '',
    });
  }, [user]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSave = async () => {
    try {
      setError('');
      if (!formData.full_name.trim() || !formData.email.trim()) {
        setError('Name and email are required');
        return;
      }

      if (isPersonnel) {
        await api.put('/users/profile', {
          full_name: formData.full_name,
          email: formData.email,
        });

        await api.put('/personnel/profile', {
          phone: formData.phone,
          bio: formData.bio,
        });
      } else {
        await api.put('/users/profile', {
          full_name: formData.full_name,
          email: formData.email,
          phone: formData.phone,
        });
      }

      await refreshUser();
      setSuccess('Profile updated successfully!');
      setEditMode(false);
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.error || 'Error updating profile');
    }
  };

  const isPersonnel = user?.role === 'personnel';
  const isAdmin = user?.role === 'admin';

  return (
    <Box sx={{ py: 4 }}>
      {/* Error/Success Alerts */}
      {error && (
        <Alert severity="error" onClose={() => setError('')} sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}
      {success && (
        <Alert severity="success" onClose={() => setSuccess('')} sx={{ mb: 3 }}>
          {success}
        </Alert>
      )}

      <Grid container spacing={3}>
        {/* Profile Card */}
        <Grid item xs={12} md={4}>
          <Card sx={{ textAlign: 'center', position: 'sticky', top: 20 }}>
            <CardContent sx={{ pt: 4 }}>
              <Avatar
                sx={{
                  width: 120,
                  height: 120,
                  bgcolor: 'primary.main',
                  fontSize: '3rem',
                  mx: 'auto',
                  mb: 2,
                }}
              >
                {user?.full_name?.charAt(0).toUpperCase()}
              </Avatar>
              <Typography variant="h5" sx={{ fontWeight: 700, mb: 1 }}>
                {user?.full_name}
              </Typography>
              <Chip
                label={user?.role}
                color="primary"
                variant="outlined"
                sx={{ textTransform: 'capitalize', mb: 2 }}
              />
              <Typography variant="body2" color="textSecondary" sx={{ mb: 3 }}>
                {user?.email}
              </Typography>
              <Divider sx={{ my: 2 }} />
              <Typography variant="caption" color="textSecondary" display="block" sx={{ mb: 1 }}>
                Account created
              </Typography>
              <Typography variant="body2">
                {new Date().getFullYear()}
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        {/* Main Content */}
        <Grid item xs={12} md={8}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Typography variant="h5" sx={{ fontWeight: 700 }}>
                  Account Information
                </Typography>
                <Button
                  variant="outlined"
                  startIcon={editMode ? <SaveIcon /> : <EditIcon />}
                  onClick={() => {
                    if (editMode) {
                      handleSave();
                    } else {
                      setEditMode(true);
                    }
                  }}
                >
                  {editMode ? 'Save' : 'Edit'}
                </Button>
              </Box>

              <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 2 }}>
                <Tabs value={selectedTab} onChange={(e, val) => setSelectedTab(val)}>
                  <Tab label="Basic Info" />
                  {isPersonnel && <Tab label="Professional" />}
                  {isAdmin && <Tab label="Admin Settings" />}
                </Tabs>
              </Box>

              {/* Basic Info Tab */}
              <TabPanel value={selectedTab} index={0}>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                  <TextField
                    fullWidth
                    label="Full Name"
                    name="full_name"
                    value={formData.full_name}
                    onChange={handleChange}
                    disabled={!editMode}
                    variant={editMode ? 'outlined' : 'standard'}
                  />

                  <TextField
                    fullWidth
                    label="Email"
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleChange}
                    disabled={!editMode}
                    variant={editMode ? 'outlined' : 'standard'}
                  />

                  <TextField
                    fullWidth
                    label="Account Type"
                    value={user?.role}
                    disabled
                    variant="standard"
                    sx={{ textTransform: 'capitalize' }}
                  />

                  <TextField
                    fullWidth
                    label="Account Status"
                    value={user?.is_active ? 'Active' : 'Inactive'}
                    disabled
                    variant="standard"
                  />
                </Box>
              </TabPanel>

              {/* Professional Tab (Personnel Only) */}
              {isPersonnel && (
                <TabPanel value={selectedTab} index={1}>
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                    <Alert severity="info">
                      Manage your professional details from your dashboard
                    </Alert>

                    <TextField
                      fullWidth
                      label="Phone Number"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      disabled={!editMode}
                      variant={editMode ? 'outlined' : 'standard'}
                      placeholder="Your contact number"
                    />

                    <TextField
                      fullWidth
                      label="Professional Bio"
                      name="bio"
                      multiline
                      rows={3}
                      value={formData.bio}
                      onChange={handleChange}
                      disabled={!editMode}
                      variant={editMode ? 'outlined' : 'standard'}
                      placeholder="Tell clients about your experience..."
                    />
                  </Box>
                </TabPanel>
              )}

              {/* Admin Settings Tab (Admin Only) */}
              {isAdmin && (
                <TabPanel value={selectedTab} index={2}>
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                    <Alert severity="info">
                      Admin settings are managed from the Admin Dashboard
                    </Alert>

                    <Card variant="outlined">
                      <CardContent>
                        <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
                          Admin Permissions
                        </Typography>
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                          <Chip label="Manage Users" variant="outlined" color="primary" />
                          <Chip label="Manage Orders" variant="outlined" color="primary" />
                          <Chip label="Approve Personnel" variant="outlined" color="primary" />
                          <Chip label="View Analytics" variant="outlined" color="primary" />
                          <Chip label="Manage Categories" variant="outlined" color="primary" />
                        </Box>
                      </CardContent>
                    </Card>
                  </Box>
                </TabPanel>
              )}
            </CardContent>
          </Card>

          {/* Additional Info Card */}
          <Card sx={{ mt: 3 }}>
            <CardContent>
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>
                Security
              </Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <Button variant="outlined" color="primary" fullWidth>
                  Change Password
                </Button>
                <Button variant="outlined" color="error" fullWidth>
                  Deactivate Account
                </Button>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Profile;
