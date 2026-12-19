import { useHashRoute } from '../hooks/useHashRoute';
import useKeyboardNavigation from '../hooks/useKeyboardNavigation'; // 引入新 Hook

import Home from '../pages/Home';
import Download from '../pages/Download';
import Docs from '../pages/Docs';
import About from '../pages/About';
import NotFound from '../pages/NotFound';
import JsonTool from '../pages/JsonTool';
import Base64Tool from '../pages/Base64Tool';
import HashTool from '../pages/HashTool'; // 引入哈希加密加盐组件
import UrlTool from '../pages/UrlTool'; // 引入URL编解码组件
import TimestampTool from '../pages/TimestampTool'; // 引入时间戳转换组件
import RegexTool from '../pages/RegexTool'; // 引入正则表达式测试组件
import MarkdownTool from '../pages/MarkdownTool'; // 引入Markdown文档编辑器新组件
import QrCodeTool from '../pages/QrCodeTool'; // 引入二维码生成组件
import ColorTool from '../pages/ColorTool'; // 引入颜色转换器组件
import SqlTool from '../pages/SqlTool'; // 引入SQL在线编辑器组件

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
  '/tool/timestamp': TimestampTool, // 添加时间戳转换工具路由映射
  '/tool/regex': RegexTool, // 添加正则表达式测试工具路由映射
  '/tool/markdown': MarkdownTool, // 添加Markdown文档编辑器工具路由映射
  '/tool/qrcode': QrCodeTool, // 添加二维码生成器路由映射
  '/tool/color': ColorTool, // 添加颜色转换器路由映射
  '/tool/sql': SqlTool, // 添加SQL在线编辑器路由映射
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