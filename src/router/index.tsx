import { useHashRoute } from '../hooks/useHashRoute';
import useKeyboardNavigation from '../hooks/useKeyboardNavigation'; // 引入新 Hook

import Home from '../pages/Home';
import Download from '../pages/Download';
import Docs from '../pages/Docs';
import About from '../pages/About';
import NotFound from '../pages/NotFound';
import JsonTool from '../pages/JsonTool';
import Base64Tool from '../pages/Base64Tool';
import HashTool from '../pages/HashTool'; // 引入新组件
import UrlTool from '../pages/UrlTool'; // 引入新组件
import TimestampTool from '../pages/TimestampTool'; // 引入新组件




interface RouterProps {
  searchKeyword: string;
}

// 路由映射表（Home 需要额外 props，单独处理）
const ROUTES: Record<string, React.ComponentType<any>> = {
  '/': Home,
  '/download': Download,
  '/docs': Docs,
  '/about': About,
  '/tool/json': JsonTool,
  '/tool/base64': Base64Tool,
  '/tool/hash': HashTool, // 添加加盐加密工具路由映射
  '/tool/url': UrlTool, // 添加URL编解码工具路由映射
  '/tool/timestamp': TimestampTool, // 添加路由映射
};

function Router({ searchKeyword }: RouterProps) {
  const path = useHashRoute();
  
  // 根据路径找到对应组件，找不到则显示 404
  const PageComponent = ROUTES[path] || NotFound;
  
  // 启用键盘导航
  useKeyboardNavigation();
  
  // Home 页面需要传 searchKeyword，其他页面不需要
  if (path === '/') {
    return <Home searchKeyword={searchKeyword} />;
  }
  
  return <PageComponent />;
}

export default Router;