import React from 'react';

const StatsCard = ({ tasks = [] }) => {
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(task => task.status === 'completed').length;
  const pendingTasks = totalTasks - completedTasks;
  const highPriorityPending = tasks.filter(
    task => task.priority === 'high' && task.status !== 'completed'
  ).length;

  const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  return (
    <div className="stats-grid">
      {/* Total Tasks Card */}
      <div className="stat-card glass-panel glass-panel-hover stat-total animate-fade-in" style={{ animationDelay: '0.05s' }}>
        <div className="stat-header">
          <span className="stat-title">Total Tasks</span>
          <div className="stat-icon">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 20h9"/>
              <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/>
            </svg>
          </div>
        </div>
        <div className="stat-value">{totalTasks}</div>
      </div>

      {/* Pending Tasks Card */}
      <div className="stat-card glass-panel glass-panel-hover stat-pending animate-fade-in" style={{ animationDelay: '0.1s' }}>
        <div className="stat-header">
          <span className="stat-title">Pending</span>
          <div className="stat-icon">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10"/>
              <polyline points="12 6 12 12 16 14"/>
            </svg>
          </div>
        </div>
        <div className="stat-value">{pendingTasks}</div>
      </div>

      {/* Completed Tasks Card */}
      <div className="stat-card glass-panel glass-panel-hover stat-completed animate-fade-in" style={{ animationDelay: '0.15s' }}>
        <div className="stat-header">
          <span className="stat-title">Completed</span>
          <span className="badge badge-completed">{completionRate}%</span>
        </div>
        <div>
          <div className="stat-value">{completedTasks}</div>
          <div className="stat-progress-container">
            <div className="stat-progress-bar" style={{ width: `${completionRate}%` }}></div>
          </div>
        </div>
      </div>

      {/* Urgent Tasks Card */}
      <div className="stat-card glass-panel glass-panel-hover stat-high animate-fade-in" style={{ animationDelay: '0.2s' }}>
        <div className="stat-header">
          <span className="stat-title">Urgent (High)</span>
          <div className="stat-icon">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/>
              <line x1="12" y1="9" x2="12" y2="13"/>
              <line x1="12" y1="17" x2="12.01" y2="17"/>
            </svg>
          </div>
        </div>
        <div className="stat-value">{highPriorityPending}</div>
      </div>
    </div>
  );
};

export default StatsCard;
