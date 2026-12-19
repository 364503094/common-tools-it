import { useHashRoute } from '../hooks/useHashRoute';
import useKeyboardNavigation from '../hooks/useKeyboardNavigation';
import Home from '../pages/Home';
import Download from '../pages/Download';
import Docs from '../pages/Docs';
import About from '../pages/About';
import JsonTool from '../pages/JsonTool';
import Base64Tool from '../pages/Base64Tool';
import HashTool from '../pages/HashTool';
import UrlTool from '../pages/UrlTool';
import TimestampTool from '../pages/TimestampTool';
import RegexTool from '../pages/RegexTool';
import MarkdownTool from '../pages/MarkdownTool';
import QrCodeTool from '../pages/QrCodeTool';
import ColorTool from '../pages/ColorTool'; // 新增
import NotFound from '../pages/NotFound';

interface RouterProps {
  searchKeyword: string;
}

const ROUTES: Record<string, React.ComponentType<any>> = {
  '/': Home,
  '/download': Download,
  '/docs': Docs,
  '/about': About,
  '/tool/json': JsonTool,
  '/tool/base64': Base64Tool,
  '/tool/hash': HashTool,
  '/tool/url': UrlTool,
  '/tool/timestamp': TimestampTool,
  '/tool/regex': RegexTool,
  '/tool/markdown': MarkdownTool,
  '/tool/qrcode': QrCodeTool,
  '/tool/color': ColorTool, // 新增
};

function Router({ searchKeyword }: RouterProps) {
  const path = useHashRoute();
  useKeyboardNavigation();
  
  const PageComponent = ROUTES[path] || NotFound;
  
  if (path === '/') {
    return <Home searchKeyword={searchKeyword} />;
  }
  
  return <PageComponent />;
}

export default Router;