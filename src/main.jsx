import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import site from './site.js';
import './style.css';

// 页面壳设置：HTML 骨架只保留挂载点，语言与首屏动画准备都在入口完成。
document.documentElement.lang = site.meta.lang;

// 首屏动画准备：先隐藏页头和主卡片，避免“先出现再飞入”的闪动。
// 减少动态效果时不隐藏；另有 4 秒兜底，动画加载慢或失败也不会一直空屏。
const rootElement = document.documentElement;
const reduceMotion =
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if (!reduceMotion) {
  rootElement.classList.add('preload-anim');
  window.setTimeout(() => rootElement.classList.remove('preload-anim'), 4000);
}

createRoot(document.getElementById('root')).render(<App />);
