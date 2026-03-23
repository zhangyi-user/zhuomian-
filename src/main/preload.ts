import { contextBridge, ipcRenderer } from 'electron';
import { Todo } from '../shared/types';
import { IPC_CHANNELS } from '../shared/constants';

contextBridge.exposeInMainWorld('electronAPI', {
  getTodos: () => ipcRenderer.invoke(IPC_CHANNELS.GET_TODOS),
  saveTodos: (todos: Todo[]) => ipcRenderer.invoke(IPC_CHANNELS.SAVE_TODOS, todos),
  selectDirectory: () => ipcRenderer.invoke(IPC_CHANNELS.SELECT_DIRECTORY),
  getDataDirectory: () => ipcRenderer.invoke(IPC_CHANNELS.GET_DATA_DIRECTORY),
  exportTodos: (todos: Todo[]) => ipcRenderer.invoke(IPC_CHANNELS.EXPORT_TODOS, todos),
});

declare global {
  interface Window {
    electronAPI: {
      getTodos: () => Promise<Todo[]>;
      saveTodos: (todos: Todo[]) => Promise<boolean>;
      selectDirectory: () => Promise<string | null>;
      getDataDirectory: () => Promise<string>;
      exportTodos: (todos: Todo[]) => Promise<boolean>;
    };
  }
}
