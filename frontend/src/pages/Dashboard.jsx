import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Grid,
  Paper,
  Box,
  Typography,
  CircularProgress,
  Alert,
  Card,
  CardContent,
  Avatar,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip
} from '@mui/material';
import {
  PeopleAlt as PeopleIcon,
  CheckCircle as ActiveIcon,
  Cancel as InactiveIcon,
  Work as WorkIcon,
  History as HistoryIcon,
  PersonAdd as PersonAddIcon,
  ArrowForward as ArrowIcon
} from '@mui/icons-material';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell } from 'recharts';
import employeeService from '../services/employeeService';

const CHART_COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6', '#06b6d4', '#34d399'];

function Dashboard() {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await employeeService.getDashboardData();
        setData(res);
      } catch (err) {
        setError('Failed to fetch dashboard data. Please try again.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
        <CircularProgress size={50} thickness={4} />
      </Box>
    );
  }

  if (error) {
    return <Alert severity="error">{error}</Alert>;
  }

  const {
    total_employees,
    active_employees,
    inactive_employees,
    department_counts,
    recent_employees,
    recent_audit_logs
  } = data;

  // Format department data for Recharts
  const chartData = Object.entries(department_counts || {}).map(([name, value]) => ({
    name,
    count: value
  }));

  const statCards = [
    { title: 'Total Employees', count: total_employees, icon: <PeopleIcon sx={{ fontSize: 32 }} />, color: '#3b82f6', bg: 'rgba(59, 130, 246, 0.1)' },
    { title: 'Active Employees', count: active_employees, icon: <ActiveIcon sx={{ fontSize: 32 }} />, color: '#10b981', bg: 'rgba(16, 185, 129, 0.1)' },
    { title: 'Inactive Employees', count: inactive_employees, icon: <InactiveIcon sx={{ fontSize: 32 }} />, color: '#f59e0b', bg: 'rgba(245, 158, 11, 0.1)' }
  ];

  return (
    <Box sx={{ flexGrow: 1 }}>
      {/* Top Stat Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {statCards.map((card, idx) => (
          <Grid item xs={12} sm={4} key={idx}>
            <Card className="glass-panel hover-lift" sx={{ borderLeft: `6px solid ${card.color}` }}>
              <CardContent sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', p: 3 }}>
                <Box>
                  <Typography variant="subtitle2" sx={{ color: '#64748b', fontWeight: 600, mb: 1 }}>
                    {card.title}
                  </Typography>
                  <Typography variant="h3" sx={{ fontWeight: 800, color: '#0f172a' }}>
                    {card.count}
                  </Typography>
                </Box>
                <Avatar sx={{ bgcolor: card.bg, color: card.color, width: 60, height: 60 }}>
                  {card.icon}
                </Avatar>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Quick Action Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {/* View Employee List Card */}
        <Grid item xs={12} sm={6}>
          <Card 
            className="glass-panel hover-lift" 
            onClick={() => navigate('/employees')}
            sx={{ 
              cursor: 'pointer', 
              borderLeft: '6px solid #06b6d4',
              transition: 'all 0.3s ease',
              '&:hover': {
                transform: 'translateY(-4px)',
                boxShadow: '0 12px 24px rgba(6, 182, 212, 0.15)'
              }
            }}
          >
            <CardContent sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', p: 3 }}>
              <Box>
                <Typography variant="subtitle2" sx={{ color: '#64748b', fontWeight: 600, mb: 1 }}>
                  View Employee List
                </Typography>
                <Typography variant="h4" sx={{ fontWeight: 800, color: '#06b6d4', mb: 1 }}>
                  {total_employees} Employees
                </Typography>
                <Typography variant="caption" sx={{ color: '#94a3b8' }}>
                  Click to view all employee records
                </Typography>
              </Box>
              <Avatar sx={{ bgcolor: 'rgba(6, 182, 212, 0.1)', color: '#06b6d4', width: 56, height: 56 }}>
                <PeopleIcon sx={{ fontSize: 28 }} />
              </Avatar>
            </CardContent>
          </Card>
        </Grid>

        {/* Register New Employee Card */}
        <Grid item xs={12} sm={6}>
          <Card 
            className="glass-panel hover-lift"
            onClick={() => navigate('/employees/new')}
            sx={{ 
              cursor: 'pointer', 
              borderLeft: '6px solid #8b5cf6',
              transition: 'all 0.3s ease',
              '&:hover': {
                transform: 'translateY(-4px)',
                boxShadow: '0 12px 24px rgba(139, 92, 246, 0.15)'
              }
            }}
          >
            <CardContent sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', p: 3 }}>
              <Box>
                <Typography variant="subtitle2" sx={{ color: '#64748b', fontWeight: 600, mb: 1 }}>
                  Register New Employee
                </Typography>
                <Typography variant="body2" sx={{ color: '#475569', mb: 1.5 }}>
                  Create a new employee profile and assign team leads
                </Typography>
                <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5, color: '#8b5cf6', fontWeight: 600, fontSize: '0.9rem' }}>
                  Get Started <ArrowIcon sx={{ fontSize: 16 }} />
                </Box>
              </Box>
              <Avatar sx={{ bgcolor: 'rgba(139, 92, 246, 0.1)', color: '#8b5cf6', width: 56, height: 56 }}>
                <PersonAddIcon sx={{ fontSize: 28 }} />
              </Avatar>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Charts & Recents */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {/* Left Side: Department Distribution */}
        <Grid item xs={12} lg={7}>
          <Paper className="glass-panel" sx={{ p: 3, height: 400, display: 'flex', flexDirection: 'column', borderRadius: 3 }}>
            <Typography variant="h6" sx={{ fontWeight: 700, mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
              <WorkIcon sx={{ color: '#3b82f6' }} /> Department Distribution
            </Typography>
            <Box sx={{ flexGrow: 1, width: '100%', minHeight: 280 }}>
              {chartData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <XAxis dataKey="name" stroke="#64748b" fontSize={11} tickLine={false} />
                    <YAxis stroke="#64748b" fontSize={11} tickLine={false} allowDecimals={false} />
                    <Tooltip cursor={{ fill: 'rgba(59, 130, 246, 0.05)' }} />
                    <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                      {chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%', color: '#94a3b8' }}>
                  No department distribution records
                </Box>
              )}
            </Box>
          </Paper>
        </Grid>

        {/* Right Side: Recent Registrations */}
        <Grid item xs={12} lg={5}>
          <Paper className="glass-panel" sx={{ p: 3, height: 400, display: 'flex', flexDirection: 'column', borderRadius: 3, overflow: 'hidden' }}>
            <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>
              Recent Registrations
            </Typography>
            <Box sx={{ flexGrow: 1, overflowY: 'auto', pr: 0.5 }}>
              {recent_employees && recent_employees.length > 0 ? (
                <TableContainer component={Box}>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell sx={{ fontWeight: 600, color: '#64748b', border: 'none' }}>Name</TableCell>
                        <TableCell sx={{ fontWeight: 600, color: '#64748b', border: 'none' }}>Department</TableCell>
                        <TableCell sx={{ fontWeight: 600, color: '#64748b', border: 'none' }} align="right">Status</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {recent_employees.map((emp) => (
                        <TableRow
                          key={emp.id}
                          onClick={() => navigate(`/employees/${emp.id}`)}
                          sx={{ cursor: 'pointer', '&:hover': { bgcolor: 'rgba(15, 23, 42, 0.02)' } }}
                        >
                          <TableCell sx={{ py: 1.5, fontWeight: 500 }}>{emp.first_name} {emp.last_name}</TableCell>
                          <TableCell sx={{ py: 1.5, color: '#475569' }}>{emp.department}</TableCell>
                          <TableCell sx={{ py: 1.5 }} align="right">
                            <Chip
                              label={emp.status}
                              size="small"
                              color={emp.status === 'Active' ? 'success' : 'default'}
                              sx={{ fontWeight: 600, fontSize: '0.75rem', height: 20 }}
                            />
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              ) : (
                <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%', color: '#94a3b8' }}>
                  No recent registrations
                </Box>
              )}
            </Box>
          </Paper>
        </Grid>
      </Grid>

      {/* Bottom Audit Activity Logs */}
      <Paper className="glass-panel" sx={{ p: 3, borderRadius: 3 }}>
        <Typography variant="h6" sx={{ fontWeight: 700, mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
          <HistoryIcon sx={{ color: '#0f172a' }} /> Security Activity Trails (Audit Logs)
        </Typography>
        <Box sx={{ overflowX: 'auto' }}>
          {recent_audit_logs && recent_audit_logs.length > 0 ? (
            <TableContainer>
              <Table size="small">
                <TableHead sx={{ bgcolor: 'rgba(15, 23, 42, 0.02)' }}>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 600 }}>Action</TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>Details</TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>User</TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>Timestamp</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {recent_audit_logs.map((logItem) => (
                    <TableRow key={logItem.id}>
                      <TableCell sx={{ py: 1.5 }}>
                        <Chip
                          label={logItem.action}
                          size="small"
                          sx={{
                            fontWeight: 700,
                            fontSize: '0.72rem',
                            bgcolor:
                              logItem.action.startsWith('CREATE') ? 'rgba(16, 185, 129, 0.15)' :
                              logItem.action.startsWith('DELETE') ? 'rgba(239, 68, 68, 0.15)' :
                              logItem.action.startsWith('UPDATE') ? 'rgba(59, 130, 246, 0.15)' : 'rgba(100, 116, 139, 0.15)',
                            color:
                              logItem.action.startsWith('CREATE') ? '#10b981' :
                              logItem.action.startsWith('DELETE') ? '#ef4444' :
                              logItem.action.startsWith('UPDATE') ? '#2563eb' : '#64748b'
                          }}
                        />
                      </TableCell>
                      <TableCell sx={{ color: '#334155' }}>{logItem.details}</TableCell>
                      <TableCell sx={{ color: '#64748b', fontWeight: 500 }}>
                        {logItem.user?.username || 'System'}
                      </TableCell>
                      <TableCell sx={{ color: '#64748b' }}>
                        {new Date(logItem.created_at).toLocaleString()}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          ) : (
            <Box sx={{ py: 4, textAlign: 'center', color: '#94a3b8' }}>
              No audit logs captured yet
            </Box>
          )}
        </Box>
      </Paper>
    </Box>
  );
}

export default Dashboard;
