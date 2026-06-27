import React from 'react';
import TaskCard from './TaskCard.jsx';

const TaskList = ({ tasks = [], onUpdateStatus, onEdit, onDelete, onAddNewClick }) => {
  if (tasks.length === 0) {
    return (
      <div className="empty-state glass-panel animate-fade-in">
        <div className="empty-icon">📂</div>
        <h3 className="empty-title">No Tasks Found</h3>
        <p className="empty-desc">
          No tasks match your search or filter criteria. Create a new task or adjust your filters to get started.
        </p>
        <button
          className="btn btn-primary"
          style={{ marginTop: '1.5rem' }}
          onClick={onAddNewClick}
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '0.25rem' }}>
            <line x1="12" y1="5" x2="12" y2="19"/>
            <line x1="5" y1="12" x2="19" y2="12"/>
          </svg>
          Create First Task
        </button>
      </div>
    );
  }

  return (
    <div className="responsive-grid">
      {tasks.map((task) => (
        <TaskCard
          key={task._id}
          task={task}
          onUpdateStatus={onUpdateStatus}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
};

export default TaskList;
