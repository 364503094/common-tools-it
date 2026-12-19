import { MENU_ITEMS } from '../config/menu';
import { useHashRoute } from '../hooks/useHashRoute';

function Sidebar() {
  const currentPath = useHashRoute();

  return (
    <div className="sidebar">
      <div className="brand">品牌名</div>
      <nav className="nav">
        {MENU_ITEMS.map((item) => {
          // 判断当前菜单是否激活
          const isActive = item.href === `#${currentPath}`;
          
          return (
            <a
              key={item.href}
              href={item.href}
              className={isActive ? 'active' : ''}
            >
              {item.text}
            </a>
          );
        })}
      </nav>
    </div>
  );
}

export default Sidebar;