function App() {
  return (
    <div className="app">

      {/* 侧边栏：品牌名 + 菜单 */}
      <div className="sidebar">
        <div className="brand">品牌名</div>
        <nav className="nav">
          <div>下载</div>
          <div>在线文档</div>
          <div>功能清单</div>
          <div>购买授权许可</div>
          <div>购买源码</div>
          <div>技术支持服务</div>
          <div>关于我们</div>
          <div>联系我们</div>
          <div>赞助我们</div>
          <div>全站检索</div>
          <div>演示环境</div>
          <div>感谢</div>
          <div>常用工具（当前页）</div>
        </nav>
      </div>

      {/* 右侧主体：顶栏 + 内容 + 页脚 */}
      <div className="main">

        <header className="topbar">
          <div>☰ 菜单按钮</div>
          <div>搜索框</div>
        </header>

        <main className="content">
          <h1>常用工具</h1>
          <hr />
          <section>
            <h2>1、实用优秀小工具（在线）</h2>
            <div>工具表格占位（4列，后续用数据渲染）</div>
          </section>
          <hr />
          <section>
            <h2>2、广告推荐区</h2>
            <div>云主机推荐占位</div>
          </section>
        </main>

        <footer className="footer">
          <div>Copyright ©2017-2026 版权所有</div>
        </footer>

      </div>
    </div>
  );
}

export default App;