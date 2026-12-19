import { useState, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

function MarkdownTool() {
  // 默认示例内容
  const defaultContent = `# Markdown 编辑器

欢迎使用 Markdown 编辑器！支持 **GFM (GitHub Flavored Markdown)** 语法。

## 功能特性

- [x] 实时预览
- [x] 支持表格、任务列表
- [x] 支持代码高亮
- [x] 支持数学公式（需额外插件）

## 代码示例

\`\`\`javascript
function hello() {
  console.log("Hello, Markdown!");
}
\`\`\`

## 表格示例

| 语法 | 描述 |
| :--- | :--- |
| 标题 | # 号表示标题 |
| 列表 | - 或 * 表示无序列表 |
| 链接 | [文字](链接地址) |

> 引用文本：Markdown 是一种轻量级标记语言。
`;

  const [content, setContent] = useState(defaultContent);
  const [viewMode, setViewMode] = useState<'split' | 'edit' | 'preview'>('split');
  const [wordCount, setWordCount] = useState(0);

  // 统计字数
  useEffect(() => {
    const count = content.replace(/\s+/g, '').length;
    setWordCount(count);
  }, [content]);

  // 清空内容
  const handleClear = () => {
    if (window.confirm('确定要清空所有内容吗？')) {
      setContent('');
    }
  };

  // 下载 Markdown 文件
  const handleDownload = () => {
    const blob = new Blob([content], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `document_${Date.now()}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // 复制到剪贴板
  const handleCopy = () => {
    navigator.clipboard.writeText(content);
    alert('Markdown 源码已复制到剪贴板');
  };

  return (
    <main className="content markdown-tool-container">
      <h1>Markdown 编辑器</h1>
      <hr />

      {/* 工具栏 */}
      <div className="md-toolbar">
        <div className="md-toolbar-left">
          <div className="md-view-switch">
            <button 
              className={viewMode === 'edit' ? 'active' : ''}
              onClick={() => setViewMode('edit')}
              title="仅编辑"
            >
              编辑
            </button>
            <button 
              className={viewMode === 'split' ? 'active' : ''}
              onClick={() => setViewMode('split')}
              title="分屏预览"
            >
              分屏
            </button>
            <button 
              className={viewMode === 'preview' ? 'active' : ''}
              onClick={() => setViewMode('preview')}
              title="仅预览"
            >
              预览
            </button>
          </div>
        </div>

        <div className="md-toolbar-right">
          <span className="md-word-count">字数：{wordCount}</span>
          <button onClick={handleCopy} className="btn-sm">复制源码</button>
          <button onClick={handleDownload} className="btn-sm">下载 .md</button>
          <button onClick={handleClear} className="btn-sm btn-danger">清空</button>
        </div>
      </div>

      {/* 编辑与预览区 */}
      <div className={`md-workspace md-mode-${viewMode}`}>
        {/* 编辑区 */}
        {(viewMode === 'edit' || viewMode === 'split') && (
          <div className="md-editor-pane">
            <div className="md-pane-header">Markdown 源码</div>
            <textarea
              className="md-textarea"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="在此输入 Markdown 内容..."
              spellCheck={false}
            />
          </div>
        )}

        {/* 预览区 */}
        {(viewMode === 'preview' || viewMode === 'split') && (
          <div className="md-preview-pane">
            <div className="md-pane-header">实时预览</div>
            <div className="md-preview-content markdown-body">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {content}
              </ReactMarkdown>
            </div>
          </div>
        )}
      </div>

      {/* 说明 */}
      <div className="base64-tips">
        <h3>说明</h3>
        <ul>
          <li><strong>实时渲染</strong>：左侧输入 Markdown，右侧即时渲染预览效果</li>
          <li><strong>GFM 支持</strong>：支持表格、任务列表（- [ ]）、删除线（~~text~~）等 GitHub 风格语法</li>
          <li><strong>安全性</strong>：默认过滤 HTML 标签，防止 XSS 攻击</li>
          <li><strong>导出</strong>：支持将内容下载为 .md 文件</li>
        </ul>
      </div>
    </main>
  );
}

export default MarkdownTool;