# Electron + React 桌面应用脚手架

一个基于 Electron 和 React 的桌面应用开发脚手架，支持 TypeScript、热重载和跨平台打包。

## 功能特性

- ⚛️ **React 18** - 最新的 React 版本，支持 Hooks 和并发特性
- 📘 **TypeScript** - 完整的类型支持
- 🔄 **热重载** - 开发时自动刷新
- 🎨 **CSS 支持** - 支持 CSS 和样式加载器
- 📦 **跨平台打包** - 支持 Windows、macOS 和 Linux
- 🔒 **安全** - 启用 Context Isolation 和合理的 CSP 配置
- 🛠️ **IPC 通信** - 预配置的进程间通信示例

## 项目结构

```
electron-react-app/
├── src/
│   ├── main/              # Electron 主进程
│   │   ├── main.ts        # 主进程入口
│   │   └── preload.ts     # 预加载脚本
│   └── renderer/          # React 渲染进程
│       ├── components/    # React 组件
│       ├── styles/        # CSS 样式
│       ├── App.tsx        # 主应用组件
│       ├── index.tsx      # 渲染进程入口
│       └── index.html     # HTML 模板
├── dist/                  # 构建输出
├── release/               # 打包输出
├── webpack.main.config.js      # 主进程 webpack 配置
├── webpack.renderer.config.js  # 渲染进程 webpack 配置
├── webpack.preload.config.js   # 预加载脚本 webpack 配置
├── package.json
└── tsconfig.json
```

## 快速开始

### 安装依赖

```bash
npm install
```

### 开发模式

启动开发服务器（支持热重载）：

```bash
npm run dev
```

这会同时启动：
- Webpack dev server（端口 3000）用于渲染进程
- Electron 主进程（自动监视文件变化）

### 构建应用

```bash
# 构建生产版本
npm run build

# 或者分别构建
npm run build:main      # 构建主进程
npm run build:renderer  # 构建渲染进程
```

### 运行生产版本

```bash
npm run start
```

### 打包应用

```bash
# 打包所有平台
npm run dist

# 打包特定平台
npm run dist:win    # Windows
npm run dist:mac    # macOS
npm run dist:linux  # Linux
```

打包后的应用位于 `release` 目录。

## 开发指南

### 添加 IPC 通信

1. 在主进程中添加处理程序（`src/main/main.ts`）：

```typescript
ipcMain.handle('my-channel', async (event, data) => {
  // 处理逻辑
  return result;
});
```

2. 在预加载脚本中暴露 API（`src/main/preload.ts`）：

```typescript
contextBridge.exposeInMainWorld('electronAPI', {
  myChannel: (data: any) => ipcRenderer.invoke('my-channel', data),
});
```

3. 在渲染进程中使用（`src/renderer/App.tsx`）：

```typescript
const result = await window.electronAPI.myChannel(data);
```

### 添加新组件

1. 在 `src/renderer/components/` 创建组件文件
2. 在需要的地方导入使用

### 添加样式

- 全局样式：`src/renderer/styles/global.css`
- 组件样式：可以在组件旁创建 `.css` 文件或使用 CSS-in-JS

## 脚本说明

| 脚本 | 说明 |
|------|------|
| `npm run dev` | 启动开发服务器（主进程 + 渲染进程） |
| `npm run dev:main` | 仅启动主进程开发模式 |
| `npm run dev:renderer` | 仅启动渲染进程开发服务器 |
| `npm run build` | 构建生产版本 |
| `npm run start` | 运行生产版本 |
| `npm run dist` | 打包应用 |
| `npm run dist:win` | 打包 Windows 版本 |
| `npm run dist:mac` | 打包 macOS 版本 |
| `npm run dist:linux` | 打包 Linux 版本 |

## 技术栈

- [Electron](https://www.electronjs.org/) - 桌面应用框架
- [React](https://reactjs.org/) - UI 库
- [TypeScript](https://www.typescriptlang.org/) - 类型系统
- [Webpack](https://webpack.js.org/) - 构建工具
- [Babel](https://babeljs.io/) - JavaScript 编译器
- [electron-builder](https://www.electron.build/) - 应用打包工具

## 许可证

MIT
