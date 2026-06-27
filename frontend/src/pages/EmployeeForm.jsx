import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Box,
  Paper,
  TextField,
  Button,
  Grid,
  Typography,
  MenuItem,
  CircularProgress,
  Snackbar,
  Alert,
  Divider,
  FormControlLabel,
  Switch,
  Avatar,
  Chip,
  InputAdornment
} from '@mui/material';
import {
  Save as SaveIcon,
  ArrowBack as BackIcon,
  Person as PersonIcon,
  ContactPhone as ContactIcon,
  Work as WorkIcon,
  AttachMoney as SalaryIcon,
  Home as HomeIcon,
  Badge as BadgeIcon,
  Email as EmailIcon,
  Phone as PhoneIcon,
  Cake as CakeIcon,
  CalendarToday as JoinDateIcon,
  Wc as GenderIcon,
  People as PeopleIcon
} from '@mui/icons-material';
import confetti from 'canvas-confetti';
import employeeService from '../services/employeeService';

const DEPARTMENTS = ['Engineering', 'Human Resources', 'Finance', 'Marketing', 'Sales', 'Product', 'Operations'];
const GENDERS     = ['Male', 'Female', 'Other'];

const AVATAR_COLORS = ['#6366f1','#8b5cf6','#ec4899','#14b8a6','#f59e0b','#10b981','#3b82f6','#ef4444'];
const getAvatarColor = (name = '') => AVATAR_COLORS[name.charCodeAt(0) % AVATAR_COLORS.length];

/* Section header with coloured icon box */
const SectionHeader = ({ icon, title, subtitle, color }) => (
  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 3 }}>
    <Box sx={{
      width: 42, height: 42, borderRadius: 2,
      background: `linear-gradient(135deg, ${color}1a, ${color}33)`,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      flexShrink: 0
    }}>
      {React.cloneElement(icon, { sx: { color, fontSize: 20 } })}
    </Box>
    <Box>
      <Typography variant="subtitle1" sx={{ fontWeight: 800, color: '#0f172a', lineHeight: 1.2 }}>
        {title}
      </Typography>
      <Typography variant="caption" sx={{ color: '#94a3b8' }}>
        {subtitle}
      </Typography>
    </Box>
  </Box>
);

