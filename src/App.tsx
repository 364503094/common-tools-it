import Sidebar from './components/Sidebar';
import Topbar from './components/Topbar';
import Content from './components/Content';
import Footer from './components/Footer';

function App() {
  return (
    <div className="app">
      <Sidebar />
      <div className="main">
        <Topbar />
        <Content />
        <Footer />
      </div>
    </div>
  );
}

export default App;