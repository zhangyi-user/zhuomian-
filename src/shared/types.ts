export interface Todo {
  id: string;
  title: string;
  content: string;
  completed: boolean;
  createdAt: string;
}

export type FilterType = 'all' | 'active' | 'completed';

export interface TodoStore {
  todos: Todo[];
  dataDirectory: string;
}
