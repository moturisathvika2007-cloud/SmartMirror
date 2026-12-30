
import React, { useState } from 'react';

import {
  Button,
  TextField,
  Container,
  Typography,
  Box,
  InputAdornment,
  IconButton,
  Paper,
  Divider
} from '@mui/material';

import { useNavigate } from 'react-router-dom';

import {
  signInWithEmailAndPassword,
  signOut
} from 'firebase/auth';

// FIXED FIREBASE IMPORT PATH
import { auth } from '../../firebase';

import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import MirrorIcon from '@mui/icons-material/AutoAwesome';
import PersonOutlineIcon from '@mui/icons-material/PersonOutline';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const validateEmail = (email) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  // REGISTERED USER LOGIN
  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');

    const cleanEmail = email.trim().toLowerCase();

    if (!cleanEmail || !password) {
      setError('Please enter your email and password');
      return;
    }

    if (!validateEmail(cleanEmail)) {
      setError('Please enter a valid email address');
      return;
    }

    try {
      setLoading(true);

      const userCredential =
        await signInWithEmailAndPassword(
          auth,
          cleanEmail,
          password
        );

      console.log('Login successful!');
      console.log('User:', userCredential.user);

      navigate('/admin/dashboard', { replace: true });

    } catch (error) {
      console.error('Login error:', error);

      if (
        error.code === 'auth/invalid-credential' ||
        error.code === 'auth/wrong-password'
      ) {
        setError('Incorrect email or password');

      } else if (error.code === 'auth/user-not-found') {
        setError('User not found. Please register first.');

      } else if (error.code === 'auth/invalid-email') {
        setError('Invalid email address');

      } else if (error.code === 'auth/too-many-requests') {
        setError('Too many attempts. Try again later.');

      } else if (error.code === 'auth/network-request-failed') {
        setError('Network error. Check your internet connection.');

      } else {
        setError('Login failed. Please try again.');
      }

    } finally {
      setLoading(false);
    }
  };

  // GUEST LOGIN
  const handleGuest = async () => {
    try {
      setError('');
      setLoading(true);

      // Sign out any previously authenticated user
      await signOut(auth);

      // Open common dashboard as guest
      navigate('/admin/dashboard', { replace: true });

    } catch (error) {
      console.error('Guest login error:', error);
      setError('Unable to continue as guest. Please try again.');

    } finally {
      setLoading(false);
    }
  };

  // INPUT FIELD DESIGN
  const inputStyle = {
    '& .MuiOutlinedInput-root': {
      color: '#ffffff',
      borderRadius: 2,

      '& fieldset': {
        borderColor: '#444'
      },

      '&:hover fieldset': {
        borderColor: '#e6a23c'
      },

      '&.Mui-focused fieldset': {
        borderColor: '#e6a23c'
      }
    },

    '& .MuiInputLabel-root': {
      color: '#aaaaaa'
    },

    '& .MuiInputLabel-root.Mui-focused': {
      color: '#e6a23c'
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        width: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #08090d, #171a22, #08090d)',
        p: 2
      }}
    >
      <Container maxWidth="xs">
        <Paper
          elevation={0}
          sx={{
            p: { xs: 3, sm: 4 },
            borderRadius: 4,
            background: 'rgba(30, 33, 42, 0.85)',
            border: '1px solid #373b45',
            backdropFilter: 'blur(15px)',
            boxShadow: '0 10px 40px rgba(0,0,0,0.5)'
          }}
        >

          {/* LOGO */}
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              mb: 3
            }}
          >
            <Box
              sx={{
                width: 75,
                height: 75,
                borderRadius: '50%',
                background: 'rgba(230,162,60,0.12)',
                border: '1px solid #e6a23c',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                mb: 2
              }}
            >
              <MirrorIcon
                sx={{
                  fontSize: 42,
                  color: '#e6a23c'
                }}
              />
            </Box>

            <Typography
              variant="h4"
              fontWeight="bold"
              sx={{ color: '#ffffff', letterSpacing: 2 }}
            >
              SMART MIRROR
            </Typography>

            <Typography
              sx={{
                color: '#aaaaaa',
                mt: 1,
                textAlign: 'center'
              }}
            >
              Your Personal Smart Assistant
            </Typography>
          </Box>

          <Divider sx={{ borderColor: '#383838', mb: 3 }} />

          {/* LOGIN HEADING */}
          <Typography
            variant="h5"
            fontWeight="bold"
            sx={{ color: '#ffffff', mb: 1 }}
          >
            Welcome Back!
          </Typography>

          <Typography sx={{ color: '#aaaaaa', mb: 3 }}>
            Login to access your Smart Mirror dashboard.
          </Typography>

          {/* LOGIN FORM */}
          <form onSubmit={handleLogin}>

            {/* EMAIL */}
            <TextField
              label="Email Address"
              type="email"
              fullWidth
              required
              margin="normal"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              sx={inputStyle}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <PersonOutlineIcon sx={{ color: '#e6a23c' }} />
                  </InputAdornment>
                )
              }}
            />

            {/* PASSWORD */}
            <TextField
              label="Password"
              type={showPassword ? 'text' : 'password'}
              fullWidth
              required
              margin="normal"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              sx={inputStyle}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <LockOutlinedIcon sx={{ color: '#e6a23c' }} />
                  </InputAdornment>
                ),

                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      edge="end"
                    >
                      {showPassword
                        ? <VisibilityOff sx={{ color: '#aaa' }} />
                        : <Visibility sx={{ color: '#aaa' }} />
                      }
                    </IconButton>
                  </InputAdornment>
                )
              }}
            />

            {/* ERROR MESSAGE */}
            {error && (
              <Typography
                color="error"
                textAlign="center"
                sx={{ mt: 2 }}
              >
                {error}
              </Typography>
            )}

            {/* LOGIN BUTTON */}
            <Button
              type="submit"
              fullWidth
              variant="contained"
              disabled={loading}
              sx={{
                mt: 3,
                py: 1.5,
                borderRadius: 2,
                background: '#e6a23c',
                color: '#111',
                fontWeight: 'bold',
                fontSize: '16px',

                '&:hover': {
                  background: '#c98a2e'
                }
              }}
            >
              {loading ? 'LOGGING IN...' : 'LOGIN'}
            </Button>
          </form>

          {/* SIGN UP */}
          <Box sx={{ textAlign: 'center', mt: 3 }}>
            <Typography sx={{ color: '#aaaaaa' }}>
              Don't have an account?
            </Typography>

            <Button
              onClick={() => navigate('/admin/register')}
              disabled={loading}
              sx={{
                color: '#e6a23c',
                fontWeight: 'bold',
                textTransform: 'none'
              }}
            >
              Create Account
            </Button>
          </Box>

          <Divider sx={{ borderColor: '#383838', my: 2 }} />

          {/* GUEST LOGIN */}
          <Button
            fullWidth
            variant="outlined"
            onClick={handleGuest}
            disabled={loading}
            sx={{
              py: 1.3,
              borderColor: '#777',
              color: '#ffffff',
              borderRadius: 2,
              textTransform: 'none',

              '&:hover': {
                borderColor: '#e6a23c',
                color: '#e6a23c'
              }
            }}
          >
            Continue as Guest
          </Button>

          {/* FOOTER */}
          <Typography
            sx={{
              color: '#777',
              textAlign: 'center',
              fontSize: 12,
              mt: 4
            }}
          >
            SMART MIRROR © 2026
          </Typography>

        </Paper>
      </Container>
    </Box>
  );
};

export default Login;
