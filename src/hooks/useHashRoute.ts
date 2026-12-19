import { useSyncExternalStore } from 'react';

// 订阅 hashchange 事件
function subscribe(callback: () => void) {
  window.addEventListener('hashchange', callback);
  return () => window.removeEventListener('hashchange', callback);
}

// 获取当前 hash 值（去掉 # 前缀，默认返回 '/'）
function getSnapshot() {
  return window.location.hash.slice(1) || '/';
}

// 自定义 Hook：返回当前路由路径
export function useHashRoute() {
  return useSyncExternalStore(subscribe, getSnapshot);
}