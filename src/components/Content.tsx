import { TOOL_LIST } from '../config/tools';

function Content() {
  return (
    <main className="content">
      <h1>常用工具</h1>
      <hr />
      <section>
        <h2>1、实用优秀小工具（在线）</h2>
        <div className="tool-grid">
          {TOOL_LIST.map((tool) => (
            <div key={tool.url} className="tool-card">
              <div className="tool-name">
                {tool.name}
                {tool.tag && <span className="tool-tag">{tool.tag}</span>}
              </div>
              <div className="tool-desc">{tool.desc}</div>
            </div>
          ))}
        </div>
      </section>
      <hr />
      <section>
        <h2>2、广告推荐区</h2>
        <div>云主机推荐占位</div>
      </section>
    </main>
  );
}

export default Content;