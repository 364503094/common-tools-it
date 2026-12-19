import { MENU_ITEMS } from '../config/menu';
import { useHashRoute } from '../hooks/useHashRoute';

interface SidebarProps {
  open: boolean;
}

function Sidebar({ open }: SidebarProps) {
  const currentPath = useHashRoute();

  return (
    <div className={`sidebar ${open ? 'open' : ''}`}>
      <div className="brand">品牌名</div>
      <nav className="nav">
        {MENU_ITEMS.map((item) => {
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