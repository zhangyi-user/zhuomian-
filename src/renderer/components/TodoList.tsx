import React from 'react';
import { Todo } from '../../shared/types';

interface TodoListProps {
  todos: Todo[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onToggleComplete: (id: string) => void;
  onDelete: (id: string) => void;
}

export const TodoList: React.FC<TodoListProps> = ({
  todos,
  selectedId,
  onSelect,
  onToggleComplete,
  onDelete,
}) => {
  if (todos.length === 0) {
    return (
      <div className="todo-list-empty">
        <p>暂无待办事项</p>
        <p className="empty-hint">点击"新建"按钮添加一个</p>
      </div>
    );
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('zh-CN', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="todo-list">
      {todos.map((todo) => (
        <div
          key={todo.id}
          className={`todo-item ${selectedId === todo.id ? 'selected' : ''} ${todo.completed ? 'completed' : ''}`}
          onClick={() => onSelect(todo.id)}
        >
          <div className="todo-item-content">
            <input
              type="checkbox"
              checked={todo.completed}
              onChange={(e) => {
                e.stopPropagation();
                onToggleComplete(todo.id);
              }}
              className="todo-checkbox"
            />
            <div className="todo-info">
              <h3 className="todo-title">{todo.title || '无标题'}</h3>
              <p className="todo-meta">
                {formatDate(todo.createdAt)}
                {todo.content && <span className="has-content">· 有备注</span>}
              </p>
            </div>
          </div>
          <button
            className="btn-delete"
            onClick={(e) => {
              e.stopPropagation();
              if (confirm('确定要删除这个待办事项吗？')) {
                onDelete(todo.id);
              }
            }}
            title="删除"
          >
            ×
          </button>
        </div>
      ))}
    </div>
  );
};
