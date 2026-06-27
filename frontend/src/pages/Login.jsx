import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Card,
  CardContent,
  TextField,
  Button,
  Typography,
  CircularProgress,
  Alert,
  InputAdornment,
  IconButton,
  MenuItem
} from '@mui/material';
import { Visibility, VisibilityOff, Lock, Email, Person } from '@mui/icons-material';
import authService from '../services/authService';

function Login() {
  const navigate = useNavigate();
  const [isSignup, setIsSignup] = useState(false);
  const [username, setUsername] = useState('');
  const [role, setRole] = useState('user');
  const [roleOptions, setRoleOptions] = useState([]);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Check if session has expired from query string
  const queryParams = new URLSearchParams(window.location.search);
  const isExpired = queryParams.get('session') === 'expired';

  useEffect(() => {
    const fetchRoles = async () => {
      try {
        const availableRoles = await authService.getRoles();
        if (availableRoles?.length) {
          setRoleOptions(availableRoles);
          setRole(availableRoles[0].name);
        }
      } catch (err) {
        console.error('Unable to load roles', err);
      }
    };

    fetchRoles();
  }, []);

  const handleModeToggle = () => {
    setIsSignup((prev) => !prev);
    // Reset all form state and errors when switching modes
    setError('');
    setUsername('');
    setEmail('');
    setPassword('');
    setConfirmPassword('');
    setShowPassword(false);
    setShowConfirmPassword(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSignup && !username.trim()) {
      setError('Please enter a username for signup.');
      return;
    }
    if (!email || !password) {
      setError('Please fill in all required fields.');
      return;
    }
    if (isSignup && password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }
    if (isSignup && password !== confirmPassword) {
      setError('Passwords do not match. Please re-enter.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      if (isSignup) {
        await authService.signup(username.trim(), email, password, role);
      } else {
        await authService.login(email, password);
      }
      navigate('/dashboard');
    } catch (err) {
      console.error('Auth error:', err);
      const responseError = err.response?.data?.error || err.response?.data?.message;
      setError(responseError || err.message || 'Authentication failed. Please verify credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
        p: 2
      }}
    >
      <Card
        sx={{
          maxWidth: 450,
          width: '100%',
          borderRadius: 4,
          border: '1px solid rgba(255, 255, 255, 0.1)',
          bgcolor: 'rgba(15, 23, 42, 0.75)',
          backdropFilter: 'blur(20px)',
          boxShadow: '0 20px 50px rgba(0,0,0,0.4)',
          color: '#fff'
        }}
      >
        <CardContent sx={{ p: { xs: 3, sm: 5 } }}>
          <Box sx={{ textAlign: 'center', mb: 4 }}>
            <Typography variant="h4" sx={{ fontWeight: 800, color: '#3b82f6', mb: 1, letterSpacing: '-0.5px' }}>
              {isSignup ? 'Create Account' : 'Portal Login'}
            </Typography>
            <Typography variant="body2" sx={{ color: '#94a3b8' }}>
              {isSignup ? 'Register a new portal user' : 'Employee Registration Admin Portal'}
            </Typography>
          </Box>

          {isExpired && !error && (
            <Alert severity="warning" sx={{ mb: 3, borderRadius: 2 }}>
              Session expired. Please log in again.
            </Alert>
          )}

          {error && (
            <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>
              {error}
            </Alert>
          )}

          <form onSubmit={handleSubmit}>
            {isSignup && (
              <TextField
                fullWidth
                label="Username"
                variant="outlined"
                margin="normal"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Person sx={{ color: '#64748b' }} />
                    </InputAdornment>
                  ),
                  sx: { color: '#fff', '& .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(255,255,255,0.15)' } }
                }}
                InputLabelProps={{ sx: { color: '#94a3b8' } }}
                sx={{
                  mb: 2,
                  '& .MuiOutlinedInput-root:hover .MuiOutlinedInput-notchedOutline': { borderColor: '#3b82f6' },
                  '& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: '#3b82f6' }
                }}
              />
            )}
            <TextField
              fullWidth
              label="Email Address"
              variant="outlined"
              margin="normal"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Email sx={{ color: '#64748b' }} />
                  </InputAdornment>
                ),
                sx: { color: '#fff', '& .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(255,255,255,0.15)' } }
              }}
              InputLabelProps={{ sx: { color: '#94a3b8' } }}
              sx={{
                mb: 2,
                '& .MuiOutlinedInput-root:hover .MuiOutlinedInput-notchedOutline': { borderColor: '#3b82f6' },
                '& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: '#3b82f6' }
              }}
            />

            {isSignup && (
              <TextField
                fullWidth
                select
                label="Register as"
                variant="outlined"
                margin="normal"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                InputProps={{
                  sx: { color: '#fff', '& .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(255,255,255,0.15)' } }
                }}
                InputLabelProps={{ sx: { color: '#94a3b8' } }}
                sx={{
                  mb: 2,
                  '& .MuiOutlinedInput-root:hover .MuiOutlinedInput-notchedOutline': { borderColor: '#3b82f6' },
                  '& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: '#3b82f6' }
                }}
              >
                {roleOptions.length > 0
                  ? roleOptions.map((roleOption) => (
                      <MenuItem key={roleOption.name} value={roleOption.name}>
                        {roleOption.display_name}
                      </MenuItem>
                    ))
                  : [
                      <MenuItem key="user" value="user">User</MenuItem>,
                      <MenuItem key="admin" value="admin">Admin</MenuItem>,
                      <MenuItem key="hr" value="hr">HR</MenuItem>,
                      <MenuItem key="team_lead" value="team_lead">Team Lead</MenuItem>
                    ]}
              </TextField>
            )}

            <TextField
              fullWidth
              label={isSignup ? 'Password (min. 6 characters)' : 'Password'}
              variant="outlined"
              margin="normal"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Lock sx={{ color: '#64748b' }} />
                  </InputAdornment>
                ),
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton onClick={() => setShowPassword(!showPassword)} edge="end" sx={{ color: '#64748b' }}>
                      {showPassword ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                ),
                sx: { color: '#fff', '& .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(255,255,255,0.15)' } }
              }}
              InputLabelProps={{ sx: { color: '#94a3b8' } }}
              sx={{
                mb: isSignup ? 2 : 4,
                '& .MuiOutlinedInput-root:hover .MuiOutlinedInput-notchedOutline': { borderColor: '#3b82f6' },
                '& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: '#3b82f6' }
              }}
            />

            {isSignup && (
              <TextField
                fullWidth
                label="Confirm Password"
                variant="outlined"
                margin="normal"
                type={showConfirmPassword ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Lock sx={{ color: '#64748b' }} />
                    </InputAdornment>
                  ),
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton onClick={() => setShowConfirmPassword(!showConfirmPassword)} edge="end" sx={{ color: '#64748b' }}>
                        {showConfirmPassword ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  ),
                  sx: { color: '#fff', '& .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(255,255,255,0.15)' } }
                }}
                InputLabelProps={{ sx: { color: '#94a3b8' } }}
                sx={{
                  mb: 4,
                  '& .MuiOutlinedInput-root:hover .MuiOutlinedInput-notchedOutline': { borderColor: '#3b82f6' },
                  '& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: '#3b82f6' }
                }}
              />
            )}

            <Button
              type="submit"
              fullWidth
              variant="contained"
              disabled={loading}
              sx={{
                py: 1.5,
                borderRadius: 2,
                bgcolor: '#3b82f6',
                fontWeight: 600,
                fontSize: '1rem',
                textTransform: 'none',
                boxShadow: '0 8px 20px -6px rgba(59, 130, 246, 0.4)',
                '&:hover': {
                  bgcolor: '#2563eb',
                  boxShadow: '0 8px 25px -4px rgba(59, 130, 246, 0.6)'
                }
              }}
            >
              {loading ? <CircularProgress size={24} color="inherit" /> : isSignup ? 'Sign Up' : 'Sign In'}
            </Button>
          </form>
          <Box sx={{ mt: 2, textAlign: 'center' }}>
            <Button
              variant="text"
              onClick={handleModeToggle}
              sx={{ color: '#93c5fd', textTransform: 'none', fontWeight: 600 }}
            >
              {isSignup ? 'Already have an account? Sign in' : 'Need an account? Sign up'}
            </Button>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
}

export default Login;
