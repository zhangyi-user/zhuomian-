import { app, BrowserWindow, ipcMain, dialog } from 'electron';
import * as path from 'path';
import * as fs from 'fs';
import Store from 'electron-store';
import { Todo, TodoStore } from '../shared/types';
import { IPC_CHANNELS, DEFAULT_WINDOW_STATE } from '../shared/constants';

interface WindowState {
  width: number;
  height: number;
  x?: number;
  y?: number;
}

interface AppStore {
  windowState: WindowState;
  dataDirectory: string;
}

const store = new Store<AppStore>({
  defaults: {
    windowState: DEFAULT_WINDOW_STATE,
    dataDirectory: '',
  },
});

let mainWindow: BrowserWindow | null = null;
const isDev = process.env.NODE_ENV === 'development';

const TODO_FILE_NAME = 'todos.json';

function getTodoFilePath(): string {
  const dataDirectory = store.get('dataDirectory');
  if (dataDirectory) {
    return path.join(dataDirectory, TODO_FILE_NAME);
  }
  return path.join(app.getPath('userData'), TODO_FILE_NAME);
}

function createWindow(): void {
  const windowState = store.get('windowState');

  mainWindow = new BrowserWindow({
    width: windowState.width,
    height: windowState.height,
    x: windowState.x,
    y: windowState.y,
    minWidth: 800,
    minHeight: 600,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js'),
    },
    titleBarStyle: 'default',
    show: false,
  });

  if (isDev) {
    mainWindow.loadURL('http://localhost:3000');
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(path.join(__dirname, '../renderer/index.html'));
  }

  mainWindow.once('ready-to-show', () => {
    mainWindow?.show();
  });

  mainWindow.on('close', () => {
    if (mainWindow) {
      const bounds = mainWindow.getBounds();
      store.set('windowState', {
        width: bounds.width,
        height: bounds.height,
        x: bounds.x,
        y: bounds.y,
      });
    }
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (mainWindow === null) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

ipcMain.handle(IPC_CHANNELS.GET_TODOS, async (): Promise<Todo[]> => {
  try {
    const filePath = getTodoFilePath();
    if (!fs.existsSync(filePath)) {
      return [];
    }
    const data = fs.readFileSync(filePath, 'utf-8');
    const store: TodoStore = JSON.parse(data);
    return store.todos || [];
  } catch (error) {
    console.error('读取待办事项失败:', error);
    return [];
  }
});

ipcMain.handle(IPC_CHANNELS.SAVE_TODOS, async (_, todos: Todo[]): Promise<boolean> => {
  try {
    const filePath = getTodoFilePath();
    const dir = path.dirname(filePath);
    
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    
    const store: TodoStore = {
      todos,
      dataDirectory: dir,
    };
    
    fs.writeFileSync(filePath, JSON.stringify(store, null, 2), 'utf-8');
    return true;
  } catch (error) {
    console.error('保存待办事项失败:', error);
    return false;
  }
});

ipcMain.handle(IPC_CHANNELS.SELECT_DIRECTORY, async (): Promise<string | null> => {
  if (!mainWindow) return null;
  
  const result = await dialog.showOpenDialog(mainWindow, {
    properties: ['openDirectory'],
    title: '选择待办事项存储目录',
  });
  
  if (!result.canceled && result.filePaths.length > 0) {
    const selectedPath = result.filePaths[0];
    store.set('dataDirectory', selectedPath);
    return selectedPath;
  }
  return null;
});

ipcMain.handle(IPC_CHANNELS.GET_DATA_DIRECTORY, async (): Promise<string> => {
  return store.get('dataDirectory') || app.getPath('userData');
});

ipcMain.handle(IPC_CHANNELS.EXPORT_TODOS, async (_, todos: Todo[]): Promise<boolean> => {
  console.log('导出待办事项，数量:', todos.length);
  
  if (!mainWindow) {
    console.error('主窗口不存在');
    return false;
  }
  
  if (!todos || todos.length === 0) {
    console.log('没有待办事项可导出');
    return false;
  }
  
  const result = await dialog.showSaveDialog(mainWindow, {
    title: '导出待办事项',
    defaultPath: `todos_${new Date().toISOString().split('T')[0]}.txt`,
    filters: [
      { name: '文本文件', extensions: ['txt'] },
      { name: '所有文件', extensions: ['*'] },
    ],
  });
  
  console.log('保存对话框结果:', result);
  
  if (result.canceled) {
    console.log('用户取消了导出');
    return false;
  }
  
  if (result.filePath) {
    try {
      const content = generateExportContent(todos);
      fs.writeFileSync(result.filePath, content, 'utf-8');
      console.log('导出成功，文件路径:', result.filePath);
      return true;
    } catch (error) {
      console.error('导出失败:', error);
      throw error;
    }
  }
  return false;
});

function generateExportContent(todos: Todo[]): string {
  const lines: string[] = [];
  lines.push('待办事项列表');
  lines.push(`导出时间: ${new Date().toLocaleString('zh-CN')}`);
  lines.push('='.repeat(50));
  lines.push('');
  
  const completed = todos.filter(t => t.completed);
  const active = todos.filter(t => !t.completed);
  
  lines.push(`总计: ${todos.length} 项`);
  lines.push(`已完成: ${completed.length} 项`);
  lines.push(`未完成: ${active.length} 项`);
  lines.push('');
  lines.push('-'.repeat(50));
  lines.push('');
  
  if (active.length > 0) {
    lines.push('【未完成】');
    lines.push('');
    active.forEach((todo, index) => {
      lines.push(`${index + 1}. ${todo.title}`);
      lines.push(`   创建时间: ${new Date(todo.createdAt).toLocaleString('zh-CN')}`);
      if (todo.content) {
        lines.push(`   内容: ${todo.content}`);
      }
      lines.push('');
    });
  }
  
  if (completed.length > 0) {
    lines.push('【已完成】');
    lines.push('');
    completed.forEach((todo, index) => {
      lines.push(`${index + 1}. [✓] ${todo.title}`);
      lines.push(`   创建时间: ${new Date(todo.createdAt).toLocaleString('zh-CN')}`);
      if (todo.content) {
        lines.push(`   内容: ${todo.content}`);
      }
      lines.push('');
    });
  }
  
  return lines.join('\n');
}
