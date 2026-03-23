import React, { useState } from 'react';
import { FilterType } from '../../shared/types';

interface TodoToolbarProps {
  filter: FilterType;
  onFilterChange: (filter: FilterType) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  onAdd: () => void;
  onExport: (exportFiltered: boolean) => void;
  stats: {
    total: number;
    completed: number;
    active: number;
  };
  filteredCount: number;
}

export const TodoToolbar: React.FC<TodoToolbarProps> = ({
  filter,
  onFilterChange,
  searchQuery,
  onSearchChange,
  onAdd,
  onExport,
  stats,
  filteredCount,
}) => {
  const [showExportOptions, setShowExportOptions] = useState(false);

  const handleExportAll = () => {
    onExport(false);
    setShowExportOptions(false);
  };

  const handleExportFiltered = () => {
    onExport(true);
    setShowExportOptions(false);
  };

  return (
    <div className="todo-toolbar">
      <div className="toolbar-header">
        <h1>待办事项</h1>
        <button className="btn-primary" onClick={onAdd}>
          + 新建
        </button>
      </div>

      <div className="toolbar-search">
        <input
          type="text"
          placeholder="搜索待办事项..."
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          className="search-input"
        />
      </div>

      <div className="toolbar-filters">
        <button
          className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
          onClick={() => onFilterChange('all')}
        >
          全部 ({stats.total})
        </button>
        <button
          className={`filter-btn ${filter === 'active' ? 'active' : ''}`}
          onClick={() => onFilterChange('active')}
        >
          未完成 ({stats.active})
        </button>
        <button
          className={`filter-btn ${filter === 'completed' ? 'active' : ''}`}
          onClick={() => onFilterChange('completed')}
        >
          已完成 ({stats.completed})
        </button>
      </div>

      <div className="toolbar-actions">
        <div className="export-dropdown">
          <button
            className="btn-secondary"
            onClick={() => setShowExportOptions(!showExportOptions)}
          >
            导出 TXT ▼
          </button>
          {showExportOptions && (
            <div className="export-options">
              <button className="export-option" onClick={handleExportAll}>
                导出全部 ({stats.total})
              </button>
              {filteredCount !== stats.total && (
                <button className="export-option" onClick={handleExportFiltered}>
                  导出当前筛选 ({filteredCount})
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
