import { MENU_ITEMS } from '../config/menu';

function Sidebar() {
  return (
    <div className="sidebar">
      <div className="brand">品牌名</div>
      <nav className="nav">
        {MENU_ITEMS.map((item) => (
          <div
            key={item.href}
            className={item.active ? 'active' : ''}
          >
            {item.text}
          </div>
        ))}
      </nav>
    </div>
  );
}

export default Sidebar;