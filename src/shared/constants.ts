export const IPC_CHANNELS = {
  GET_TODOS: 'get-todos',
  SAVE_TODOS: 'save-todos',
  SELECT_DIRECTORY: 'select-directory',
  GET_DATA_DIRECTORY: 'get-data-directory',
  EXPORT_TODOS: 'export-todos',
  GET_WINDOW_STATE: 'get-window-state',
  SAVE_WINDOW_STATE: 'save-window-state',
} as const;

export const DEFAULT_WINDOW_STATE = {
  width: 1200,
  height: 800,
  x: undefined as number | undefined,
  y: undefined as number | undefined,
};

export const STORAGE_KEY = 'todo-app-data';
