import React from 'react';
import { Navigate } from 'react-router-dom';
import authService from '../services/authService';

const RoleRoute = ({ children, roles = [] }) => {
  if (!authService.isAuthenticated()) {
    return <Navigate to="/login" replace />;
  }

  const user = authService.getCurrentUser();
  if (!roles.includes(user?.role)) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

export default RoleRoute;
