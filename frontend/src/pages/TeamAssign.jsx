import React, { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  Avatar,
  Box,
  Button,
  Checkbox,
  Chip,
  CircularProgress,
  InputAdornment,
  MenuItem,
  Paper,
  Snackbar,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  TextField,
  Typography
} from '@mui/material';
import {
  Groups as GroupsIcon,
  Search as SearchIcon,
  AssignmentInd as AssignIcon
} from '@mui/icons-material';
import teamService from '../services/teamService';

const AVATAR_COLORS = ['#6366f1', '#8b5cf6', '#ec4899', '#14b8a6', '#f59e0b', '#10b981', '#3b82f6', '#ef4444'];
const getAvatarColor = (name = '') => AVATAR_COLORS[name.charCodeAt(0) % AVATAR_COLORS.length];
const getInitials = (first = '', last = '') => `${first.charAt(0)}${last.charAt(0)}`.toUpperCase();

function TeamAssign() {
  const [teamLeads, setTeamLeads] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [search, setSearch] = useState('');
  const [selectedLead, setSelectedLead] = useState('');
  const [selectedIds, setSelectedIds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [toast, setToast] = useState({ open: false, message: '', severity: 'success' });

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [leads, employeeRes] = await Promise.all([
        teamService.getTeamLeads(),
        teamService.getEmployeesForAssignment({
          page: page + 1,
          limit: rowsPerPage,
          search
        })
      ]);
      setTeamLeads(leads);
      setEmployees(employeeRes.employees || []);
      setTotal(employeeRes.total || 0);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to load team assignment data.');
    } finally {
      setLoading(false);
    }
  }, [page, rowsPerPage, search]);

  useEffect(() => {
    const timer = setTimeout(() => fetchData(), 300);
    return () => clearTimeout(timer);
  }, [fetchData]);

  const handleSelectAll = (event) => {
    if (event.target.checked) {
      setSelectedIds(employees.map((emp) => emp.id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleSelectOne = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleAssign = async () => {
    if (selectedIds.length === 0) {
      setToast({ open: true, message: 'Select at least one employee.', severity: 'warning' });
      return;
    }
    if (!selectedLead) {
      setToast({ open: true, message: 'Select a team lead to assign.', severity: 'warning' });
      return;
    }

    setSaving(true);
    try {
      await teamService.assignTeam(selectedIds, selectedLead);
      setToast({
        open: true,
        message: `Assigned ${selectedIds.length} employee(s) successfully.`,
        severity: 'success'
      });
      setSelectedIds([]);
      fetchData();
    } catch (err) {
      setToast({
        open: true,
        message: err.response?.data?.error || 'Team assignment failed.',
        severity: 'error'
      });
    } finally {
      setSaving(false);
    }
  };

  const handleUnassign = async () => {
    if (selectedIds.length === 0) {
      setToast({ open: true, message: 'Select at least one employee.', severity: 'warning' });
      return;
    }

    setSaving(true);
    try {
      await teamService.assignTeam(selectedIds, '');
      setToast({
        open: true,
        message: `Removed team lead from ${selectedIds.length} employee(s).`,
        severity: 'success'
      });
      setSelectedIds([]);
      fetchData();
    } catch (err) {
      setToast({
        open: true,
        message: err.response?.data?.error || 'Failed to remove team assignment.',
        severity: 'error'
      });
    } finally {
      setSaving(false);
    }
  };

  const allSelected = employees.length > 0 && selectedIds.length === employees.length;

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 3, gap: 2, flexWrap: 'wrap' }}>
        <Box>
          <Typography variant="h5" sx={{ fontWeight: 800, color: '#0f172a', mb: 0.4 }}>
            Team Assignment
          </Typography>
          <Typography variant="body2" sx={{ color: '#64748b' }}>
            Assign employees to team leads. Only Admin and HR can manage team assignments.
          </Typography>
        </Box>
        <Chip
          icon={<GroupsIcon />}
          label={`${teamLeads.length} team lead${teamLeads.length !== 1 ? 's' : ''} available`}
          sx={{ bgcolor: '#ede9fe', color: '#6d28d9', fontWeight: 700 }}
        />
      </Box>

      <Paper sx={{ p: 3, mb: 3, borderRadius: 3, border: '1px solid rgba(99,102,241,0.12)' }}>
        <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#475569', mb: 2 }}>
          Assignment Controls
        </Typography>
        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'center' }}>
          <TextField
            select
            label="Team Lead"
            value={selectedLead}
            onChange={(e) => setSelectedLead(e.target.value)}
            sx={{ minWidth: 280 }}
            helperText={teamLeads.length === 0 ? 'No team lead users found. Create a user with Team Lead role first.' : 'Choose who will lead the selected employees'}
          >
            <MenuItem value="">Select team lead</MenuItem>
            {teamLeads.map((lead) => (
              <MenuItem key={lead.id} value={lead.email}>
                {lead.username} ({lead.email})
              </MenuItem>
            ))}
          </TextField>

          <Button
            variant="contained"
            startIcon={saving ? <CircularProgress size={18} color="inherit" /> : <AssignIcon />}
            disabled={saving || teamLeads.length === 0}
            onClick={handleAssign}
            sx={{
              background: 'linear-gradient(135deg, #3b82f6, #6366f1)',
              textTransform: 'none',
              fontWeight: 700,
              borderRadius: 2,
              px: 3
            }}
          >
            Assign Selected
          </Button>

          <Button
            variant="outlined"
            disabled={saving}
            onClick={handleUnassign}
            sx={{ textTransform: 'none', fontWeight: 600, borderRadius: 2 }}
          >
            Remove Assignment
          </Button>

          <Chip
            label={`${selectedIds.length} selected`}
            size="small"
            sx={{ fontWeight: 700, bgcolor: '#f1f5f9' }}
          />
        </Box>
      </Paper>

      <Paper sx={{ borderRadius: 3, overflow: 'hidden', border: '1px solid rgba(0,0,0,0.06)' }}>
        <Box sx={{ p: 2.5, borderBottom: '1px solid #e2e8f0' }}>
          <TextField
            fullWidth
            size="small"
            placeholder="Search employees by name, email or ID..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(0); }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon sx={{ color: '#94a3b8', fontSize: 18 }} />
                </InputAdornment>
              )
            }}
            sx={{ maxWidth: 420, '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
          />
        </Box>

        {error ? (
          <Alert severity="error" sx={{ m: 2 }}>{error}</Alert>
        ) : (
          <>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow sx={{ bgcolor: '#f8fafc' }}>
                    <TableCell padding="checkbox">
                      <Checkbox
                        checked={allSelected}
                        indeterminate={selectedIds.length > 0 && !allSelected}
                        onChange={handleSelectAll}
                      />
                    </TableCell>
                    {['Employee', 'Department', 'Designation', 'Current Team Lead', 'Status'].map((header) => (
                      <TableCell key={header} sx={{ fontWeight: 700, color: '#475569', fontSize: '0.73rem', textTransform: 'uppercase' }}>
                        {header}
                      </TableCell>
                    ))}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={6} align="center" sx={{ py: 6 }}>
                        <CircularProgress size={36} sx={{ color: '#6366f1' }} />
                      </TableCell>
                    </TableRow>
                  ) : employees.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} align="center" sx={{ py: 6, color: '#94a3b8' }}>
                        No employees found.
                      </TableCell>
                    </TableRow>
                  ) : (
                    employees.map((emp) => (
                      <TableRow key={emp.id} hover selected={selectedIds.includes(emp.id)}>
                        <TableCell padding="checkbox">
                          <Checkbox
                            checked={selectedIds.includes(emp.id)}
                            onChange={() => handleSelectOne(emp.id)}
                          />
                        </TableCell>
                        <TableCell>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                            <Avatar sx={{ width: 34, height: 34, bgcolor: getAvatarColor(emp.first_name), fontSize: '0.75rem', fontWeight: 800 }}>
                              {getInitials(emp.first_name, emp.last_name)}
                            </Avatar>
                            <Box>
                              <Typography variant="body2" sx={{ fontWeight: 700 }}>{emp.first_name} {emp.last_name}</Typography>
                              <Typography variant="caption" sx={{ color: '#94a3b8' }}>{emp.email}</Typography>
                            </Box>
                          </Box>
                        </TableCell>
                        <TableCell>{emp.department}</TableCell>
                        <TableCell>{emp.designation}</TableCell>
                        <TableCell>
                          {emp.team_lead_email ? (
                            <Chip label={emp.team_lead_email} size="small" sx={{ bgcolor: '#dbeafe', color: '#1d4ed8', fontWeight: 600 }} />
                          ) : (
                            <Typography variant="body2" sx={{ color: '#94a3b8' }}>Not assigned</Typography>
                          )}
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={emp.status}
                            size="small"
                            sx={{
                              bgcolor: emp.status === 'Active' ? '#d1fae5' : '#f1f5f9',
                              color: emp.status === 'Active' ? '#065f46' : '#64748b',
                              fontWeight: 700
                            }}
                          />
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </TableContainer>

            <TablePagination
              component="div"
              count={total}
              page={page}
              onPageChange={(_, newPage) => setPage(newPage)}
              rowsPerPage={rowsPerPage}
              onRowsPerPageChange={(e) => { setRowsPerPage(parseInt(e.target.value, 10)); setPage(0); }}
              rowsPerPageOptions={[10, 25, 50]}
            />
          </>
        )}
      </Paper>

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

export default TeamAssign;
