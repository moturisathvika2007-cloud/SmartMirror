import React, { useState } from 'react';
import { Button, TextField, Container, Typography, Box, InputAdornment, IconButton } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  const validateEmail = (email) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  const handleLogin = (e) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please enter email and password');
      return;
    }
    if (!validateEmail(email)) {
      setError('Please enter a valid email ID');
      return;
    }
    setError('');
    navigate('/admin/dashboard');
  };

  return (
    <Box sx={{ minHeight: '100vh', minWidth: '100vw', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <Container maxWidth="xs">
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', width: '100%' }}>
          <Typography variant="h5" align="center" sx={{ mb: 2 }}>Admin Login</Typography>
          <form style={{ width: '100%' }} onSubmit={handleLogin}>
            <TextField label="Email" fullWidth margin="normal" value={email} onChange={e => setEmail(e.target.value)} />
            <TextField
              label="Password"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={e => setPassword(e.target.value)}
              fullWidth
              margin="normal"
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton 
                      onClick={() => setShowPassword(v => !v)} 
                      edge="end" 
                      disableRipple
                      sx={{ 
                        '&:hover': { 
                          backgroundColor: 'transparent' 
                        },
                        '&:focus': { 
                          backgroundColor: 'transparent' 
                        }
                      }}
                    >
                      {showPassword ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                )
              }}
            />
            {error && <Typography color="error" align="center">{error}</Typography>}
            <Button type="submit" variant="contained" fullWidth sx={{ mt: 2, bgcolor: '#CD8429', '&:hover': { bgcolor: '#B67324' } }}>Login</Button>
          </form>
          <Typography align="center" sx={{ mt: 2 }}>
            Don't have an account?
          </Typography>
          <Box sx={{ display: 'flex', justifyContent: 'center', mt: 1 }}>
            <Button variant="text" sx={{ color: '#CD8429' }} onClick={() => navigate('/admin/register')}>
              Sign Up
            </Button>
          </Box>
        </Box>
      </Container>
    </Box>
  );
};

export default Login;