function EmployeeForm() {
  const navigate = useNavigate();
  const { id }   = useParams();
  const isEdit   = !!id;

  const [formData, setFormData] = useState({
    first_name:      '',
    last_name:       '',
    email:           '',
    mobile_number:   '',
    date_of_birth:   '',
    gender:          '',
    department:      '',
    designation:     '',
    joining_date:    '',
    salary:          '',
    address:         '',
    team_lead_email: '',
    password:        '',
    confirm_password:'',
    status:          'Active'
  });

  const [loading,  setLoading]  = useState(false);
  const [fetching, setFetching] = useState(false);
  const [errors,   setErrors]   = useState({});
  const [toast,    setToast]    = useState({ open: false, message: '', severity: 'success' });

  /* Load employee data in edit mode */
  useEffect(() => {
    if (!isEdit) return;
    const getProfile = async () => {
      setFetching(true);
      try {
        const p = await employeeService.getEmployeeById(id);
        setFormData({
          first_name:      p.first_name    || '',
          last_name:       p.last_name     || '',
          email:           p.email         || '',
          mobile_number:   p.mobile_number || '',
          date_of_birth:   p.date_of_birth || '',
          gender:          p.gender        || '',
          department:      p.department    || '',
          designation:     p.designation   || '',
          joining_date:    p.joining_date  || '',
          salary:          p.salary ? String(p.salary) : '',
          address:         p.address       || '',
          team_lead_email: p.team_lead_email || '',
          password:        '',
          confirm_password:'',
          status:          p.status        || 'Active'
        });
      } catch (err) {
        setToast({ open: true, message: 'Failed to load employee profile.', severity: 'error' });
      } finally {
        setFetching(false);
      }
    };
    getProfile();
  }, [id, isEdit]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  /* Client-side validation */
  const validateForm = () => {
    const e  = {};
    const emailRx = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const phoneRx = /^\+?[0-9\s\-().]{7,20}$/;

    if (!formData.first_name.trim())  e.first_name    = 'First name is required.';
    if (!formData.last_name.trim())   e.last_name     = 'Last name is required.';

    if (!formData.email.trim())              e.email = 'Email is required.';
    else if (!emailRx.test(formData.email))  e.email = 'Enter a valid email address.';

    if (!formData.mobile_number.trim())             e.mobile_number = 'Mobile number is required.';
    else if (!phoneRx.test(formData.mobile_number)) e.mobile_number = 'Enter a valid phone number.';

    if (!formData.date_of_birth) e.date_of_birth = 'Date of birth is required.';
    if (!formData.gender)        e.gender        = 'Please select a gender.';
    if (!formData.department)    e.department    = 'Please select a department.';
    if (!formData.designation.trim()) e.designation = 'Designation is required.';
    if (!formData.joining_date)  e.joining_date  = 'Joining date is required.';

    if (!formData.salary) {
      e.salary = 'Salary is required.';
    } else if (isNaN(Number(formData.salary)) || Number(formData.salary) <= 0) {
      e.salary = 'Salary must be a positive number.';
    }

    if (!formData.address.trim()) e.address = 'Address is required.';

    if (!isEdit) {
      if (!formData.password) {
        e.password = 'Password is required to create the linked login account.';
      } else if (formData.password.length < 6) {
        e.password = 'Password must be at least 6 characters.';
      }
      if (formData.password !== formData.confirm_password) {
        e.confirm_password = 'Passwords do not match.';
      }
    }

    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (evt) => {
    evt.preventDefault();
    if (!validateForm()) {
      setToast({ open: true, message: 'Please fix the highlighted fields before submitting.', severity: 'error' });
      return;
    }
    setLoading(true);
    const payload = { ...formData, salary: parseFloat(formData.salary) };
    try {
      if (isEdit) {
        await employeeService.updateEmployee(id, payload);
        setToast({ open: true, message: 'Employee updated successfully!', severity: 'success' });
        setTimeout(() => navigate('/employees'), 1000);
      } else {
        await employeeService.createEmployee(payload);
        confetti({ particleCount: 130, spread: 80, origin: { y: 0.6 } });
        setToast({ open: true, message: '🎉 Employee registered successfully!', severity: 'success' });
        setTimeout(() => navigate('/employees'), 1600);
      }
    } catch (err) {
      const msg = err.response?.data?.error || 'Submission failed. Please try again.';
      setToast({ open: true, message: msg, severity: 'error' });
      if (msg.toLowerCase().includes('email')) setErrors((prev) => ({ ...prev, email: msg }));
    } finally {
      setLoading(false);
    }
  };

  /* Full-page loader for edit mode fetch */
  if (fetching) {
    return (
      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', py: 14, gap: 2 }}>
        <CircularProgress sx={{ color: '#6366f1' }} thickness={4} />
        <Typography variant="body2" sx={{ color: '#94a3b8' }}>Loading employee profile…</Typography>
      </Box>
    );
  }

  /* Live preview name for the top bar */
  const liveFirst = formData.first_name.trim();
  const liveLast  = formData.last_name.trim();
  const displayName = liveFirst || liveLast ? `${liveFirst} ${liveLast}`.trim() : null;

  return (
    <Box sx={{ maxWidth: 920, mx: 'auto' }}>

      {/* ── Top action bar ── */}
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 4, gap: 2, flexWrap: 'wrap' }}>
        <Button
          variant="text"
          startIcon={<BackIcon />}
          onClick={() => navigate('/employees')}
          sx={{
            textTransform: 'none', fontWeight: 600, color: '#64748b',
            borderRadius: 2, '&:hover': { bgcolor: 'rgba(100,116,139,0.08)' }
          }}
        >
          Back to Directory
        </Button>

        <Box sx={{ flex: 1 }}>
          <Typography variant="h5" sx={{ fontWeight: 800, color: '#0f172a', lineHeight: 1.2 }}>
            {isEdit ? 'Edit Employee Profile' : 'Register New Employee'}
          </Typography>
          <Typography variant="body2" sx={{ color: '#94a3b8', mt: 0.3 }}>
            {isEdit
              ? "Update the employee's information below and save changes"
              : 'Fill in all required fields to create a new employee profile'}
          </Typography>
        </Box>

        {/* Live name preview badge */}
        {displayName && (
          <Box sx={{
            display: 'flex', alignItems: 'center', gap: 1.5,
            bgcolor: '#f8fafc', borderRadius: 3, px: 2, py: 1,
            border: '1px solid #e2e8f0'
          }}>
            <Avatar sx={{
              width: 32, height: 32,
              bgcolor: getAvatarColor(liveFirst),
              fontSize: '0.75rem', fontWeight: 800
            }}>
              {`${liveFirst.charAt(0)}${liveLast.charAt(0)}`.toUpperCase()}
            </Avatar>
            <Typography variant="body2" sx={{ fontWeight: 700, color: '#0f172a' }}>
              {displayName}
            </Typography>
            <Chip
              label={formData.status}
              size="small"
              sx={{
                bgcolor: formData.status === 'Active' ? '#d1fae5' : '#f1f5f9',
                color:   formData.status === 'Active' ? '#065f46' : '#64748b',
                fontWeight: 700, height: 20, fontSize: '0.7rem'
              }}
            />
          </Box>
        )}
      </Box>

      <form onSubmit={handleSubmit}>

        {/* ══ Section 1: Personal Information ══ */}
        <Paper sx={{ p: 4, borderRadius: 3, mb: 3, border: '1px solid rgba(0,0,0,0.06)', boxShadow: '0 2px 12px rgba(0,0,0,0.04)' }}>
          <SectionHeader
            icon={<PersonIcon />}
            title="Personal Information"
            subtitle="Basic identity and demographic details"
            color="#6366f1"
          />
          <Grid container spacing={3}>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth name="first_name" label="First Name"
                value={formData.first_name} onChange={handleChange}
                error={!!errors.first_name} helperText={errors.first_name}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <BadgeIcon sx={{ color: '#94a3b8', fontSize: 18 }} />
                    </InputAdornment>
                  )
                }}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth name="last_name" label="Last Name"
                value={formData.last_name} onChange={handleChange}
                error={!!errors.last_name} helperText={errors.last_name}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <BadgeIcon sx={{ color: '#94a3b8', fontSize: 18 }} />
                    </InputAdornment>
                  )
                }}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth name="date_of_birth" label="Date of Birth"
                type="date" value={formData.date_of_birth} onChange={handleChange}
                error={!!errors.date_of_birth} helperText={errors.date_of_birth}
                InputLabelProps={{ shrink: true }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <CakeIcon sx={{ color: '#94a3b8', fontSize: 18 }} />
                    </InputAdornment>
                  )
                }}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                select fullWidth name="gender" label="Gender"
                value={formData.gender} onChange={handleChange}
                error={!!errors.gender} helperText={errors.gender}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <GenderIcon sx={{ color: '#94a3b8', fontSize: 18 }} />
                    </InputAdornment>
                  )
                }}
              >
                {GENDERS.map((g) => <MenuItem key={g} value={g}>{g}</MenuItem>)}
              </TextField>
            </Grid>
          </Grid>
        </Paper>

        {/* ══ Section 2: Contact Details ══ */}
        <Paper sx={{ p: 4, borderRadius: 3, mb: 3, border: '1px solid rgba(0,0,0,0.06)', boxShadow: '0 2px 12px rgba(0,0,0,0.04)' }}>
          <SectionHeader
            icon={<ContactIcon />}
            title="Contact Details"
            subtitle="Email, phone, and residential address"
            color="#14b8a6"
          />
          <Grid container spacing={3}>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth name="email" label="Email Address" type="email"
                value={formData.email} onChange={handleChange}
                error={!!errors.email} helperText={errors.email}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <EmailIcon sx={{ color: '#94a3b8', fontSize: 18 }} />
                    </InputAdornment>
                  )
                }}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth name="mobile_number" label="Mobile Number"
                value={formData.mobile_number} onChange={handleChange}
                error={!!errors.mobile_number} helperText={errors.mobile_number}
                placeholder="e.g. +91 98765 43210"
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <PhoneIcon sx={{ color: '#94a3b8', fontSize: 18 }} />
                    </InputAdornment>
                  )
                }}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth multiline rows={3} name="address" label="Residential Address"
                value={formData.address} onChange={handleChange}
                error={!!errors.address} helperText={errors.address}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start" sx={{ alignSelf: 'flex-start', mt: 1.5 }}>
                      <HomeIcon sx={{ color: '#94a3b8', fontSize: 18 }} />
                    </InputAdornment>
                  )
                }}
              />
            </Grid>
          </Grid>
        </Paper>

        {/* ══ Section 3: Employment Details ══ */}
        <Paper sx={{ p: 4, borderRadius: 3, mb: 3, border: '1px solid rgba(0,0,0,0.06)', boxShadow: '0 2px 12px rgba(0,0,0,0.04)' }}>
          <SectionHeader
            icon={<WorkIcon />}
            title="Employment Details"
            subtitle="Role, department, salary, and joining information"
            color="#f59e0b"
          />
          <Grid container spacing={3}>
            <Grid item xs={12} sm={6}>
              <TextField
                select fullWidth name="department" label="Department"
                value={formData.department} onChange={handleChange}
                error={!!errors.department} helperText={errors.department}
              >
                {DEPARTMENTS.map((d) => <MenuItem key={d} value={d}>{d}</MenuItem>)}
              </TextField>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth name="designation" label="Designation / Job Title"
                value={formData.designation} onChange={handleChange}
                error={!!errors.designation} helperText={errors.designation}
                placeholder="e.g. Senior Software Engineer"
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <WorkIcon sx={{ color: '#94a3b8', fontSize: 18 }} />
                    </InputAdornment>
                  )
                }}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth name="joining_date" label="Joining Date" type="date"
                value={formData.joining_date} onChange={handleChange}
                error={!!errors.joining_date} helperText={errors.joining_date}
                InputLabelProps={{ shrink: true }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <JoinDateIcon sx={{ color: '#94a3b8', fontSize: 18 }} />
                    </InputAdornment>
                  )
                }}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth name="salary" label="Annual Salary (₹)"
                value={formData.salary} onChange={handleChange}
                error={!!errors.salary} helperText={errors.salary}
                placeholder="e.g. 850000"
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SalaryIcon sx={{ color: '#94a3b8', fontSize: 18 }} />
                    </InputAdornment>
                  )
                }}
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth name="team_lead_email" label="Team Lead Email"
                value={formData.team_lead_email} onChange={handleChange}
                error={!!errors.team_lead_email} helperText={errors.team_lead_email || 'Assign a team lead for this employee'}
                placeholder="teamlead@example.com"
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <PeopleIcon sx={{ color: '#94a3b8', fontSize: 18 }} />
                    </InputAdornment>
                  )
                }}
              />
            </Grid>

            {!isEdit && (
              <>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth name="password" label="Employee Password"
                    type="password"
                    value={formData.password} onChange={handleChange}
                    error={!!errors.password} helperText={errors.password || 'Required: creates the linked portal login for this employee'}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <BadgeIcon sx={{ color: '#94a3b8', fontSize: 18 }} />
                        </InputAdornment>
                      )
                    }}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth name="confirm_password" label="Confirm Password"
                    type="password"
                    value={formData.confirm_password} onChange={handleChange}
                    error={!!errors.confirm_password} helperText={errors.confirm_password}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <BadgeIcon sx={{ color: '#94a3b8', fontSize: 18 }} />
                        </InputAdornment>
                      )
                    }}
                  />
                </Grid>
              </>
            )}

            <Grid item xs={12}>
              <Divider sx={{ my: 1 }} />
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mt: 2.5, flexWrap: 'wrap', gap: 2 }}>
                <Box>
                  <Typography variant="body2" sx={{ fontWeight: 700, color: '#0f172a' }}>
                    Employment Status
                  </Typography>
                  <Typography variant="caption" sx={{ color: '#94a3b8' }}>
                    Toggle to mark this employee as active or inactive
                  </Typography>
                </Box>
                <FormControlLabel
                  sx={{ m: 0 }}
                  control={
                    <Switch
                      checked={formData.status === 'Active'}
                      onChange={(e) => setFormData((prev) => ({ ...prev, status: e.target.checked ? 'Active' : 'Inactive' }))}
                      color="success"
                    />
                  }
                  label={
                    <Chip
                      label={formData.status}
                      size="small"
                      sx={{
                        bgcolor: formData.status === 'Active' ? '#d1fae5' : '#f1f5f9',
                        color:   formData.status === 'Active' ? '#065f46' : '#64748b',
                        fontWeight: 700, fontSize: '0.75rem'
                      }}
                    />
                  }
                />
              </Box>
            </Grid>
          </Grid>
        </Paper>

        {/* ── Submit Row ── */}
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
          <Button
            variant="outlined"
            onClick={() => navigate('/employees')}
            disabled={loading}
            sx={{
              textTransform: 'none', fontWeight: 600, borderRadius: 2, px: 3,
              color: '#64748b', borderColor: '#e2e8f0',
              '&:hover': { borderColor: '#94a3b8', bgcolor: 'transparent' }
            }}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={loading}
            startIcon={loading ? <CircularProgress size={18} color="inherit" /> : <SaveIcon />}
            sx={{
              background: loading ? undefined : 'linear-gradient(135deg, #3b82f6, #6366f1)',
              textTransform: 'none', fontWeight: 700, borderRadius: 2,
              px: 4, py: 1.3,
              boxShadow: '0 8px 20px -6px rgba(99,102,241,0.45)',
              '&:hover:not(:disabled)': {
                transform: 'translateY(-1px)',
                boxShadow: '0 12px 24px -6px rgba(99,102,241,0.6)'
              },
              transition: 'all 0.2s'
            }}
          >
            {loading ? 'Saving…' : isEdit ? 'Save Changes' : 'Register Employee'}
          </Button>
        </Box>
      </form>

      {/* ── Toast ── */}
      <Snackbar
        open={toast.open}
        autoHideDuration={4000}
        onClose={() => setToast((prev) => ({ ...prev, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert severity={toast.severity} sx={{ width: '100%', borderRadius: 2, fontWeight: 600 }}>
          {toast.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}

export default EmployeeForm;
