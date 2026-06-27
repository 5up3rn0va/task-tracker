import React, { useState, useEffect } from 'react';
import StatsCard from './components/StatsCard.jsx';
import TaskFilters from './components/TaskFilters.jsx';
import TaskList from './components/TaskList.jsx';
import TaskForm from './components/TaskForm.jsx';
import Notification from './components/Notification.jsx';
import './App.css';

// API base URL configuration: Fallback to proxy route '/api' for local dev
const API_BASE_URL = import.meta.env.VITE_API_URL || '';

function App() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [notifications, setNotifications] = useState([]);
  
  // Modal states
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [taskToEdit, setTaskToEdit] = useState(null);

  // Filter & Search states
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [priority, setPriority] = useState('all');
  const [sortBy, setSortBy] = useState('createdAtDesc');

  // Load tasks on mount
  useEffect(() => {
    fetchTasks();
  }, []);

  const showToast = (message, type = 'success') => {
    const id = Date.now();
    setNotifications((prev) => [...prev, { id, message, type }]);
    
    // Auto-remove notification after 4 seconds
    setTimeout(() => {
      dismissToast(id);
    }, 4000);
  };

  const dismissToast = (id) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  const fetchTasks = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await fetch(`${API_BASE_URL}/api/tasks`);
      
      if (!response.ok) {
        throw new Error('Failed to fetch tasks from the server');
      }
      
      const data = await response.json();
      setTasks(data);
    } catch (err) {
      console.error(err);
      setError('Connection to server failed. Please ensure the backend is running.');
      showToast('Could not load tasks from database', 'error');
    } finally {
      setLoading(false);
    }
  };

  // Create or Update task handler
  const handleSaveTask = async (taskData) => {
    try {
      let response;
      const headers = { 'Content-Type': 'application/json' };

      if (taskToEdit) {
        // Update existing task
        response = await fetch(`${API_BASE_URL}/api/tasks/${taskToEdit._id}`, {
          method: 'PUT',
          headers,
          body: JSON.stringify(taskData)
        });
      } else {
        // Create new task
        response = await fetch(`${API_BASE_URL}/api/tasks`, {
          method: 'POST',
          headers,
          body: JSON.stringify(taskData)
        });
      }

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to save task');
      }

      const savedTask = await response.json();

      // Optimistic local state update for dynamic real-time feel
      if (taskToEdit) {
        setTasks((prev) => prev.map((t) => (t._id === savedTask._id ? savedTask : t)));
        showToast('Task updated successfully', 'success');
      } else {
        setTasks((prev) => [savedTask, ...prev]);
        showToast('Task created successfully', 'success');
      }
      return true;
    } catch (err) {
      console.error(err);
      showToast(err.message || 'Failed to save task details', 'error');
      return false;
    }
  };

  // Quick inline update for status (e.g. from task card dropdown)
  const handleUpdateStatus = async (taskId, newStatus) => {
    try {
      // Find current task
      const currentTask = tasks.find(t => t._id === taskId);
      if (!currentTask) return;

      // Optimistic Update
      setTasks(prev => prev.map(t => t._id === taskId ? { ...t, status: newStatus } : t));

      const response = await fetch(`${API_BASE_URL}/api/tasks/${taskId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });

      if (!response.ok) {
        // Rollback on error
        setTasks(prev => prev.map(t => t._id === taskId ? currentTask : t));
        throw new Error('Failed to update task status on server');
      }

      const updatedTask = await response.json();
      
      // Update local state with exact database return to ensure accuracy
      setTasks(prev => prev.map(t => t._id === taskId ? updatedTask : t));
      showToast(`Task status updated to: ${newStatus === 'in-progress' ? 'In Progress' : newStatus.toUpperCase()}`, 'info');
    } catch (err) {
      console.error(err);
      showToast(err.message || 'Failed to update status', 'error');
    }
  };

  // Delete task handler
  const handleDeleteTask = async (taskId) => {
    // Save current tasks in case we need to roll back
    const previousTasks = [...tasks];

    try {
      // Optimistic Update
      setTasks((prev) => prev.filter((t) => t._id !== taskId));

      const response = await fetch(`${API_BASE_URL}/api/tasks/${taskId}`, {
        method: 'DELETE'
      });

      if (!response.ok) {
        // Rollback
        setTasks(previousTasks);
        throw new Error('Failed to delete task from server');
      }

      showToast('Task deleted successfully', 'success');
    } catch (err) {
      console.error(err);
      showToast(err.message || 'Failed to delete task', 'error');
    }
  };

  const handleOpenCreateModal = () => {
    setTaskToEdit(null);
    setIsFormOpen(true);
  };

  const handleOpenEditModal = (task) => {
    setTaskToEdit(task);
    setIsFormOpen(true);
  };

  // Client-side filtering & sorting for instantaneous feedback (no lag)
  const getFilteredTasks = () => {
    return tasks
      .filter((task) => {
        // Search filter (title or description match)
        const matchSearch =
          task.title.toLowerCase().includes(search.toLowerCase()) ||
          task.description.toLowerCase().includes(search.toLowerCase());
        
        // Status filter
        const matchStatus = status === 'all' || task.status === status;
        
        // Priority filter
        const matchPriority = priority === 'all' || task.priority === priority;

        return matchSearch && matchStatus && matchPriority;
      })
      .sort((a, b) => {
        // Sort cases
        if (sortBy === 'createdAtDesc') {
          return new Date(b.createdAt) - new Date(a.createdAt);
        }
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
        if (sortBy === 'priorityDesc' || sortBy === 'priorityAsc') {
          const weights = { high: 3, medium: 2, low: 1 };
          return sortBy === 'priorityDesc'
            ? weights[b.priority] - weights[a.priority]
            : weights[a.priority] - weights[b.priority];
        }
        return 0;
      });
  };

  const filteredTasks = getFilteredTasks();

  return (
    <div className="app-container">
      {/* Toast Notification Manager */}
      <Notification notifications={notifications} onDismiss={dismissToast} />

      {/* Header Panel */}
      <header className="app-header">
        <div className="brand-section">
          <div className="brand-logo">⚡</div>
          <div>
            <h1 className="brand-title">TaskFlow</h1>
            <p className="brand-subtitle">Streamlined Task Management Dashboard</p>
          </div>
        </div>

        <button className="btn btn-primary" onClick={handleOpenCreateModal}>
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="12" y1="5" x2="12" y2="19"/>
            <line x1="5" y1="12" x2="19" y2="12"/>
          </svg>
          Add New Task
        </button>
      </header>

      {/* Statistics dashboard */}
      <StatsCard tasks={tasks} />

      {/* Filter and sorting control bar */}
      <TaskFilters
        search={search}
        setSearch={setSearch}
        status={status}
        setStatus={setStatus}
        priority={priority}
        setPriority={setPriority}
        sortBy={sortBy}
        setSortBy={setSortBy}
      />

      {/* Main Content Area */}
      {loading ? (
        <div className="loader-container">
          <div className="spinner"></div>
          <p style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>Connecting to database...</p>
        </div>
      ) : error ? (
        <div className="empty-state glass-panel" style={{ borderColor: 'var(--accent-danger)' }}>
          <div className="empty-icon" style={{ opacity: 1, color: 'var(--accent-danger)' }}>⚠️</div>
          <h3 className="empty-title">Database Connection Error</h3>
          <p className="empty-desc" style={{ marginBottom: '1.5rem' }}>
            {error}
          </p>
          <button className="btn btn-secondary" onClick={fetchTasks}>
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '0.25rem' }}>
              <path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67"/>
            </svg>
            Retry Connection
          </button>
        </div>
      ) : (
        <TaskList
          tasks={filteredTasks}
          onUpdateStatus={handleUpdateStatus}
          onEdit={handleOpenEditModal}
          onDelete={handleDeleteTask}
          onAddNewClick={handleOpenCreateModal}
        />
      )}

      {/* Task Creation & Editing Modal Form */}
      {isFormOpen && (
        <TaskForm
          taskToEdit={taskToEdit}
          onClose={() => setIsFormOpen(false)}
          onSave={handleSaveTask}
        />
      )}
    </div>
  );
}

export default App;
