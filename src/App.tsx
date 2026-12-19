import { useState } from 'react';
import Sidebar from './components/Sidebar';
import Topbar from './components/Topbar';
import Router from './router';
import Footer from './components/Footer';

function App() {
  // 搜索关键词状态
  const [searchKeyword, setSearchKeyword] = useState('');

  return (
    <div className="app">
      <Sidebar />
      <div className="main">
        <Topbar 
          searchKeyword={searchKeyword} 
          setSearchKeyword={setSearchKeyword} 
        />
        <Router searchKeyword={searchKeyword} />
        <Footer />
      </div>
    </div>
  );
}

export default App;