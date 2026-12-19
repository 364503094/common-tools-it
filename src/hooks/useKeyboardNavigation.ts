import { useEffect } from 'react';

/**
 * 监听键盘左右方向键，实现路由前进/后退
 * 左箭头 (ArrowLeft) -> 后退
 * 右箭头 (ArrowRight) -> 前进
 */
function useKeyboardNavigation() {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      // 如果当前焦点在输入框、文本域或可编辑元素中，则不触发路由跳转
      const activeElement = document.activeElement;
      const isInput = 
        activeElement?.tagName === 'INPUT' || 
        activeElement?.tagName === 'TEXTAREA' || 
        (activeElement as HTMLElement)?.isContentEditable;

      if (isInput) return;

      switch (event.key) {
        case 'ArrowLeft':
          // 后退一页
          window.history.back();
          break;
        case 'ArrowRight':
          // 前进一页
          window.history.forward();
          break;
        default:
          break;
      }
    };

    // 添加事件监听
    window.addEventListener('keydown', handleKeyDown);

    // 组件卸载时移除监听，防止内存泄漏
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);
}

export default useKeyboardNavigation;