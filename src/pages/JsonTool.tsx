import { useState } from 'react';

function JsonTool() {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');
  const [indent, setIndent] = useState(2);

  // 格式化 JSON
  const handleFormat = () => {
    try {
      setError('');
      const parsed = JSON.parse(input);
      const formatted = JSON.stringify(parsed, null, indent);
      setOutput(formatted);
    } catch (e) {
      setError('JSON 格式错误：' + (e as Error).message);
      setOutput('');
    }
  };

  // 压缩 JSON
  const handleCompress = () => {
    try {
      setError('');
      const parsed = JSON.parse(input);
      const compressed = JSON.stringify(parsed);
      setOutput(compressed);
    } catch (e) {
      setError('JSON 格式错误：' + (e as Error).message);
      setOutput('');
    }
  };

  // 转义 JSON
  const handleEscape = () => {
    try {
      setError('');
      const parsed = JSON.parse(input);
      const escaped = JSON.stringify(JSON.stringify(parsed));
      setOutput(escaped);
    } catch (e) {
      setError('JSON 格式错误：' + (e as Error).message);
      setOutput('');
    }
  };

  // 反转义 JSON
  const handleUnescape = () => {
    try {
      setError('');
      const unescaped = JSON.parse(input);
      const parsed = JSON.parse(unescaped);
      const formatted = JSON.stringify(parsed, null, indent);
      setOutput(formatted);
    } catch (e) {
      setError('JSON 格式错误：' + (e as Error).message);
      setOutput('');
    }
  };

  // 清空
  const handleClear = () => {
    setInput('');
    setOutput('');
    setError('');
  };

  // 复制结果
  const handleCopy = () => {
    if (output) {
      navigator.clipboard.writeText(output);
      alert('已复制到剪贴板');
    }
  };

  // 示例数据
  const loadExample = () => {
    const example = `{"name":"张三","age":28,"city":"北京","hobbies":["读书","游泳","编程"],"address":{"street":"中关村大街","zipcode":"100080"},"active":true}`;
    setInput(example);
    setError('');
  };

  return (
    <main className="content">
      <h1>JSON 格式化</h1>
      <hr />
      
      {/* 操作按钮区 */}
      <div className="json-toolbar">
        <button onClick={handleFormat} className="btn btn-primary">格式化</button>
        <button onClick={handleCompress} className="btn">压缩</button>
        <button onClick={handleEscape} className="btn">转义</button>
        <button onClick={handleUnescape} className="btn">反转义</button>
        <button onClick={loadExample} className="btn">加载示例</button>
        <button onClick={handleClear} className="btn btn-danger">清空</button>
        
        <div className="indent-select">
          <label>缩进：</label>
          <select value={indent} onChange={(e) => setIndent(Number(e.target.value))}>
            <option value={2}>2 空格</option>
            <option value={4}>4 空格</option>
            <option value={8}>8 空格</option>
            <option value={0}>Tab</option>
          </select>
        </div>
      </div>

      {/* 错误提示 */}
      {error && (
        <div className="json-error">
          <strong>错误：</strong>{error}
        </div>
      )}

      {/* 输入输出区 */}
      <div className="json-container">
        <div className="json-panel">
          <div className="json-panel-header">
            <span>输入</span>
            <span className="json-panel-actions">
              <button onClick={handleCopy} disabled={!input} className="btn-sm">复制</button>
            </span>
          </div>
          <textarea
            className="json-textarea"
            placeholder="请输入 JSON 字符串..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            spellCheck={false}
          />
        </div>

        <div className="json-panel">
          <div className="json-panel-header">
            <span>输出</span>
            <span className="json-panel-actions">
              <button onClick={handleCopy} disabled={!output} className="btn-sm">复制</button>
            </span>
          </div>
          <textarea
            className="json-textarea"
            placeholder="格式化结果..."
            value={output}
            readOnly
            spellCheck={false}
          />
        </div>
      </div>

      {/* 统计信息 */}
      {input && (
        <div className="json-stats">
          <span>输入长度：{input.length} 字符</span>
          {output && <span>输出长度：{output.length} 字符</span>}
        </div>
      )}
    </main>
  );
}

export default JsonTool;