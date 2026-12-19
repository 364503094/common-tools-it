import Sidebar from './components/Sidebar';
import Topbar from './components/Topbar';
import Router from './router';
import Footer from './components/Footer';

function App() {
  return (
    <div className="app">
      <Sidebar />
      <div className="main">
        <Topbar />
        <Router />
        <Footer />
      </div>
    </div>
  );
}

export default App;