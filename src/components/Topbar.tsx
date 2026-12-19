interface TopbarProps {
  searchKeyword: string;
  setSearchKeyword: (keyword: string) => void;
  onMenuClick: () => void;
}

function Topbar({ searchKeyword, setSearchKeyword, onMenuClick }: TopbarProps) {
  return (
    <header className="topbar">
      <div onClick={onMenuClick} style={{ cursor: 'pointer', fontSize: '20px' }}>
        ☰
      </div>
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