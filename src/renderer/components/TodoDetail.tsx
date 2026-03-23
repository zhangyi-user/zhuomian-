import React, { useState, useEffect } from 'react';
import { Todo } from '../../shared/types';

interface TodoDetailProps {
  todo: Todo | null;
  onUpdate: (id: string, updates: Partial<Todo>) => void;
  onDelete: (id: string) => void;
}

export const TodoDetail: React.FC<TodoDetailProps> = ({
  todo,
  onUpdate,
  onDelete,
}) => {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');

  useEffect(() => {
    if (todo) {
      setTitle(todo.title);
      setContent(todo.content);
    } else {
      setTitle('');
      setContent('');
    }
  }, [todo?.id]);

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newTitle = e.target.value;
    setTitle(newTitle);
    if (todo) {
      onUpdate(todo.id, { title: newTitle });
    }
  };

  const handleContentChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newContent = e.target.value;
    setContent(newContent);
    if (todo) {
      onUpdate(todo.id, { content: newContent });
    }
  };

  const handleToggleComplete = () => {
    if (todo) {
      onUpdate(todo.id, { completed: !todo.completed });
    }
  };

  const handleDelete = () => {
    if (todo && confirm('确定要删除这个待办事项吗？')) {
      onDelete(todo.id);
    }
  };

  if (!todo) {
    return (
      <div className="todo-detail todo-detail-empty">
        <div className="empty-content">
          <h2>选择一个待办事项</h2>
          <p>点击左侧列表中的项目查看详情</p>
        </div>
      </div>
    );
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString('zh-CN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  };

  return (
    <div className="todo-detail">
      <div className="detail-header">
        <div className="detail-actions">
          <button
            className={`btn-status ${todo.completed ? 'completed' : ''}`}
            onClick={handleToggleComplete}
          >
            {todo.completed ? '✓ 已完成' : '○ 标记完成'}
          </button>
          <button className="btn-danger" onClick={handleDelete}>
            删除
          </button>
        </div>
      </div>

      <div className="detail-form">
        <div className="form-group">
          <label htmlFor="todo-title">标题</label>
          <input
            id="todo-title"
            type="text"
            value={title}
            onChange={handleTitleChange}
            placeholder="输入待办事项标题..."
            className="title-input"
          />
        </div>

        <div className="form-group">
          <label htmlFor="todo-content">内容</label>
          <textarea
            id="todo-content"
            value={content}
            onChange={handleContentChange}
            placeholder="添加详细内容..."
            className="content-textarea"
            rows={15}
          />
        </div>

        <div className="detail-meta">
          <p>创建时间: {formatDate(todo.createdAt)}</p>
          <p>ID: {todo.id}</p>
        </div>
      </div>
    </div>
  );
};
