import { TOOL_LIST } from '../config/tools';

interface HomeProps {
  searchKeyword: string;
}

function Home({ searchKeyword }: HomeProps) {
  // 根据关键词过滤工具列表（匹配名称或描述）
  const filteredTools = TOOL_LIST.filter((tool) => {
    const keyword = searchKeyword.trim().toLowerCase();
    if (!keyword) return true; // 关键词为空，显示全部
    return (
      tool.name.toLowerCase().includes(keyword) ||
      tool.desc.toLowerCase().includes(keyword)
    );
  });

  return (
    <main className="content">
      <h1>常用工具</h1>
      <hr />
      <section>
        <h2>1、实用优秀小工具（在线）</h2>
        
        {/* 显示搜索结果提示 */}
        {searchKeyword && (
          <div>
            找到 {filteredTools.length} 个结果（关键词：{searchKeyword}）
            {filteredTools.length === 0 && '，试试其他关键词？'}
          </div>
        )}
        
        <div className="tool-grid">
          {filteredTools.map((tool) => (
            //div标签 改成 a标签，href引入跳转页面url
            <a key={tool.url} href={tool.url} className="tool-card"> 
              <div className="tool-name">
                {tool.name}
                {tool.tag && <span className="tool-tag">{tool.tag}</span>}
              </div>
              <div className="tool-desc">{tool.desc}</div>
            </a>
          ))}
        </div>
        
        {/* 无结果提示 */}
        {filteredTools.length === 0 && !searchKeyword && (
          <div>暂无工具</div>
        )}
      </section>
      <hr />
      <section>
        <h2>2、广告推荐区</h2>
        <div>云主机推荐占位</div>
      </section>
    </main>
  );
}

export default Home;