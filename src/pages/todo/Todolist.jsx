
import React, { useState, useEffect } from 'react';
import {
  Box,
  Paper,
  Typography,
  TextField,
  Button,
  Checkbox,
  IconButton,
  Divider,
  Chip
} from '@mui/material';

import {
  collection,
  addDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  doc,
  query,
  where,
  serverTimestamp
} from 'firebase/firestore';

import { db, auth } from '../../firebase';

import DeleteIcon from '@mui/icons-material/Delete';
import AddIcon from '@mui/icons-material/Add';

function TodoList() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState('');

  const user = auth.currentUser;

  // Fetch tasks from Firebase
  const fetchTasks = async () => {
    if (!auth.currentUser) return;

    try {
      const q = query(
        collection(db, 'todoList'),
        where('userId', '==', auth.currentUser.uid)
      );

      const snapshot = await getDocs(q);

      setTasks(
        snapshot.docs.map(item => ({
          id: item.id,
          ...item.data()
        }))
      );
    } catch (error) {
      console.error('Error fetching tasks:', error);
    }
  };

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged(currentUser => {
      if (currentUser) {
        fetchTasks();
      } else {
        setTasks([]);
      }
    });

    return () => unsubscribe();
  }, []);

  // Add new task
  const addTask = async () => {
    if (!title.trim()) {
      alert('Please enter a task title');
      return;
    }

    if (!auth.currentUser) {
      alert('Please login first');
      return;
    }

    try {
      await addDoc(collection(db, 'todoList'), {
        title: title.trim(),
        description: description.trim(),
        dueDate: dueDate,
        userId: auth.currentUser.uid,
        status: 'pending',
        createdAt: serverTimestamp()
      });

      setTitle('');
      setDescription('');
      setDueDate('');

      fetchTasks();
      alert('Task added successfully!');
    } catch (error) {
      console.error(error);
      alert('Unable to add task');
    }
  };

  // Complete or undo task
  const toggleTask = async (task) => {
    try {
      await updateDoc(doc(db, 'todoList', task.id), {
        status:
          task.status === 'completed'
            ? 'pending'
            : 'completed'
      });

      fetchTasks();
    } catch (error) {
      console.error(error);
    }
  };

  // Delete task
  const deleteTask = async (id) => {
    if (!window.confirm('Delete this task?')) return;

    try {
      await deleteDoc(doc(db, 'todoList', id));
      fetchTasks();
    } catch (error) {
      console.error(error);
      alert('Unable to delete task');
    }
  };

  return (
    <Box sx={{
      minHeight: '100vh',
      bgcolor: '#101114',
      color: 'white',
      p: 4
    }}>

      <Typography variant="h4" fontWeight="bold" mb={3}>
        My To-Do List
      </Typography>

      <Paper sx={{
        p: 3,
        mb: 4,
        bgcolor: '#1c1e24',
        color: 'white',
        borderRadius: 3
      }}>

        <Typography variant="h6" mb={2}>
          Add New Task
        </Typography>

        <TextField
          fullWidth
          label="Task Title"
          value={title}
          onChange={e => setTitle(e.target.value)}
          margin="normal"
          InputLabelProps={{ style: { color: '#aaa' } }}
          sx={{
            input: { color: 'white' },
            '& .MuiOutlinedInput-root fieldset': {
              borderColor: '#555'
            }
          }}
        />

        <TextField
          fullWidth
          label="Description"
          value={description}
          onChange={e => setDescription(e.target.value)}
          margin="normal"
          multiline
          rows={2}
          InputLabelProps={{ style: { color: '#aaa' } }}
          sx={{
            textarea: { color: 'white' },
            '& .MuiOutlinedInput-root fieldset': {
              borderColor: '#555'
            }
          }}
        />

        <TextField
          fullWidth
          type="date"
          label="Due Date"
          value={dueDate}
          onChange={e => setDueDate(e.target.value)}
          margin="normal"
          InputLabelProps={{
            shrink: true,
            style: { color: '#aaa' }
          }}
          sx={{
            input: { color: 'white' },
            '& .MuiOutlinedInput-root fieldset': {
              borderColor: '#555'
            }
          }}
        />

        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={addTask}
          sx={{
            mt: 2,
            bgcolor: '#7c5cff',
            '&:hover': { bgcolor: '#6345e8' }
          }}
        >
          Add Task
        </Button>

      </Paper>

      <Typography variant="h6" mb={2}>
        Your Tasks ({tasks.length})
      </Typography>

      {tasks.length === 0 ? (
        <Typography color="gray">
          No tasks available. Add your first task!
        </Typography>
      ) : (
        tasks.map(task => (
          <Paper
            key={task.id}
            sx={{
              p: 2,
              mb: 2,
              bgcolor: '#1c1e24',
              color: 'white',
              borderRadius: 2
            }}
          >

            <Box display="flex" alignItems="center">

              <Checkbox
                checked={task.status === 'completed'}
                onChange={() => toggleTask(task)}
                sx={{ color: 'white' }}
              />

              <Box flexGrow={1}>
                <Typography
                  variant="h6"
                  sx={{
                    textDecoration:
                      task.status === 'completed'
                        ? 'line-through'
                        : 'none'
                  }}
                >
                  {task.title}
                </Typography>

                <Typography color="gray" variant="body2">
                  {task.description}
                </Typography>

                <Typography color="gray" variant="caption">
                  Due Date: {task.dueDate || 'Not specified'}
                </Typography>
              </Box>

              <Chip
                label={task.status}
                color={
                  task.status === 'completed'
                    ? 'success'
                    : 'warning'
                }
                size="small"
              />

              <IconButton
                onClick={() => deleteTask(task.id)}
                sx={{ color: '#ff5252' }}
              >
                <DeleteIcon />
              </IconButton>

            </Box>

            <Divider sx={{ mt: 1, borderColor: '#333' }} />

          </Paper>
        ))
      )}

    </Box>
  );
}

export default TodoList;
