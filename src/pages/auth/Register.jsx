
import React, { useState } from 'react';

import {
  Box,
  Container,
  Typography,
  TextField,
  Button,
  InputAdornment,
  IconButton,
  Paper,
  Divider
} from '@mui/material';

import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import PersonOutlineIcon from '@mui/icons-material/PersonOutline';
import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';

import { useNavigate } from 'react-router-dom';

import {
  createUserWithEmailAndPassword,
  updateProfile,
  signOut
} from 'firebase/auth';

import {
  doc,
  setDoc,
  serverTimestamp
} from 'firebase/firestore';

// Correct Firebase import path
import { auth, db } from '../../firebase';

const Register = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const navigate = useNavigate();

  const validateEmail = (email) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');

    if (
      !name.trim() ||
      !email.trim() ||
      !password ||
      !confirmPassword
    ) {
      setError('Please fill all fields');
      return;
    }

    if (!validateEmail(email.trim())) {
      setError('Please enter a valid email address');
      return;
    }

    if (password.length < 6) {
      setError('Password must contain at least 6 characters');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    try {
      setLoading(true);

      const userCredential =
        await createUserWithEmailAndPassword(
          auth,
          email.trim().toLowerCase(),
          password
        );

      const firebaseUser = userCredential.user;

      await updateProfile(firebaseUser, {
        displayName: name.trim()
      });

      await setDoc(
        doc(db, 'users', firebaseUser.uid),
        {
          uid: firebaseUser.uid,
          name: name.trim(),
          email: email.trim().toLowerCase(),
          createdAt: serverTimestamp()
        }
      );

      await signOut(auth);

      setSuccess(true);

      setTimeout(() => {
        navigate('/admin/login', { replace: true });
      }, 1500);

    } catch (error) {
      console.error('Registration error:', error);

      if (error.code === 'auth/email-already-in-use') {
        setError('This email is already registered');
      } else if (error.code === 'auth/invalid-email') {
        setError('Invalid email address');
      } else if (error.code === 'auth/weak-password') {
        setError('Please choose a stronger password');
      } else if (
        error.code === 'permission-denied' ||
        error.code === 'firestore/permission-denied'
      ) {
        setError(
          'Firestore permission denied. Check your database rules.'
        );
      } else {
        setError(error.message || 'Registration failed');
      }

    } finally {
      setLoading(false);
    }
  };

  const inputStyle = {
    '& .MuiOutlinedInput-root': {
      color: '#ffffff',
      borderRadius: 2,

      '& fieldset': {
        borderColor: '#444'
      },

      '&:hover fieldset': {
        borderColor: '#CD8429'
      },

      '&.Mui-focused fieldset': {
        borderColor: '#CD8429'
      }
    },

    '& .MuiInputLabel-root': {
      color: '#aaaaaa'
    },

    '& .MuiInputLabel-root.Mui-focused': {
      color: '#CD8429'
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
            background: 'rgba(30, 33, 42, 0.9)',
            border: '1px solid #373b45',
            backdropFilter: 'blur(15px)',
            boxShadow: '0 10px 40px rgba(0,0,0,0.5)'
          }}
        >
          {/* SMART MIRROR LOGO */}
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
                width: 70,
                height: 70,
                borderRadius: '50%',
                background: 'rgba(205,132,41,0.12)',
                border: '1px solid #CD8429',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                mb: 2
              }}
            >
              <AutoAwesomeIcon
                sx={{
                  fontSize: 40,
                  color: '#CD8429'
                }}
              />
            </Box>

            <Typography
              variant="h4"
              fontWeight="bold"
              sx={{
                color: '#ffffff',
                letterSpacing: 2
              }}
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

          {/* REGISTER HEADING */}
          <Typography
            variant="h5"
            fontWeight="bold"
            sx={{
              color: '#ffffff',
              mb: 1
            }}
          >
            Create Account
          </Typography>

          <Typography
            sx={{
              color: '#aaaaaa',
              mb: 2
            }}
          >
            Register to experience Smart Mirror.
          </Typography>

          {/* REGISTRATION FORM */}
          <form onSubmit={handleRegister}>

            {/* FULL NAME */}
            <TextField
              label="Full Name"
              fullWidth
              required
              margin="normal"
              value={name}
              onChange={(e) => setName(e.target.value)}
              sx={inputStyle}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <PersonOutlineIcon sx={{ color: '#CD8429' }} />
                  </InputAdornment>
                )
              }}
            />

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
                    <EmailOutlinedIcon sx={{ color: '#CD8429' }} />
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
                    <LockOutlinedIcon sx={{ color: '#CD8429' }} />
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

            {/* CONFIRM PASSWORD */}
            <TextField
              label="Confirm Password"
              type={showConfirmPassword ? 'text' : 'password'}
              fullWidth
              required
              margin="normal"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              sx={inputStyle}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <LockOutlinedIcon sx={{ color: '#CD8429' }} />
                  </InputAdornment>
                ),

                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      type="button"
                      onClick={() =>
                        setShowConfirmPassword(!showConfirmPassword)
                      }
                      edge="end"
                    >
                      {showConfirmPassword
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
                align="center"
                sx={{ mt: 2 }}
              >
                {error}
              </Typography>
            )}

            {/* SUCCESS MESSAGE */}
            {success && (
              <Typography
                align="center"
                sx={{
                  color: '#4caf50',
                  mt: 2
                }}
              >
                Registration successful! Redirecting to login...
              </Typography>
            )}

            {/* REGISTER BUTTON */}
            <Button
              type="submit"
              variant="contained"
              fullWidth
              disabled={loading || success}
              sx={{
                mt: 3,
                py: 1.5,
                borderRadius: 2,
                bgcolor: '#CD8429',
                color: '#111',
                fontWeight: 'bold',
                fontSize: '16px',

                '&:hover': {
                  bgcolor: '#B67324'
                }
              }}
            >
              {loading ? 'CREATING ACCOUNT...' : 'CREATE ACCOUNT'}
            </Button>
          </form>

          {/* LOGIN NAVIGATION */}
          <Box sx={{ textAlign: 'center', mt: 3 }}>
            <Typography sx={{ color: '#aaaaaa' }}>
              Already have an account?
            </Typography>

            <Button
              variant="text"
              sx={{
                color: '#CD8429',
                fontWeight: 'bold',
                textTransform: 'none'
              }}
              onClick={() => navigate('/admin/login')}
            >
              Login
            </Button>
          </Box>

          {/* FOOTER */}
          <Typography
            sx={{
              color: '#777',
              textAlign: 'center',
              fontSize: 12,
              mt: 3
            }}
          >
            SMART MIRROR © 2026
          </Typography>
        </Paper>
      </Container>
    </Box>
  );
};

export default Register;
