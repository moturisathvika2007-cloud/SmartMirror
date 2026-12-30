
import React from 'react';
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate
} from 'react-router-dom';

import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import Categories from './pages/categories/Categories';
import Products from './pages/products/Products';
import Customers from './pages/customers/Customers';
import Settings from './pages/settings/Settings';
import Dashboard from './pages/dashboard/Dashboard';
import Orders from './pages/orders/Orders';
import Banners from './pages/banners/Banners';
import Todolist from './pages/todo/Todolist';

import { CssBaseline } from '@mui/material';
import ErrorBoundary from './components/ErrorBoundary';

function App() {
  return (
    <ErrorBoundary>
      <Router>
        <CssBaseline />

        <Routes>
          {/* Authentication */}
          <Route
            path="/admin/login"
            element={<Login />}
          />

          <Route
            path="/admin/register"
            element={<Register />}
          />

          {/* Home */}
          <Route
            path="/"
            element={<Navigate to="/admin/login" replace />}
          />

          {/* Dashboard */}
          <Route
            path="/admin/dashboard"
            element={<Dashboard />}
          >
            <Route index element={<Dashboard />} />
            <Route path="banners" element={<Banners />} />
            <Route path="orders" element={<Orders />} />
            <Route path="categories" element={<Categories />} />
            <Route path="products" element={<Products />} />
            <Route path="customers" element={<Customers />} />
            <Route path="settings" element={<Settings />} />
            <Route path="todo" element={<Todolist />} />
          </Route>

          {/* Unknown routes */}
          <Route
            path="*"
            element={<Navigate to="/admin/login" replace />}
          />

        </Routes>
      </Router>
    </ErrorBoundary>
  );
}

export default App;
