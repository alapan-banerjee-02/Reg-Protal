import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  TextField,
  MenuItem,
  Button,
  IconButton,
  Chip,
  Typography,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Snackbar,
  Alert,
  InputAdornment,
  Grid,
  Avatar,
  Skeleton,
  Tooltip
} from '@mui/material';
import {
  Search as SearchIcon,
  Visibility as ViewIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Add as AddIcon,
  Clear as ClearIcon,
  People as PeopleIcon,
  FilterAlt as FilterIcon
} from '@mui/icons-material';
import employeeService from '../services/employeeService';

const DEPARTMENTS = ['Engineering', 'Human Resources', 'Finance', 'Marketing', 'Sales', 'Product', 'Operations'];

const DEPT_COLORS = {
  'Engineering':      { bg: '#dbeafe', color: '#1d4ed8' },
  'Human Resources':  { bg: '#fce7f3', color: '#be185d' },
  'Finance':          { bg: '#d1fae5', color: '#065f46' },
  'Marketing':        { bg: '#fef3c7', color: '#b45309' },
  'Sales':            { bg: '#ede9fe', color: '#6d28d9' },
  'Product':          { bg: '#e0f2fe', color: '#0369a1' },
  'Operations':       { bg: '#ffedd5', color: '#9a3412' },
};

const AVATAR_COLORS = ['#6366f1','#8b5cf6','#ec4899','#14b8a6','#f59e0b','#10b981','#3b82f6','#ef4444'];
const getAvatarColor = (name = '') => AVATAR_COLORS[name.charCodeAt(0) % AVATAR_COLORS.length];
const getInitials   = (first = '', last = '') => `${first.charAt(0)}${last.charAt(0)}`.toUpperCase();

/* Skeleton placeholder rows */
const SkeletonRows = ({ count }) => (
  <>
    {Array.from({ length: count }).map((_, i) => (
      <TableRow key={i}>
        {[130, 80, 160, 110, 100, 120, 70, 90].map((w, j) => (
          <TableCell key={j} sx={{ py: 2 }}>
            <Skeleton animation="wave" width={w} height={20} sx={{ borderRadius: 1 }} />
          </TableCell>
        ))}
      </TableRow>
    ))}
  </>
);

