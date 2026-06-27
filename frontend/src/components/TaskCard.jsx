import React, { useState } from 'react';

const TaskCard = ({ task, onUpdateStatus, onEdit, onDelete }) => {
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);

  const getRemainingTime = (dueDateString) => {
    if (!dueDateString) return { text: 'No due date', className: '' };
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const dueDate = new Date(dueDateString);
    dueDate.setHours(0, 0, 0, 0);
    
    const diffTime = dueDate - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays < 0) {
      const absDays = Math.abs(diffDays);
      return { 
        text: `Overdue by ${absDays} day${absDays > 1 ? 's' : ''}`, 
        className: 'overdue' 
      };
    } else if (diffDays === 0) {
      return { text: 'Due today', className: 'overdue' };
    } else if (diffDays === 1) {
      return { text: 'Due tomorrow', className: 'due-soon' };
    } else {
      return { text: `Due in ${diffDays} days`, className: '' };
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return null;
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  const remaining = getRemainingTime(task.dueDate);

  const handleStatusChange = async (e) => {
    const newStatus = e.target.value;
    setIsUpdatingStatus(true);
    await onUpdateStatus(task._id, newStatus);
    setIsUpdatingStatus(false);
  };

  return (
    <div className={`task-card glass-panel glass-panel-hover animate-fade-in ${task.status === 'completed' ? 'completed' : ''}`}>
      {/* Card Header */}
      <div className="task-card-header">
        <span className={`badge badge-${task.priority}`}>
          {task.priority}
        </span>
        <div className="select-wrapper">
          <select
            className={`status-dropdown-btn badge-${task.status}`}
            value={task.status}
            onChange={handleStatusChange}
            disabled={isUpdatingStatus}
            style={{
              border: 'none',
              padding: '0.25rem 0.5rem',
              borderRadius: '50px',
              fontFamily: 'inherit',
              cursor: 'pointer',
              outline: 'none'
            }}
          >
            <option value="todo">Todo</option>
            <option value="in-progress">In Progress</option>
            <option value="completed">Completed</option>
          </select>
        </div>
      </div>

      {/* Card Title */}
      <h3 className="task-card-title">{task.title}</h3>

      {/* Card Description */}
      <p className="task-card-desc">
        {task.description || <span style={{ fontStyle: 'italic', opacity: 0.5 }}>No description provided.</span>}
      </p>

      {/* Meta Information (Due date / Remaining time) */}
      <div className="task-meta">
        {task.dueDate ? (
          <div className={`meta-item ${remaining.className}`}>
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
              <line x1="16" y1="2" x2="16" y2="6"/>
              <line x1="8" y1="2" x2="8" y2="6"/>
              <line x1="3" y1="10" x2="21" y2="10"/>
            </svg>
            <span>{formatDate(task.dueDate)} ({remaining.text})</span>
          </div>
        ) : (
          <div className="meta-item">
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
              <line x1="16" y1="2" x2="16" y2="6"/>
              <line x1="8" y1="2" x2="8" y2="6"/>
              <line x1="3" y1="10" x2="21" y2="10"/>
            </svg>
            <span>No due date</span>
          </div>
        )}
      </div>

      {/* Card Footer Actions */}
      <div className="task-actions">
        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
          Updated {new Date(task.updatedAt || task.createdAt).toLocaleDateString()}
        </span>
        
        <div className="task-card-buttons">
          <button
            className="icon-btn btn-edit-hover"
            title="Edit Task"
            onClick={() => onEdit(task)}
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 20h9"/>
              <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/>
            </svg>
          </button>
          <button
            className="icon-btn btn-delete-hover"
            title="Delete Task"
            onClick={() => {
              if (window.confirm(`Are you sure you want to delete "${task.title}"?`)) {
                onDelete(task._id);
              }
            }}
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="3 6 5 6 21 6"/>
              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
              <line x1="10" y1="11" x2="10" y2="17"/>
              <line x1="14" y1="11" x2="14" y2="17"/>
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
};

export default TaskCard;
