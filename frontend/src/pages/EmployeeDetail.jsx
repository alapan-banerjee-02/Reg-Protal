import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Box,
  Paper,
  Grid,
  Typography,
  Button,
  Avatar,
  Chip,
  CircularProgress,
  Divider,
  Card,
  CardContent,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Snackbar,
  Alert
} from '@mui/material';
import {
  ArrowBack as BackIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Email as EmailIcon,
  Phone as PhoneIcon,
  Home as HomeIcon,
  Cake as BirthIcon,
  Wc as GenderIcon,
  CalendarMonth as JoinIcon,
  AttachMoney as MoneyIcon,
  Badge as BadgeIcon,
  Business as DeptIcon,
  People as PeopleIcon
} from '@mui/icons-material';
import employeeService from '../services/employeeService';

function EmployeeDetail() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [employee, setEmployee] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Delete Dialog state
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [toast, setToast] = useState({ open: false, message: '', severity: 'success' });

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await employeeService.getEmployeeById(id);
        setEmployee(res);
      } catch (err) {
        setError('Failed to fetch employee details.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, [id]);

  const handleDeleteConfirm = async () => {
    try {
      await employeeService.deleteEmployee(id);
      setToast({ open: true, message: 'Employee deleted successfully.', severity: 'success' });
      setTimeout(() => navigate('/employees'), 1000);
    } catch (err) {
      setToast({ open: true, message: err.response?.data?.error || 'Failed to delete employee.', severity: 'error' });
      setDeleteOpen(false);
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error || !employee) {
    return (
      <Box sx={{ maxWidth: 600, mx: 'auto', mt: 4 }}>
        <Alert severity="error" action={
          <Button color="inherit" size="small" onClick={() => navigate('/employees')}>
            Back
          </Button>
        }>
          {error || 'Employee profile not found.'}
        </Alert>
      </Box>
    );
  }

  // Format currency helper
  const formatSalary = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0
    }).format(amount);
  };

  // Format Date helper
  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      timeZone: 'UTC' // CustomDate is UTC
    });
  };

  return (
    <Box sx={{ maxWidth: 900, mx: 'auto' }}>
      {/* Top action row */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Button
          variant="text"
          startIcon={<BackIcon />}
          onClick={() => navigate('/employees')}
          sx={{ textTransform: 'none', fontWeight: 600, color: '#64748b' }}
        >
          Back to Directory
        </Button>
        <Box sx={{ display: 'flex', gap: 1.5 }}>
          <Button
            variant="outlined"
            color="warning"
            startIcon={<EditIcon />}
            onClick={() => navigate(`/employees/edit/${employee.id}`)}
            sx={{ textTransform: 'none', fontWeight: 600, borderRadius: 2 }}
          >
            Edit Profile
          </Button>
          <Button
            variant="contained"
            color="error"
            startIcon={<DeleteIcon />}
            onClick={() => setDeleteOpen(true)}
            sx={{ textTransform: 'none', fontWeight: 600, borderRadius: 2 }}
          >
            Delete Profile
          </Button>
        </Box>
      </Box>

      {/* Main card grid */}
      <Grid container spacing={4}>
        {/* Left Side: Avatar Card */}
        <Grid item xs={12} md={4}>
          <Card className="glass-panel" sx={{ borderRadius: 4, height: '100%', textAlign: 'center', p: 2 }}>
            <CardContent sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', py: 4 }}>
              <Avatar
                sx={{
                  bgcolor: '#3b82f6',
                  width: 110,
                  height: 110,
                  fontSize: '2.5rem',
                  fontWeight: 700,
                  mb: 3,
                  boxShadow: '0 8px 20px -5px rgba(59, 130, 246, 0.4)'
                }}
              >
                {employee.first_name.charAt(0).toUpperCase()}
              </Avatar>
              <Typography variant="h5" sx={{ fontWeight: 800, mb: 0.5 }}>
                {employee.first_name} {employee.last_name}
              </Typography>
              <Typography variant="subtitle2" sx={{ color: '#64748b', fontWeight: 600, mb: 2 }}>
                {employee.designation}
              </Typography>
              <Chip
                label={employee.status}
                color={employee.status === 'Active' ? 'success' : 'default'}
                sx={{ fontWeight: 700, px: 2, height: 28, fontSize: '0.8rem', mb: 3 }}
              />
              
              <Divider sx={{ width: '100%', my: 2 }} />
              
              <Box sx={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 1.5, textAlign: 'left', mt: 1 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                  <BadgeIcon sx={{ color: '#64748b', fontSize: 20 }} />
                  <Typography variant="body2" sx={{ color: '#475569', fontWeight: 500 }}>
                    <strong>ID:</strong> {employee.employee_id}
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                  <DeptIcon sx={{ color: '#64748b', fontSize: 20 }} />
                  <Typography variant="body2" sx={{ color: '#475569', fontWeight: 500 }}>
                    <strong>Dept:</strong> {employee.department}
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Right Side: Detailed Stats */}
        <Grid item xs={12} md={8}>
          <Paper className="glass-panel" sx={{ p: 4, borderRadius: 4, height: '100%' }}>
            <Typography variant="h6" sx={{ fontWeight: 700, mb: 3, color: '#0f172a' }}>
              Employee Information Details
            </Typography>

            <Grid container spacing={3}>
              {/* Corporate Details */}
              <Grid item xs={12}>
                <Typography variant="subtitle2" sx={{ color: '#3b82f6', fontWeight: 700, letterSpacing: '0.5px', textTransform: 'uppercase', mb: 2 }}>
                  Corporate Details
                </Typography>
                <Grid container spacing={2}>
                  <Grid item xs={12} sm={6} sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <JoinIcon sx={{ color: '#64748b' }} />
                    <Box>
                      <Typography variant="caption" sx={{ color: '#64748b', display: 'block' }}>Joining Date</Typography>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>{formatDate(employee.joining_date)}</Typography>
                    </Box>
                  </Grid>
                  <Grid item xs={12} sm={6} sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <MoneyIcon sx={{ color: '#10b981' }} />
                    <Box>
                      <Typography variant="caption" sx={{ color: '#64748b', display: 'block' }}>Annual Salary</Typography>
                      <Typography variant="body2" sx={{ fontWeight: 600, color: '#10b981' }}>{formatSalary(employee.salary)}</Typography>
                    </Box>
                  </Grid>
                </Grid>
              </Grid>

              <Grid item xs={12}><Divider /></Grid>

              {/* Contact Information */}
              <Grid item xs={12}>
                <Typography variant="subtitle2" sx={{ color: '#3b82f6', fontWeight: 700, letterSpacing: '0.5px', textTransform: 'uppercase', mb: 2 }}>
                  Contact Information
                </Typography>
                <Grid container spacing={3}>
                  <Grid item xs={12} sm={6} sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <EmailIcon sx={{ color: '#64748b' }} />
                    <Box sx={{ overflow: 'hidden' }}>
                      <Typography variant="caption" sx={{ color: '#64748b', display: 'block' }}>Email Address</Typography>
                      <Typography variant="body2" noWrap sx={{ fontWeight: 600 }}>{employee.email}</Typography>
                    </Box>
                  </Grid>
                  <Grid item xs={12} sm={6} sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <PhoneIcon sx={{ color: '#64748b' }} />
                    <Box>
                      <Typography variant="caption" sx={{ color: '#64748b', display: 'block' }}>Mobile Number</Typography>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>{employee.mobile_number}</Typography>
                    </Box>
                  </Grid>
                  <Grid item xs={12} sm={6} sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <PeopleIcon sx={{ color: '#64748b' }} />
                    <Box>
                      <Typography variant="caption" sx={{ color: '#64748b', display: 'block' }}>Team Lead</Typography>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>{employee.team_lead_email || 'Not assigned'}</Typography>
                    </Box>
                  </Grid>
                  <Grid item xs={12} sx={{ display: 'flex', alignItems: 'flex-start', gap: 2 }}>
                    <HomeIcon sx={{ color: '#64748b', mt: 0.5 }} />
                    <Box>
                      <Typography variant="caption" sx={{ color: '#64748b', display: 'block' }}>Residential Address</Typography>
                      <Typography variant="body2" sx={{ fontWeight: 600, lineHeight: 1.5 }}>{employee.address}</Typography>
                    </Box>
                  </Grid>
                </Grid>
              </Grid>

              <Grid item xs={12}><Divider /></Grid>

              {/* Personal Details */}
              <Grid item xs={12}>
                <Typography variant="subtitle2" sx={{ color: '#3b82f6', fontWeight: 700, letterSpacing: '0.5px', textTransform: 'uppercase', mb: 2 }}>
                  Personal Details
                </Typography>
                <Grid container spacing={2}>
                  <Grid item xs={12} sm={6} sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <BirthIcon sx={{ color: '#64748b' }} />
                    <Box>
                      <Typography variant="caption" sx={{ color: '#64748b', display: 'block' }}>Date of Birth</Typography>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>{formatDate(employee.date_of_birth)}</Typography>
                    </Box>
                  </Grid>
                  <Grid item xs={12} sm={6} sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <GenderIcon sx={{ color: '#64748b' }} />
                    <Box>
                      <Typography variant="caption" sx={{ color: '#64748b', display: 'block' }}>Gender</Typography>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>{employee.gender}</Typography>
                    </Box>
                  </Grid>
                </Grid>
              </Grid>
            </Grid>
          </Paper>
        </Grid>
      </Grid>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteOpen} onClose={() => setDeleteOpen(false)}>
        <DialogTitle sx={{ fontWeight: 700 }}>Confirm Deletion</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to permanently delete the profile for <strong>{employee.first_name} {employee.last_name}</strong>?
            This will record a deletion trail in the administrative audit logs.
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setDeleteOpen(false)} color="inherit" sx={{ fontWeight: 600 }}>
            Cancel
          </Button>
          <Button onClick={handleDeleteConfirm} color="error" variant="contained" sx={{ fontWeight: 600 }}>
            Confirm Delete
          </Button>
        </DialogActions>
      </Dialog>

      {/* Toast Alert */}
      <Snackbar
        open={toast.open}
        autoHideDuration={4000}
        onClose={() => setToast({ ...toast, open: false })}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert severity={toast.severity} sx={{ width: '100%', borderRadius: 2 }}>
          {toast.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}

export default EmployeeDetail;
