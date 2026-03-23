import React, { useState, useEffect, useCallback, useMemo } from 'react';
import './styles/App.css';
import { Todo, FilterType } from '../shared/types';
import { TodoList } from './components/TodoList';
import { TodoDetail } from './components/TodoDetail';
import { TodoToolbar } from './components/TodoToolbar';

const App: React.FC = () => {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [selectedTodoId, setSelectedTodoId] = useState<string | null>(null);
  const [filter, setFilter] = useState<FilterType>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [dataDirectory, setDataDirectory] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadTodos();
    loadDataDirectory();
  }, []);

  useEffect(() => {
    if (!isLoading) {
      saveTodos();
    }
  }, [todos]);

  const loadTodos = async () => {
    try {
      const loadedTodos = await window.electronAPI.getTodos();
      setTodos(loadedTodos);
    } catch (error) {
      console.error('加载待办事项失败:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const loadDataDirectory = async () => {
    try {
      const dir = await window.electronAPI.getDataDirectory();
      setDataDirectory(dir);
    } catch (error) {
      console.error('加载数据目录失败:', error);
    }
  };

  const saveTodos = async () => {
    try {
      await window.electronAPI.saveTodos(todos);
    } catch (error) {
      console.error('保存待办事项失败:', error);
    }
  };

  const handleAddTodo = useCallback(() => {
    const newTodo: Todo = {
      id: Date.now().toString(),
      title: '新建待办事项',
      content: '',
      completed: false,
      createdAt: new Date().toISOString(),
    };
    setTodos(prev => [newTodo, ...prev]);
    setSelectedTodoId(newTodo.id);
  }, []);

  const handleUpdateTodo = useCallback((id: string, updates: Partial<Todo>) => {
    setTodos(prev =>
      prev.map(todo =>
        todo.id === id ? { ...todo, ...updates } : todo
      )
    );
  }, []);

  const handleDeleteTodo = useCallback((id: string) => {
    setTodos(prev => prev.filter(todo => todo.id !== id));
    if (selectedTodoId === id) {
      setSelectedTodoId(null);
    }
  }, [selectedTodoId]);

  const handleToggleComplete = useCallback((id: string) => {
    setTodos(prev =>
      prev.map(todo =>
        todo.id === id ? { ...todo, completed: !todo.completed } : todo
      )
    );
  }, []);

  const handleSelectDirectory = async () => {
    const selectedPath = await window.electronAPI.selectDirectory();
    if (selectedPath) {
      setDataDirectory(selectedPath);
      await loadTodos();
    }
  };

  const handleExport = async (exportFiltered: boolean = false) => {
    const todosToExport = exportFiltered ? filteredTodos : todos;
    
    if (todosToExport.length === 0) {
      alert('没有待办事项可导出');
      return;
    }
    
    try {
      const success = await window.electronAPI.exportTodos(todosToExport);
      if (success) {
        alert(`导出成功！共导出 ${todosToExport.length} 条待办事项`);
      } else {
        alert('导出已取消');
      }
    } catch (error) {
      console.error('导出失败:', error);
      alert('导出失败，请重试');
    }
  };

  const filteredTodos = useMemo(() => {
    let result = todos;

    if (filter === 'active') {
      result = result.filter(t => !t.completed);
    } else if (filter === 'completed') {
      result = result.filter(t => t.completed);
    }

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      result = result.filter(t =>
        t.title.toLowerCase().includes(query)
      );
    }

    return result;
  }, [todos, filter, searchQuery]);

  const selectedTodo = useMemo(() =>
    todos.find(t => t.id === selectedTodoId) || null,
    [todos, selectedTodoId]
  );

  const stats = useMemo(() => ({
    total: todos.length,
    completed: todos.filter(t => t.completed).length,
    active: todos.filter(t => !t.completed).length,
  }), [todos]);

  if (isLoading) {
    return <div className="app-loading">加载中...</div>;
  }

  return (
    <div className="app">
      <div className="app-sidebar">
        <TodoToolbar
          filter={filter}
          onFilterChange={setFilter}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onAdd={handleAddTodo}
          onExport={handleExport}
          stats={stats}
          filteredCount={filteredTodos.length}
        />
        <TodoList
          todos={filteredTodos}
          selectedId={selectedTodoId}
          onSelect={setSelectedTodoId}
          onToggleComplete={handleToggleComplete}
          onDelete={handleDeleteTodo}
        />
        <div className="app-footer">
          <button
            className="btn-text"
            onClick={handleSelectDirectory}
            title={dataDirectory}
          >
            存储目录: {dataDirectory}
          </button>
        </div>
      </div>
      <div className="app-main">
        <TodoDetail
          todo={selectedTodo}
          onUpdate={handleUpdateTodo}
          onDelete={handleDeleteTodo}
        />
      </div>
    </div>
  );
};

export default App;
