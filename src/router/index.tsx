import { useHashRoute } from '../hooks/useHashRoute';
import Home from '../pages/Home';
import Download from '../pages/Download';
import Docs from '../pages/Docs';
import About from '../pages/About';
import NotFound from '../pages/NotFound';

// 路由映射表
const ROUTES: Record<string, React.ComponentType> = {
  '/': Home,
  '/download': Download,
  '/docs': Docs,
  '/about': About,
};

function Router() {
  const path = useHashRoute();
  
  // 根据路径找到对应组件，找不到则显示 404
  const PageComponent = ROUTES[path] || NotFound;
  
  return <PageComponent />;
}

export default Router;