import mongoose from 'mongoose';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import Task from '../models/Task.js';

// Setup local JSON DB fallback paths
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const jsonDbPath = path.join(__dirname, '../tasks_db.json');

// Read tasks from local JSON file
const readLocalTasks = () => {
  try {
    if (!fs.existsSync(jsonDbPath)) {
      fs.writeFileSync(jsonDbPath, JSON.stringify([], null, 2));
      return [];
    }
    const data = fs.readFileSync(jsonDbPath, 'utf-8');
    return JSON.parse(data || '[]');
  } catch (err) {
    console.error('Error reading local JSON database:', err);
    return [];
  }
};

// Write tasks to local JSON file
const writeLocalTasks = (tasks) => {
  try {
    fs.writeFileSync(jsonDbPath, JSON.stringify(tasks, null, 2));
  } catch (err) {
    console.error('Error writing local JSON database:', err);
  }
};

// Check if MongoDB is connected
const isDbConnected = () => {
  return mongoose.connection.readyState === 1;
};

// @desc    Get all tasks with optional search, filtering, and sorting
// @route   GET /api/tasks
// @access  Public
export const getTasks = async (req, res) => {
  try {
    const { search, status, priority, sortBy } = req.query;

    if (isDbConnected()) {
      // --- MongoDB Mode ---
      let query = {};
      if (search) {
        query.$or = [
          { title: { $regex: search, $options: 'i' } },
          { description: { $regex: search, $options: 'i' } }
        ];
      }
      if (status && status !== 'all') query.status = status;
      if (priority && priority !== 'all') query.priority = priority;

      let taskQuery = Task.find(query);

      if (sortBy) {
        switch (sortBy) {
          case 'dueDateAsc':
            taskQuery = taskQuery.sort({ dueDate: 1, createdAt: -1 });
            break;
          case 'dueDateDesc':
            taskQuery = taskQuery.sort({ dueDate: -1, createdAt: -1 });
            break;
          case 'createdAtDesc':
            taskQuery = taskQuery.sort({ createdAt: -1 });
            break;
          case 'createdAtAsc':
            taskQuery = taskQuery.sort({ createdAt: 1 });
            break;
        }
      } else {
        taskQuery = taskQuery.sort({ createdAt: -1 });
      }

      let tasks = await taskQuery;

      // Handle custom priority sorting in MongoDB mode
      if (sortBy === 'priorityDesc') {
        const priorityWeights = { high: 3, medium: 2, low: 1 };
        tasks.sort((a, b) => priorityWeights[b.priority] - priorityWeights[a.priority]);
      } else if (sortBy === 'priorityAsc') {
        const priorityWeights = { high: 3, medium: 2, low: 1 };
        tasks.sort((a, b) => priorityWeights[a.priority] - priorityWeights[b.priority]);
      }

      return res.status(200).json(tasks);
    } else {
      // --- Local JSON Fallback Mode ---
      let tasks = readLocalTasks();

      // 1. Search Filter
      if (search) {
        const searchLower = search.toLowerCase();
        tasks = tasks.filter(
          (t) =>
            t.title.toLowerCase().includes(searchLower) ||
            t.description.toLowerCase().includes(searchLower)
        );
      }

      // 2. Status Filter
      if (status && status !== 'all') {
        tasks = tasks.filter((t) => t.status === status);
      }

      // 3. Priority Filter
      if (priority && priority !== 'all') {
        tasks = tasks.filter((t) => t.priority === priority);
      }

      // 4. Sorting
      tasks.sort((a, b) => {
        if (sortBy === 'createdAtAsc') {
          return new Date(a.createdAt) - new Date(b.createdAt);
        }
        if (sortBy === 'dueDateAsc') {
          if (!a.dueDate) return 1;
          if (!b.dueDate) return -1;
          return new Date(a.dueDate) - new Date(b.dueDate);
        }
        if (sortBy === 'dueDateDesc') {
          if (!a.dueDate) return 1;
          if (!b.dueDate) return -1;
          return new Date(b.dueDate) - new Date(a.dueDate);
        }
        if (sortBy === 'priorityDesc') {
          const weights = { high: 3, medium: 2, low: 1 };
          return weights[b.priority] - weights[a.priority];
        }
        if (sortBy === 'priorityAsc') {
          const weights = { high: 3, medium: 2, low: 1 };
          return weights[a.priority] - weights[b.priority];
        }
        // Default: createdAtDesc
        return new Date(b.createdAt) - new Date(a.createdAt);
      });

      return res.status(200).json(tasks);
    }
  } catch (error) {
    res.status(500).json({ message: 'Server Error: Failed to fetch tasks', error: error.message });
  }
};