function EmployeeList() {
  const navigate = useNavigate();
  const [employees,   setEmployees]   = useState([]);
  const [total,       setTotal]       = useState(0);
  const [page,        setPage]        = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [search,      setSearch]      = useState('');
  const [department,  setDepartment]  = useState('');
  const [status,      setStatus]      = useState('');
  const [loading,     setLoading]     = useState(true);
  const [error,       setError]       = useState('');
  const [deleteOpen,  setDeleteOpen]  = useState(false);
  const [selectedEmp, setSelectedEmp] = useState(null);
  const [toast,       setToast]       = useState({ open: false, message: '', severity: 'success' });

  const fetchEmployees = useCallback(async () => {
    setLoading(true);
    try {
      const res = await employeeService.getEmployees({ page: page + 1, limit: rowsPerPage, search, department, status });
      setEmployees(res.employees || []);
      setTotal(res.total || 0);
    } catch (err) {
      setError('Failed to load employee records.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [page, rowsPerPage, search, department, status]);

  useEffect(() => {
    const t = setTimeout(() => fetchEmployees(), 400);
    return () => clearTimeout(t);
  }, [fetchEmployees]);

  const handleOpenDelete  = (emp) => { setSelectedEmp(emp); setDeleteOpen(true); };
  const handleCloseDelete = ()    => { setDeleteOpen(false); setSelectedEmp(null); };
  const handleClearFilters = ()   => { setSearch(''); setDepartment(''); setStatus(''); setPage(0); };

  const handleDeleteConfirm = async () => {
    if (!selectedEmp) return;
    try {
      await employeeService.deleteEmployee(selectedEmp.id);
      setToast({ open: true, message: 'Employee deleted successfully.', severity: 'success' });
      if (employees.length === 1 && page > 0) setPage(page - 1);
      else fetchEmployees();
    } catch (err) {
      setToast({ open: true, message: err.response?.data?.error || 'Failed to delete employee.', severity: 'error' });
    } finally {
      handleCloseDelete();
    }
  };

  const hasFilters = !!(search || department || status);

  return (
    <Box sx={{ width: '100%' }}>

      {/* ── Page Header ── */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 3 }}>
        <Box>
          <Typography variant="h5" sx={{ fontWeight: 800, color: '#0f172a', mb: 0.4 }}>
            Employee Directory
          </Typography>
          <Typography variant="body2" sx={{ color: '#64748b' }}>
            {total > 0 ? `${total} employee${total !== 1 ? 's' : ''} registered` : 'Manage your organisation\'s workforce'}
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => navigate('/employees/new')}
          sx={{
            background: 'linear-gradient(135deg, #3b82f6, #6366f1)',
            borderRadius: 2.5, textTransform: 'none', fontWeight: 700,
            px: 3, py: 1.2,
            boxShadow: '0 8px 20px -6px rgba(99,102,241,0.5)',
            '&:hover': { background: 'linear-gradient(135deg, #2563eb, #4f46e5)', transform: 'translateY(-1px)' },
            transition: 'all 0.2s'
          }}
        >
          Add Employee
        </Button>
      </Box>

      {/* ── Filter Panel ── */}
      <Paper sx={{
        p: 2.5, mb: 3, borderRadius: 3,
        border: '1px solid rgba(99,102,241,0.1)',
        boxShadow: '0 2px 12px rgba(0,0,0,0.04)'
      }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
          <FilterIcon sx={{ color: '#6366f1', fontSize: 18 }} />
          <Typography variant="subtitle2" sx={{ color: '#475569', fontWeight: 700 }}>Filters</Typography>
          {hasFilters && (
            <Chip
              label="Clear all"
              size="small"
              onDelete={handleClearFilters}
              onClick={handleClearFilters}
              sx={{ ml: 'auto', fontSize: '0.75rem', height: 24 }}
            />
          )}
        </Box>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} sm={5}>
            <TextField
              fullWidth size="small"
              placeholder="Search by name, email or ID…"
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(0); }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon sx={{ color: '#94a3b8', fontSize: 18 }} />
                  </InputAdornment>
                ),
                endAdornment: search ? (
                  <InputAdornment position="end">
                    <IconButton size="small" onClick={() => { setSearch(''); setPage(0); }}>
                      <ClearIcon sx={{ fontSize: 15 }} />
                    </IconButton>
                  </InputAdornment>
                ) : null
              }}
              sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
            />
          </Grid>
          <Grid item xs={12} sm={3.5}>
            <TextField
              select fullWidth size="small" label="Department"
              value={department}
              onChange={(e) => { setDepartment(e.target.value); setPage(0); }}
              sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
            >
              <MenuItem value="">All Departments</MenuItem>
              {DEPARTMENTS.map((d) => <MenuItem key={d} value={d}>{d}</MenuItem>)}
            </TextField>
          </Grid>
          <Grid item xs={12} sm={3.5}>
            <TextField
              select fullWidth size="small" label="Status"
              value={status}
              onChange={(e) => { setStatus(e.target.value); setPage(0); }}
              sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
            >
              <MenuItem value="">All Statuses</MenuItem>
              <MenuItem value="Active">Active</MenuItem>
              <MenuItem value="Inactive">Inactive</MenuItem>
            </TextField>
          </Grid>
        </Grid>
      </Paper>

      {/* ── Employee Table ── */}
      <Paper sx={{
        borderRadius: 3, overflow: 'hidden',
        border: '1px solid rgba(0,0,0,0.06)',
        boxShadow: '0 4px 20px rgba(0,0,0,0.04)'
      }}>
        {error ? (
          <Alert severity="error" sx={{ m: 2 }}>{error}</Alert>
        ) : (
          <TableContainer>
            <Table sx={{ minWidth: 800 }}>
              <TableHead>
                <TableRow sx={{ bgcolor: '#f8fafc' }}>
                  {['Employee','ID','Email','Mobile','Department','Designation','Team Lead','Status','Actions'].map((h, i) => (
                    <TableCell
                      key={h}
                      align={h === 'Actions' ? 'center' : 'left'}
                      sx={{
                        fontWeight: 700, color: '#475569', fontSize: '0.73rem',
                        textTransform: 'uppercase', letterSpacing: '0.5px',
                        py: 2, ...(h === 'Actions' ? { width: 140 } : {})
                      }}
                    >
                      {h}
                    </TableCell>
                  ))}
                </TableRow>
              </TableHead>
              <TableBody>
                {loading ? (
                  <SkeletonRows count={Math.min(rowsPerPage, 6)} />
                ) : employees.length > 0 ? (
                  employees.map((emp) => {
                    const dept = DEPT_COLORS[emp.department] || { bg: '#f1f5f9', color: '#475569' };
                    return (
                      <TableRow
                        key={emp.id}
                        hover
                        sx={{
                          cursor: 'pointer',
                          '&:last-child td': { border: 0 },
                          '&:hover': { bgcolor: 'rgba(99,102,241,0.025)' },
                          transition: 'background 0.15s'
                        }}
                        onClick={() => navigate(`/employees/${emp.id}`)}
                      >
                        {/* Employee name + avatar */}
                        <TableCell sx={{ py: 1.5 }}>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                            <Avatar sx={{
                              width: 36, height: 36,
                              bgcolor: getAvatarColor(emp.first_name),
                              fontSize: '0.8rem', fontWeight: 800
                            }}>
                              {getInitials(emp.first_name, emp.last_name)}
                            </Avatar>
                            <Box>
                              <Typography variant="body2" sx={{ fontWeight: 700, color: '#0f172a', lineHeight: 1.2 }}>
                                {emp.first_name} {emp.last_name}
                              </Typography>
                              <Typography variant="caption" sx={{ color: '#94a3b8' }}>
                                {emp.gender}
                              </Typography>
                            </Box>
                          </Box>
                        </TableCell>

                        {/* Employee ID */}
                        <TableCell>
                          <Typography variant="body2" sx={{
                            fontWeight: 700, fontFamily: 'monospace',
                            color: '#6366f1', fontSize: '0.8rem',
                            bgcolor: '#eef2ff', px: 1, py: 0.3, borderRadius: 1, display: 'inline'
                          }}>
                            {emp.employee_id}
                          </Typography>
                        </TableCell>

                        <TableCell>
                          <Typography variant="body2" sx={{ color: '#475569', fontSize: '0.85rem' }}>
                            {emp.email}
                          </Typography>
                        </TableCell>

                        <TableCell>
                          <Typography variant="body2" sx={{ color: '#475569', fontSize: '0.85rem' }}>
                            {emp.mobile_number}
                          </Typography>
                        </TableCell>

                        {/* Department chip */}
                        <TableCell>
                          <Chip
                            label={emp.department}
                            size="small"
                            sx={{
                              bgcolor: dept.bg, color: dept.color,
                              fontWeight: 700, fontSize: '0.72rem', height: 22, border: 'none'
                            }}
                          />
                        </TableCell>

                        <TableCell>
                          <Typography variant="body2" sx={{ color: '#475569', fontSize: '0.85rem' }}>
                            {emp.designation}
                          </Typography>
                        </TableCell>

                        <TableCell>
                          <Typography variant="body2" sx={{ color: '#475569', fontSize: '0.85rem' }}>
                            {emp.team_lead_email || '—'}
                          </Typography>
                        </TableCell>

                        {/* Status dot */}
                        <TableCell>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8 }}>
                            <Box sx={{
                              width: 8, height: 8, borderRadius: '50%',
                              bgcolor: emp.status === 'Active' ? '#10b981' : '#94a3b8',
                              boxShadow: emp.status === 'Active' ? '0 0 0 3px rgba(16,185,129,0.2)' : 'none'
                            }} />
                            <Typography variant="body2" sx={{
                              fontWeight: 600, fontSize: '0.82rem',
                              color: emp.status === 'Active' ? '#065f46' : '#64748b'
                            }}>
                              {emp.status}
                            </Typography>
                          </Box>
                        </TableCell>

                        {/* Actions */}
                        <TableCell align="center" onClick={(e) => e.stopPropagation()}>
                          <Box sx={{ display: 'flex', justifyContent: 'center', gap: 0.5 }}>
                            <Tooltip title="View Details">
                              <IconButton size="small" onClick={() => navigate(`/employees/${emp.id}`)}
                                sx={{ color: '#3b82f6', bgcolor: 'rgba(59,130,246,0.08)', width: 30, height: 30,
                                  '&:hover': { bgcolor: 'rgba(59,130,246,0.18)' } }}>
                                <ViewIcon sx={{ fontSize: 15 }} />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="Edit Profile">
                              <IconButton size="small" onClick={() => navigate(`/employees/edit/${emp.id}`)}
                                sx={{ color: '#f59e0b', bgcolor: 'rgba(245,158,11,0.08)', width: 30, height: 30,
                                  '&:hover': { bgcolor: 'rgba(245,158,11,0.18)' } }}>
                                <EditIcon sx={{ fontSize: 15 }} />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="Delete Employee">
                              <IconButton size="small" onClick={() => handleOpenDelete(emp)}
                                sx={{ color: '#ef4444', bgcolor: 'rgba(239,68,68,0.08)', width: 30, height: 30,
                                  '&:hover': { bgcolor: 'rgba(239,68,68,0.18)' } }}>
                                <DeleteIcon sx={{ fontSize: 15 }} />
                              </IconButton>
                            </Tooltip>
                          </Box>
                        </TableCell>
                      </TableRow>
                    );
                  })
                ) : (
                  /* Empty state */
                  <TableRow>
                    <TableCell colSpan={9} align="center" sx={{ py: 10 }}>
                      <PeopleIcon sx={{ fontSize: 56, color: '#e2e8f0', mb: 2, display: 'block', mx: 'auto' }} />
                      <Typography variant="body1" sx={{ fontWeight: 800, color: '#94a3b8', mb: 0.5 }}>
                        {hasFilters ? 'No results found' : 'No employees yet'}
                      </Typography>
                      <Typography variant="body2" sx={{ color: '#cbd5e1', mb: 2.5 }}>
                        {hasFilters ? 'Try adjusting your search or filter criteria.' : 'Get started by adding your first employee.'}
                      </Typography>
                      {!hasFilters && (
                        <Button
                          variant="contained"
                          size="small"
                          startIcon={<AddIcon />}
                          onClick={() => navigate('/employees/new')}
                          sx={{
                            background: 'linear-gradient(135deg, #3b82f6, #6366f1)',
                            textTransform: 'none', borderRadius: 2, fontWeight: 700
                          }}
                        >
                          Add First Employee
                        </Button>
                      )}
                      {hasFilters && (
                        <Button variant="text" size="small" onClick={handleClearFilters}
                          sx={{ textTransform: 'none', color: '#6366f1', fontWeight: 600 }}>
                          Clear Filters
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
        )}

        <TablePagination
          rowsPerPageOptions={[5, 10, 25]}
          component="div"
          count={total}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={(_, p) => setPage(p)}
          onRowsPerPageChange={(e) => { setRowsPerPage(parseInt(e.target.value, 10)); setPage(0); }}
          sx={{ borderTop: '1px solid rgba(0,0,0,0.06)' }}
        />
      </Paper>

      {/* ── Delete Confirmation ── */}
      <Dialog open={deleteOpen} onClose={handleCloseDelete} PaperProps={{ sx: { borderRadius: 3, p: 1 } }}>
        <DialogTitle sx={{ fontWeight: 800, color: '#0f172a', pb: 1 }}>
          ⚠️ Confirm Deletion
        </DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to permanently delete the profile of{' '}
            <strong>{selectedEmp?.first_name} {selectedEmp?.last_name}</strong>{' '}
            (<code style={{ background: '#f1f5f9', padding: '1px 4px', borderRadius: 4 }}>{selectedEmp?.employee_id}</code>)?
            <br /><br />
            <span style={{ color: '#ef4444', fontSize: '0.85rem' }}>
              This action cannot be undone and will be recorded in audit logs.
            </span>
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ p: 2, pt: 0, gap: 1 }}>
          <Button onClick={handleCloseDelete}
            sx={{ textTransform: 'none', fontWeight: 600, borderRadius: 2, color: '#64748b' }}>
            Cancel
          </Button>
          <Button onClick={handleDeleteConfirm} variant="contained" color="error"
            sx={{ textTransform: 'none', fontWeight: 700, borderRadius: 2, px: 3 }}>
            Delete Employee
          </Button>
        </DialogActions>
      </Dialog>

      {/* ── Toast ── */}
      <Snackbar
        open={toast.open}
        autoHideDuration={4000}
        onClose={() => setToast({ ...toast, open: false })}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert severity={toast.severity} sx={{ width: '100%', borderRadius: 2, fontWeight: 600 }}>
          {toast.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}

export default EmployeeList;
