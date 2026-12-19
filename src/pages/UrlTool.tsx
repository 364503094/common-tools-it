import { useState } from 'react';

function UrlTool() {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');
  const [mode, setMode] = useState<'encode' | 'decode'>('encode');
  const [encodeType, setEncodeType] = useState<'uri' | 'component'>('component');

  // URL 编码
  const handleEncode = () => {
    try {
      setError('');
      let encoded = '';
      if (encodeType === 'uri') {
        // encodeURI: 不编码保留字符 : / ? & = # 等
        encoded = encodeURI(input);
      } else {
        // encodeURIComponent: 编码所有特殊字符（推荐用于参数值）
        encoded = encodeURIComponent(input);
      }
      setOutput(encoded);
    } catch (e) {
      setError('编码失败：' + (e as Error).message);
      setOutput('');
    }
  };

  // URL 解码
  const handleDecode = () => {
    try {
      setError('');
      let decoded = '';
      if (encodeType === 'uri') {
        decoded = decodeURI(input);
      } else {
        decoded = decodeURIComponent(input);
      }
      setOutput(decoded);
    } catch (e) {
      setError('解码失败：' + (e as Error).message);
      setOutput('');
    }
  };

  // 执行转换
  const handleConvert = () => {
    if (mode === 'encode') {
      handleEncode();
    } else {
      handleDecode();
    }
  };

  // 切换模式
  const handleModeChange = (newMode: 'encode' | 'decode') => {
    setMode(newMode);
    setOutput('');
    setError('');
  };

  // 交换输入输出
  const handleSwap = () => {
    setInput(output);
    setOutput(input);
    setMode(mode === 'encode' ? 'decode' : 'encode');
    setError('');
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

  // 加载示例
  const loadExample = () => {
    if (mode === 'encode') {
      setInput('https://www.example.com/search?q=React 教程&category=前端#top');
    } else {
      setInput('https%3A%2F%2Fwww.example.com%2Fsearch%3Fq%3DReact%2520%25E6%2595%2599%25E7%25A8%258B%26category%3D%25E5%2589%258D%25E7%25AB%25AF%23top');
    }
    setError('');
  };

  return (
    <main className="content">
      <h1>URL 编解码</h1>
      <hr />
      
      {/* 模式切换 */}
      <div className="base64-mode">
        <button
          className={`btn ${mode === 'encode' ? 'btn-primary' : ''}`}
          onClick={() => handleModeChange('encode')}
        >
          编码（URL → 编码）
        </button>
        <button
          className={`btn ${mode === 'decode' ? 'btn-primary' : ''}`}
          onClick={() => handleModeChange('decode')}
        >
          解码（编码 → URL）
        </button>
      </div>

      {/* 编码类型选择 */}
      <div className="json-toolbar">
        <div className="indent-select">
          <label>编码方式：</label>
          <select 
            value={encodeType} 
            onChange={(e) => setEncodeType(e.target.value as 'uri' | 'component')}
          >
            <option value="component">encodeURIComponent（推荐）</option>
            <option value="uri">encodeURI</option>
          </select>
        </div>
      </div>

      {/* 操作按钮区 */}
      <div className="json-toolbar">
        <button onClick={handleConvert} className="btn btn-primary">
          {mode === 'encode' ? '编码' : '解码'}
        </button>
        <button onClick={handleSwap} className="btn">
          交换 ⇄
        </button>
        <button onClick={loadExample} className="btn">
          加载示例
        </button>
        <button onClick={handleClear} className="btn btn-danger">
          清空
        </button>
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
            <span>{mode === 'encode' ? '输入 URL/文本' : '输入编码字符串'}</span>
            <span className="json-panel-actions">
              <button onClick={handleCopy} disabled={!input} className="btn-sm">
                复制
              </button>
            </span>
          </div>
          <textarea
            className="json-textarea"
            placeholder={
              mode === 'encode'
                ? '请输入要编码的 URL 或文本...'
                : '请输入要解码的编码字符串...'
            }
            value={input}
            onChange={(e) => setInput(e.target.value)}
            spellCheck={false}
          />
        </div>

        <div className="json-panel">
          <div className="json-panel-header">
            <span>{mode === 'encode' ? '输出编码结果' : '输出解码结果'}</span>
            <span className="json-panel-actions">
              <button onClick={handleCopy} disabled={!output} className="btn-sm">
                复制
              </button>
            </span>
          </div>
          <textarea
            className="json-textarea"
            placeholder="转换结果..."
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

      {/* 说明 */}
      <div className="base64-tips">
        <h3>说明</h3>
        <ul>
          <li><strong>encodeURIComponent</strong>：编码所有特殊字符（包括 : / ? & = # 等），适用于 URL 参数值</li>
          <li><strong>encodeURI</strong>：保留 URL 保留字符（: / ? & = # 等），适用于完整 URL</li>
          <li>编码后的字符以 % 开头，后跟两位十六进制数（如：空格 → %20，中文 → %E4%B8%AD%E6%96%87）</li>
          <li>常用于 URL 参数传递、重定向链接、API 请求等场景</li>
        </ul>
      </div>
    </main>
  );
}

export default UrlTool;