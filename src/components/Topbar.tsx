interface TopbarProps {
  searchKeyword: string;
  setSearchKeyword: (keyword: string) => void;
}

function Topbar({ searchKeyword, setSearchKeyword }: TopbarProps) {
  return (
    <header className="topbar">
      <div>☰ 菜单按钮</div>
      <div>
        <input
          type="text"
          placeholder="搜索工具..."
          value={searchKeyword}
          onChange={(e) => setSearchKeyword(e.target.value)}
        />
      </div>
    </header>
  );
}

export default Topbar;