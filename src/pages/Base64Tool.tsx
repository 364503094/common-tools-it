import { useState } from 'react';

function Base64Tool() {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');
  const [mode, setMode] = useState<'encode' | 'decode'>('encode');

  // 编码：字符串 -> Base64
  const handleEncode = () => {
    try {
      setError('');
      // 处理 UTF-8 编码（支持中文）
      const encoded = btoa(
        encodeURIComponent(input).replace(/%([0-9A-F]{2})/g, (_, p1) => {
          return String.fromCharCode(parseInt(p1, 16));
        })
      );
      setOutput(encoded);
    } catch (e) {
      setError('编码失败：' + (e as Error).message);
      setOutput('');
    }
  };

  // 解码：Base64 -> 字符串
  const handleDecode = () => {
    try {
      setError('');
      // 处理 UTF-8 解码（支持中文）
      const decoded = decodeURIComponent(
        atob(input)
          .split('')
          .map((c) => {
            return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
          })
          .join('')
      );
      setOutput(decoded);
    } catch (e) {
      setError('解码失败：' + (e as Error).message);
      setOutput('');
    }
  };

  // 执行编码/解码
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

  // 示例数据
  const loadExample = () => {
    if (mode === 'encode') {
      setInput('Hello, 世界！这是一段测试文本。');
    } else {
      setInput('SGVsbG8sIOS4lueVjO+8gei/meaYr+S4gOautea1i+ivleiWhuacrOOAgg==');
    }
    setError('');
  };

  return (
    <main className="content">
      <h1>Base64 编解码</h1>
      <hr />
      
      {/* 模式切换 */}
      <div className="base64-mode">
        <button
          className={`btn ${mode === 'encode' ? 'btn-primary' : ''}`}
          onClick={() => handleModeChange('encode')}
        >
          编码（文本 → Base64）
        </button>
        <button
          className={`btn ${mode === 'decode' ? 'btn-primary' : ''}`}
          onClick={() => handleModeChange('decode')}
        >
          解码（Base64 → 文本）
        </button>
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
            <span>{mode === 'encode' ? '输入文本' : '输入 Base64'}</span>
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
                ? '请输入要编码的文本...'
                : '请输入要解码的 Base64 字符串...'
            }
            value={input}
            onChange={(e) => setInput(e.target.value)}
            spellCheck={false}
          />
        </div>

        <div className="json-panel">
          <div className="json-panel-header">
            <span>{mode === 'encode' ? '输出 Base64' : '输出文本'}</span>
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
          <li>Base64 是一种基于 64 个可打印字符来表示二进制数据的编码方式</li>
          <li>编码后的数据比原始数据长约 33%</li>
          <li>支持中文和特殊字符（UTF-8 编码）</li>
          <li>常用于数据传输、加密、图片嵌入等场景</li>
        </ul>
      </div>
    </main>
  );
}

export default Base64Tool;