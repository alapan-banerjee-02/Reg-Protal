import API from './api';

const employeeService = {
  getEmployees: async (params) => {
    const response = await API.get('/employees', { params });
    return response.data;
  },

  getEmployeeById: async (id) => {
    const response = await API.get(`/employees/${id}`);
    return response.data;
  },

  createEmployee: async (data) => {
    const response = await API.post('/employees', data);
    return response.data;
  },

  updateEmployee: async (id, data) => {
    const response = await API.put(`/employees/${id}`, data);
    return response.data;
  },

  deleteEmployee: async (id) => {
    const response = await API.delete(`/employees/${id}`);
    return response.data;
  },

  getDashboardData: async () => {
    const response = await API.get('/dashboard');
    return response.data;
  }
};

export default employeeService;
