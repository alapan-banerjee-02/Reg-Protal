import API from './api';

const teamService = {
  getTeamLeads: async () => {
    const response = await API.get('/teams/leads');
    return response.data.team_leads || [];
  },

  getEmployeesForAssignment: async (params) => {
    const response = await API.get('/teams/employees', { params });
    return response.data;
  },

  assignTeam: async (employeeIds, teamLeadEmail) => {
    const response = await API.put('/teams/assign', {
      employee_ids: employeeIds,
      team_lead_email: teamLeadEmail
    });
    return response.data;
  }
};

export default teamService;