// @desc    Get a single task by ID
// @route   GET /api/tasks/:id
// @access  Public
export const getTaskById = async (req, res) => {
  try {
    const { id } = req.params;

    if (isDbConnected()) {
      const task = await Task.findById(id);
      if (!task) return res.status(404).json({ message: 'Task not found' });
      return res.status(200).json(task);
    } else {
      const tasks = readLocalTasks();
      const task = tasks.find((t) => t._id === id);
      if (!task) return res.status(404).json({ message: 'Task not found' });
      return res.status(200).json(task);
    }
  } catch (error) {
    res.status(500).json({ message: 'Server Error: Failed to fetch task', error: error.message });
  }
};

// @desc    Create a new task
// @route   POST /api/tasks
// @access  Public
export const createTask = async (req, res) => {
  try {
    const { title, description, status, priority, dueDate } = req.body;

    if (!title || title.trim() === '') {
      return res.status(400).json({ message: 'Title is required' });
    }

    if (isDbConnected()) {
      const newTask = new Task({
        title: title.trim(),
        description: description ? description.trim() : '',
        status: status || 'todo',
        priority: priority || 'medium',
        dueDate: dueDate || null
      });
      const savedTask = await newTask.save();
      return res.status(201).json(savedTask);
    } else {
      const tasks = readLocalTasks();
      const newTask = {
        _id: new mongoose.Types.ObjectId().toString(),
        title: title.trim(),
        description: description ? description.trim() : '',
        status: status || 'todo',
        priority: priority || 'medium',
        dueDate: dueDate || null,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      tasks.push(newTask);
      writeLocalTasks(tasks);
      return res.status(201).json(newTask);
    }
  } catch (error) {
    res.status(400).json({ message: 'Validation Error: Failed to create task', error: error.message });
  }
};

// @desc    Update an existing task
// @route   PUT /api/tasks/:id
// @access  Public
export const updateTask = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, status, priority, dueDate } = req.body;

    if (title !== undefined && (!title || title.trim() === '')) {
      return res.status(400).json({ message: 'Title cannot be empty' });
    }

    if (isDbConnected()) {
      const task = await Task.findById(id);
      if (!task) return res.status(404).json({ message: 'Task not found' });

      if (title !== undefined) task.title = title.trim();
      if (description !== undefined) task.description = description.trim();
      if (status !== undefined) task.status = status;
      if (priority !== undefined) task.priority = priority;
      if (dueDate !== undefined) task.dueDate = dueDate || null;

      const updatedTask = await task.save();
      return res.status(200).json(updatedTask);
    } else {
      const tasks = readLocalTasks();
      const taskIndex = tasks.findIndex((t) => t._id === id);
      if (taskIndex === -1) return res.status(404).json({ message: 'Task not found' });

      const updatedTask = {
        ...tasks[taskIndex],
        updatedAt: new Date().toISOString()
      };

      if (title !== undefined) updatedTask.title = title.trim();
      if (description !== undefined) updatedTask.description = description.trim();
      if (status !== undefined) updatedTask.status = status;
      if (priority !== undefined) updatedTask.priority = priority;
      if (dueDate !== undefined) updatedTask.dueDate = dueDate || null;

      tasks[taskIndex] = updatedTask;
      writeLocalTasks(tasks);
      return res.status(200).json(updatedTask);
    }
  } catch (error) {
    res.status(400).json({ message: 'Validation Error: Failed to update task', error: error.message });
  }
};

// @desc    Delete a task
// @route   DELETE /api/tasks/:id
// @access  Public
export const deleteTask = async (req, res) => {
  try {
    const { id } = req.params;

    if (isDbConnected()) {
      const task = await Task.findById(id);
      if (!task) return res.status(404).json({ message: 'Task not found' });
      await Task.findByIdAndDelete(id);
      return res.status(200).json({ message: 'Task deleted successfully', id });
    } else {
      const tasks = readLocalTasks();
      const taskIndex = tasks.findIndex((t) => t._id === id);
      if (taskIndex === -1) return res.status(404).json({ message: 'Task not found' });

      tasks.splice(taskIndex, 1);
      writeLocalTasks(tasks);
      return res.status(200).json({ message: 'Task deleted successfully', id });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server Error: Failed to delete task', error: error.message });
  }
};
