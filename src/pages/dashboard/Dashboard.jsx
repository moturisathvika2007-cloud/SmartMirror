
import React, { useState, useEffect } from 'react';

import {
  Box, Grid, Paper, Typography, Button, TextField,
  IconButton, Switch, Avatar, Dialog, DialogTitle,
  DialogContent, DialogActions, Divider, Chip
} from '@mui/material';

import DashboardIcon from '@mui/icons-material/Dashboard';
import WbSunnyIcon from '@mui/icons-material/WbSunny';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import ChecklistIcon from '@mui/icons-material/Checklist';
import NotificationsIcon from '@mui/icons-material/Notifications';
import MicIcon from '@mui/icons-material/Mic';
import SettingsIcon from '@mui/icons-material/Settings';
import LogoutIcon from '@mui/icons-material/Logout';
import DeleteIcon from '@mui/icons-material/Delete';
import AddIcon from '@mui/icons-material/Add';
import CloudIcon from '@mui/icons-material/Cloud';

import { useNavigate } from 'react-router-dom';

// Firebase imports
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from '../../firebase';

const Dashboard = () => {

  const navigate = useNavigate();

  // Firebase Authentication States
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  const isGuest = !user;

  const userName =
    profile?.name ||
    user?.displayName ||
    user?.email?.split('@')[0] ||
    'Guest';

  // Check Firebase Authentication State
  useEffect(() => {

    const unsubscribe = onAuthStateChanged(
      auth,
      async (currentUser) => {

        setUser(currentUser);

        if (currentUser) {

          try {
            const userRef = doc(db, 'users', currentUser.uid);
            const userSnapshot = await getDoc(userRef);

            if (userSnapshot.exists()) {
              setProfile(userSnapshot.data());
            } else {
              setProfile(null);
            }

            console.log('User is logged in!');
            console.log('Email:', currentUser.email);
            console.log('UID:', currentUser.uid);

          } catch (error) {
            console.error('Profile loading error:', error);
            setProfile(null);
          }

        } else {

          setProfile(null);
          console.log('No user logged in');

        }

        setAuthLoading(false);

      }
    );

    return () => unsubscribe();

  }, []);

  // States
  const [time, setTime] = useState(new Date());
  const [darkMode, setDarkMode] = useState(true);

  const [tasks, setTasks] = useState([]);
  const [taskInput, setTaskInput] = useState('');

  const [reminders, setReminders] = useState([]);
  const [reminderInput, setReminderInput] = useState('');

  const [weather, setWeather] = useState(null);
  const [location, setLocation] = useState('Detecting location...');

  const [logoutOpen, setLogoutOpen] = useState(false);

  const [voiceText, setVoiceText] = useState(
    'Tap the microphone to speak'
  );

  const [listening, setListening] = useState(false);

  // Live Clock
  useEffect(() => {

    const timer = setInterval(() => {
      setTime(new Date());
    }, 1000);

    return () => clearInterval(timer);

  }, []);

  // Weather and Location
  useEffect(() => {

    const getWeather = async (lat, lon) => {

      try {

        const response = await fetch(
          `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&timezone=auto`
        );

        const data = await response.json();

        setWeather(data.current);

        const geoResponse = await fetch(
          `https://geocoding-api.open-meteo.com/v1/reverse?latitude=${lat}&longitude=${lon}&language=en&format=json`
        );

        if (geoResponse.ok) {

          const geoData = await geoResponse.json();

          setLocation(
            geoData.results?.[0]
              ? `${geoData.results[0].name}, ${geoData.results[0].country}`
              : 'Current Location'
          );

        } else {

          setLocation('Current Location');

        }

      } catch (error) {

        setLocation('Location unavailable');
        console.error('Weather error:', error);

      }

    };

    if (navigator.geolocation) {

      navigator.geolocation.getCurrentPosition(

        (position) => {

          getWeather(
            position.coords.latitude,
            position.coords.longitude
          );

        },

        () => {

          setLocation('Hyderabad, India');
          getWeather(17.385, 78.4867);

        }

      );

    } else {

      setLocation('Hyderabad, India');
      getWeather(17.385, 78.4867);

    }

  }, []);

  // Weather Description
  const getWeatherDescription = (code) => {

    if (code === 0) return 'Clear Sky';
    if ([1, 2, 3].includes(code)) return 'Partly Cloudy';
    if ([45, 48].includes(code)) return 'Foggy';
    if ([51, 53, 55, 61, 63, 65].includes(code)) return 'Rainy';
    if ([71, 73, 75].includes(code)) return 'Snowy';
    if ([95, 96, 99].includes(code)) return 'Thunderstorm';

    return 'Cloudy';

  };

  // Add Task
  const addTask = () => {

    if (!taskInput.trim()) return;

    setTasks([
      ...tasks,
      {
        id: Date.now(),
        text: taskInput,
        completed: false
      }
    ]);

    setTaskInput('');

  };

  // Delete Task
  const deleteTask = (id) => {

    setTasks(tasks.filter(task => task.id !== id));

  };

  // Complete Task
  const toggleTask = (id) => {

    setTasks(tasks.map(task =>
      task.id === id
        ? { ...task, completed: !task.completed }
        : task
    ));

  };

  // Add Reminder
  const addReminder = () => {

    if (!reminderInput.trim()) return;

    const reminder = {
      id: Date.now(),
      text: reminderInput
    };

    setReminders([...reminders, reminder]);

    setReminderInput('');

    if (
      'Notification' in window &&
      Notification.permission === 'granted'
    ) {

      new Notification('Smart Mirror Reminder', {
        body: reminder.text
      });

    }

  };

  // Enable Notifications
  const enableNotifications = async () => {

    if ('Notification' in window) {

      const permission = await Notification.requestPermission();

      if (permission === 'granted') {

        new Notification('Smart Mirror', {
          body: 'Notifications enabled successfully!'
        });

      }

    }

  };

  // Voice Assistant
  const startVoiceAssistant = () => {

    const SpeechRecognition =
      window.SpeechRecognition ||
      window.webkitSpeechRecognition;

    if (!SpeechRecognition) {

      setVoiceText(
        'Speech recognition is not supported in this browser.'
      );

      return;

    }

    const recognition = new SpeechRecognition();

    recognition.lang = 'en-IN';
    recognition.interimResults = false;

    recognition.onstart = () => {

      setListening(true);
      setVoiceText('Listening...');

    };

    recognition.onresult = (event) => {

      const command =
        event.results[0][0].transcript.toLowerCase();

      setVoiceText(`You said: ${command}`);

      if (command.includes('time')) {

        speak(
          `The time is ${new Date().toLocaleTimeString()}`
        );

      } else if (command.includes('weather')) {

        speak(
          weather
            ? `The temperature is ${weather.temperature_2m} degrees Celsius`
            : 'Weather information is loading'
        );

      } else if (command.includes('hello')) {

        speak(`Hello ${userName}. Welcome to Smart Mirror.`);

      } else {

        speak('Sorry, I did not understand that command.');

      }

    };

    recognition.onerror = () => {

      setVoiceText(
        'Unable to recognize your voice. Try again.'
      );

    };

    recognition.onend = () => {

      setListening(false);

    };

    recognition.start();

  };

  // Voice Response
  const speak = (message) => {

    const speech = new SpeechSynthesisUtterance(message);

    speech.lang = 'en-IN';

    window.speechSynthesis.speak(speech);

  };

  // Firebase Logout
  const handleLogout = async () => {

    try {

      await signOut(auth);

      setLogoutOpen(false);

      console.log('User logged out successfully!');

      navigate('/login', { replace: true });

    } catch (error) {

      console.error('Logout error:', error);

    }

  };

  // Authentication Loading
  if (authLoading) {

    return (

      <Box sx={{
        minHeight: '100vh',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        bgcolor: '#101114',
        color: '#ffffff'
      }}>

        <Typography variant="h5">
          Checking login status...
        </Typography>

      </Box>

    );

  }

  // Theme
  const background = darkMode ? '#101114' : '#f3f5f9';

  const cardBackground = darkMode
    ? '#1c1f26'
    : '#ffffff';

  const textColor = darkMode
    ? '#ffffff'
    : '#222222';

  const secondaryColor = darkMode
    ? '#a6a9b0'
    : '#666666';

  const accent = '#e6a23c';

  const cardStyle = {
    background: cardBackground,
    color: textColor,
    borderRadius: 4,
    p: 3,
    height: '100%',
    border: darkMode
      ? '1px solid #30343d'
      : '1px solid #e5e7eb',
    boxShadow: darkMode
      ? 'none'
      : '0 3px 12px #0000000d'
  };

  return (

    <Box sx={{
      display: 'flex',
      minHeight: '100vh',
      bgcolor: background,
      color: textColor,
      transition: '0.3s'
    }}>

      {/* SIDEBAR */}

      <Box sx={{
        width: { xs: 65, sm: 220 },
        minWidth: { xs: 65, sm: 220 },
        p: { xs: 1, sm: 2 },
        bgcolor: cardBackground,
        borderRight: '1px solid #333',
        display: 'flex',
        flexDirection: 'column'
      }}>

        <Typography
          variant="h5"
          fontWeight="bold"
          sx={{
            color: accent,
            textAlign: 'center',
            mb: 5,
            mt: 2
          }}
        >
          {window.innerWidth < 600 ? 'SM' : 'SMART MIRROR'}
        </Typography>

        {[
          { name: 'Dashboard', icon: <DashboardIcon /> },
          { name: 'Weather', icon: <WbSunnyIcon /> },

          ...(isGuest ? [] : [
            { name: 'My Tasks', icon: <ChecklistIcon /> },
            { name: 'Reminders', icon: <NotificationsIcon /> },
            { name: 'Voice Assistant', icon: <MicIcon /> }
          ])

        ].map((item) => (

          <Button
            key={item.name}
            startIcon={item.icon}
            sx={{
              justifyContent: 'flex-start',
              color: textColor,
              mb: 2,
              textTransform: 'none',
              display: { xs: 'none', sm: 'flex' }
            }}
          >
            {item.name}
          </Button>

        ))}

        <Box sx={{ mt: 'auto' }}>

          <Divider sx={{ mb: 2 }} />

          <Box sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1
          }}>

            <SettingsIcon />

            <Typography sx={{ flex: 1 }}>
              Theme
            </Typography>

            <Switch
              checked={darkMode}
              onChange={(e) => setDarkMode(e.target.checked)}
              color="warning"
            />

          </Box>

          {!isGuest && (

            <Button
              fullWidth
              startIcon={<LogoutIcon />}
              color="error"
              onClick={() => setLogoutOpen(true)}
              sx={{ mt: 2 }}
            >
              Logout
            </Button>

          )}

        </Box>

      </Box>

      {/* MAIN DASHBOARD */}

      <Box sx={{
        flex: 1,
        p: { xs: 2, sm: 3, md: 4 },
        overflow: 'auto'
      }}>

        {/* HEADER */}

        <Box sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          mb: 4,
          flexWrap: 'wrap',
          gap: 2
        }}>

          <Box>

            <Typography variant="h4" fontWeight="bold">

              Good {
                time.getHours() < 12
                  ? 'Morning'
                  : time.getHours() < 17
                    ? 'Afternoon'
                    : 'Evening'
              }, {userName}!

            </Typography>

            <Typography color={secondaryColor}>
              Welcome to your Smart Mirror
            </Typography>

          </Box>

          <Chip
            label={isGuest ? 'Guest Mode' : 'Registered User'}
            sx={{
              color: accent,
              bgcolor: darkMode ? '#302719' : '#fff0d9',
              fontWeight: 'bold'
            }}
          />

        </Box>

        {/* DATE AND TIME */}

        <Grid container spacing={3} sx={{ mb: 3 }}>

          <Grid item xs={12} md={6}>

            <Paper sx={cardStyle}>

              <Box sx={{
                display: 'flex',
                gap: 2,
                alignItems: 'center'
              }}>

                <AccessTimeIcon
                  sx={{ fontSize: 45, color: accent }}
                />

                <Box>

                  <Typography color={secondaryColor}>
                    Current Time
                  </Typography>

                  <Typography variant="h3" fontWeight="bold">

                    {time.toLocaleTimeString('en-IN', {
                      hour: '2-digit',
                      minute: '2-digit',
                      second: '2-digit'
                    })}

                  </Typography>

                  <Typography color={secondaryColor}>

                    {time.toLocaleDateString('en-IN', {
                      weekday: 'long',
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric'
                    })}

                  </Typography>

                </Box>

              </Box>

            </Paper>

          </Grid>

          {/* WEATHER */}

          <Grid item xs={12} md={6}>

            <Paper sx={cardStyle}>

              <Box sx={{
                display: 'flex',
                gap: 2,
                alignItems: 'center'
              }}>

                {weather?.weather_code === 0
                  ? <WbSunnyIcon
                      sx={{ fontSize: 50, color: accent }}
                    />
                  : <CloudIcon
                      sx={{ fontSize: 50, color: '#69b9e8' }}
                    />
                }

                <Box>

                  <Typography color={secondaryColor}>
                    Today's Weather
                  </Typography>

                  <Typography variant="h3" fontWeight="bold">

                    {weather
                      ? `${Math.round(weather.temperature_2m)}°C`
                      : '--°C'}

                  </Typography>

                  <Typography color={secondaryColor}>

                    {weather
                      ? getWeatherDescription(weather.weather_code)
                      : 'Loading weather...'}

                  </Typography>

                </Box>

              </Box>

              {weather && (

                <Typography sx={{ mt: 2 }} color={secondaryColor}>

                  Feels like: {weather.apparent_temperature}°C
                  {' | '}
                  Humidity: {weather.relative_humidity_2m}%

                </Typography>

              )}

            </Paper>

          </Grid>

          {/* LOCATION */}

          <Grid item xs={12}>

            <Paper sx={cardStyle}>

              <Box sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 2
              }}>

                <LocationOnIcon
                  sx={{ color: accent, fontSize: 35 }}
                />

                <Box>

                  <Typography color={secondaryColor}>
                    Current Location
                  </Typography>

                  <Typography variant="h6" fontWeight="bold">
                    {location}
                  </Typography>

                </Box>

              </Box>

            </Paper>

          </Grid>

        </Grid>

        {/* REGISTERED USER FEATURES */}

        {!isGuest && (

          <Grid container spacing={3}>

            {/* TO-DO LIST */}

            <Grid item xs={12} md={6}>

              <Paper sx={cardStyle}>

                <Box sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1
                }}>

                  <ChecklistIcon sx={{ color: accent }} />

                  <Typography variant="h6" fontWeight="bold">
                    My To-Do List
                  </Typography>

                </Box>

                <Box sx={{
                  display: 'flex',
                  gap: 1,
                  mt: 3
                }}>

                  <TextField
                    fullWidth
                    size="small"
                    placeholder="Enter your task..."
                    value={taskInput}
                    onChange={(e) => setTaskInput(e.target.value)}
                    onKeyDown={(e) =>
                      e.key === 'Enter' && addTask()
                    }
                  />

                  <IconButton
                    onClick={addTask}
                    sx={{ color: accent }}
                  >
                    <AddIcon />
                  </IconButton>

                </Box>

                <Box sx={{ mt: 2 }}>

                  {tasks.length === 0 ? (

                    <Typography color={secondaryColor}>
                      No tasks added yet.
                    </Typography>

                  ) : tasks.map((task) => (

                    <Box
                      key={task.id}
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        py: 1
                      }}
                    >

                      <Box
                        onClick={() => toggleTask(task.id)}
                        sx={{ cursor: 'pointer', flex: 1 }}
                      >

                        <Typography sx={{
                          textDecoration: task.completed
                            ? 'line-through'
                            : 'none',
                          color: task.completed
                            ? 'gray'
                            : textColor
                        }}>

                          {task.completed ? '✓ ' : '○ '}
                          {task.text}

                        </Typography>

                      </Box>

                      <IconButton
                        onClick={() => deleteTask(task.id)}
                        color="error"
                      >
                        <DeleteIcon />
                      </IconButton>

                    </Box>

                  ))}

                </Box>

              </Paper>

            </Grid>

            {/* REMINDERS */}

            <Grid item xs={12} md={6}>

              <Paper sx={cardStyle}>

                <Box sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1
                }}>

                  <NotificationsIcon sx={{ color: accent }} />

                  <Typography variant="h6" fontWeight="bold">
                    Reminders
                  </Typography>

                </Box>

                <Box sx={{
                  display: 'flex',
                  gap: 1,
                  mt: 3
                }}>

                  <TextField
                    fullWidth
                    size="small"
                    placeholder="Enter reminder..."
                    value={reminderInput}
                    onChange={(e) =>
                      setReminderInput(e.target.value)
                    }
                    onKeyDown={(e) =>
                      e.key === 'Enter' && addReminder()
                    }
                  />

                  <IconButton
                    onClick={addReminder}
                    sx={{ color: accent }}
                  >
                    <AddIcon />
                  </IconButton>

                </Box>

                <Button
                  size="small"
                  onClick={enableNotifications}
                  sx={{ color: accent, mt: 1 }}
                >
                  Enable Notifications
                </Button>

                <Box sx={{ mt: 2 }}>

                  {reminders.length === 0 ? (

                    <Typography color={secondaryColor}>
                      No reminders added yet.
                    </Typography>

                  ) : reminders.map((reminder) => (

                    <Box
                      key={reminder.id}
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        py: 1
                      }}
                    >

                      <Typography>
                        {reminder.text}
                      </Typography>

                      <IconButton
                        color="error"
                        onClick={() =>
                          setReminders(
                            reminders.filter(
                              r => r.id !== reminder.id
                            )
                          )
                        }
                      >
                        <DeleteIcon />
                      </IconButton>

                    </Box>

                  ))}

                </Box>

              </Paper>

            </Grid>

            {/* VOICE ASSISTANT */}

            <Grid item xs={12}>

              <Paper sx={cardStyle}>

                <Box sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 2,
                  flexWrap: 'wrap'
                }}>

                  <Avatar sx={{
                    bgcolor: accent,
                    width: 55,
                    height: 55
                  }}>

                    <MicIcon />

                  </Avatar>

                  <Box sx={{ flex: 1 }}>

                    <Typography variant="h6" fontWeight="bold">
                      Smart Voice Assistant
                    </Typography>

                    <Typography color={secondaryColor}>
                      {voiceText}
                    </Typography>

                  </Box>

                  <Button
                    variant="contained"
                    onClick={startVoiceAssistant}
                    startIcon={<MicIcon />}
                    sx={{
                      bgcolor: listening ? '#d32f2f' : accent,
                      color: '#fff',
                      '&:hover': {
                        bgcolor: '#bd812e'
                      }
                    }}
                  >

                    {listening ? 'Listening...' : 'Speak'}

                  </Button>

                </Box>

              </Paper>

            </Grid>

          </Grid>

        )}

      </Box>

      {/* LOGOUT CONFIRMATION DIALOG */}

      <Dialog
        open={logoutOpen}
        onClose={() => setLogoutOpen(false)}
        PaperProps={{
          sx: {
            bgcolor: cardBackground,
            color: textColor,
            borderRadius: 3
          }
        }}
      >

        <DialogTitle>
          Confirm Logout
        </DialogTitle>

        <DialogContent>

          <Typography color={secondaryColor}>
            Are you sure you want to logout from Smart Mirror?
          </Typography>

        </DialogContent>

        <DialogActions sx={{ p: 2 }}>

          <Button
            onClick={() => setLogoutOpen(false)}
            sx={{ color: secondaryColor }}
          >
            Cancel
          </Button>

          <Button
            onClick={handleLogout}
            color="error"
            variant="contained"
          >
            Logout
          </Button>

        </DialogActions>

      </Dialog>

    </Box>

  );

};

export default Dashboard;
