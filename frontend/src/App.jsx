import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import PrivateRoute from './components/PrivateRoute';
import RoleRoute from './components/RoleRoute';
import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import EmployeeList from './pages/EmployeeList';
import EmployeeForm from './pages/EmployeeForm';
import EmployeeDetail from './pages/EmployeeDetail';
import TeamAssign from './pages/TeamAssign';

function App() {
  return (
    <Router>
      <Routes>
        {/* Public Authentication endpoint */}
        <Route path="/login" element={<Login />} />

        {/* Protected Registration Portal paths */}
        <Route
          path="/dashboard"
          element={
            <PrivateRoute>
              <Layout>
                <Dashboard />
              </Layout>
            </PrivateRoute>
          }
        />
        <Route
          path="/employees"
          element={
            <RoleRoute roles={['admin', 'hr']}>
              <Layout>
                <EmployeeList />
              </Layout>
            </RoleRoute>
          }
        />
        <Route
          path="/employees/new"
          element={
            <RoleRoute roles={['admin', 'hr']}>
              <Layout>
                <EmployeeForm />
              </Layout>
            </RoleRoute>
          }
        />
        <Route
          path="/employees/edit/:id"
          element={
            <RoleRoute roles={['admin', 'hr']}>
              <Layout>
                <EmployeeForm />
              </Layout>
            </RoleRoute>
          }
        />
        <Route
          path="/teams/assign"
          element={
            <RoleRoute roles={['admin', 'hr']}>
              <Layout>
                <TeamAssign />
              </Layout>
            </RoleRoute>
          }
        />
        <Route
          path="/employees/:id"
          element={
            <PrivateRoute>
              <Layout>
                <EmployeeDetail />
              </Layout>
            </PrivateRoute>
          }
        />

        {/* Default route redirect */}
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </Router>
  );
}

export default App;
