import React, { useState, useEffect } from 'react';
import './styles/App.css';

const App: React.FC = () => {
  const [appVersion, setAppVersion] = useState<string>('');
  const [platform, setPlatform] = useState<string>('');
  const [count, setCount] = useState<number>(0);

  useEffect(() => {
    // 获取应用信息
    const getAppInfo = async () => {
      try {
        if (window.electronAPI) {
          const version = await window.electronAPI.getAppVersion();
          const plat = await window.electronAPI.getPlatform();
          setAppVersion(version);
          setPlatform(plat);
        }
      } catch (error) {
        console.error('获取应用信息失败:', error);
      }
    };

    getAppInfo();
  }, []);

  return (
    <div className="app">
      <header className="app-header">
        <h1>Electron + React 应用</h1>
        <div className="app-info">
          <p>版本: {appVersion || '加载中...'}</p>
          <p>平台: {platform || '加载中...'}</p>
        </div>
      </header>

      <main className="app-main">
        <div className="card">
          <h2>欢迎使用 Electron React 脚手架</h2>
          <p>
            这是一个使用 Electron 和 React 构建的桌面应用程序。
          </p>
          
          <div className="counter-section">
            <p>点击次数: <strong>{count}</strong></p>
            <button 
              className="btn-primary"
              onClick={() => setCount(count + 1)}
            >
              点击我
            </button>
          </div>
        </div>

        <div className="features">
          <h3>功能特性</h3>
          <ul>
            <li>React 18 支持</li>
            <li>TypeScript 支持</li>
            <li>热重载开发环境</li>
            <li>IPC 通信示例</li>
            <li>跨平台打包支持</li>
          </ul>
        </div>
      </main>

      <footer className="app-footer">
        <p>Built with Electron + React</p>
      </footer>
    </div>
  );
};

export default App;
