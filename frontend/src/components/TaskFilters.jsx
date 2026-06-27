import React from 'react';

const TaskFilters = ({
  search,
  setSearch,
  status,
  setStatus,
  priority,
  setPriority,
  sortBy,
  setSortBy
}) => {
  return (
    <div className="filters-bar glass-panel animate-fade-in" style={{ animationDelay: '0.25s' }}>
      {/* Search Input */}
      <div className="search-wrapper">
        <span className="search-icon">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="8"/>
            <line x1="21" y1="21" x2="16.65" y2="16.65"/>
          </svg>
        </span>
        <input
          type="text"
          className="glass-input search-input"
          placeholder="Search by title or description..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* Status Filter Tabs */}
      <div className="filter-tabs">
        {['all', 'todo', 'in-progress', 'completed'].map((tab) => (
          <button
            key={tab}
            className={`tab-btn ${status === tab ? 'active' : ''}`}
            onClick={() => setStatus(tab)}
          >
            {tab === 'in-progress' ? 'In Progress' : tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>

      {/* Select Filter Dropdowns */}
      <div className="filter-controls">
        {/* Priority Filter */}
        <div className="select-wrapper">
          <select
            className="glass-input select-input"
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
          >
            <option value="all">All Priorities</option>
            <option value="low">Low Priority</option>
            <option value="medium">Medium Priority</option>
            <option value="high">High Priority</option>
          </select>
          <span className="select-icon">
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="6 9 12 15 18 9"/>
            </svg>
          </span>
        </div>

        {/* Sort Controls */}
        <div className="select-wrapper">
          <select
            className="glass-input select-input"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="createdAtDesc">Newest Created</option>
            <option value="createdAtAsc">Oldest Created</option>
            <option value="dueDateAsc">Nearest Due Date</option>
            <option value="dueDateDesc">Furthest Due Date</option>
            <option value="priorityDesc">Highest Priority First</option>
            <option value="priorityAsc">Lowest Priority First</option>
          </select>
          <span className="select-icon">
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="6 9 12 15 18 9"/>
            </svg>
          </span>
        </div>
      </div>
    </div>
  );
};

export default TaskFilters;
