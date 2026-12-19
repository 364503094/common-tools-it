import { useState } from 'react';
import Sidebar from './components/Sidebar';
import Topbar from './components/Topbar';
import Router from './router';
import Footer from './components/Footer';

function App() {
  const [searchKeyword, setSearchKeyword] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="app">
      <Sidebar open={sidebarOpen} />
      <div className="main">
        <Topbar 
          searchKeyword={searchKeyword} 
          setSearchKeyword={setSearchKeyword}
          onMenuClick={() => setSidebarOpen(!sidebarOpen)}
        />
        <Router searchKeyword={searchKeyword} />
        <Footer />
      </div>
    </div>
  );
}

export default App;