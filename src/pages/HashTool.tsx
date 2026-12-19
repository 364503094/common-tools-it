import { useState } from 'react';

function HashTool() {
  const [input, setInput] = useState('');
  const [salt, setSalt] = useState('');
  const [output, setOutput] = useState('');
  const [algorithm, setAlgorithm] = useState('SHA-256');
  const [error, setError] = useState('');

  // 支持的算法列表
  const algorithms = ['SHA-256', 'SHA-512', 'SHA-384', 'SHA-224', 'SHA-1'];

  // 生成随机盐值 (16位随机字符串)
  const generateRandomSalt = () => {
    const randomStr = Array.from(crypto.getRandomValues(new Uint8Array(8)))
      .map(b => b.toString(16).padStart(2, '0'))
      .join('');
    setSalt(randomStr);
  };

  // 执行加盐加密
  const handleHash = async () => {
    try {
      setError('');
      if (!input) {
        setError('请输入要加密的文本');
        return;
      }

      // 将原文和盐值拼接 (常见做法：原文 + 盐值)
      const combinedStr = input + salt;
      
      // 使用 Web Crypto API 进行哈希计算
      const msgBuffer = new TextEncoder().encode(combinedStr);
      const hashBuffer = await crypto.subtle.digest(algorithm, msgBuffer);
      
      // 将 ArrayBuffer 转换为十六进制字符串
      const hashArray = Array.from(new Uint8Array(hashBuffer));
      const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
      
      setOutput(hashHex);
    } catch (e) {
      setError('加密失败：' + (e as Error).message);
      setOutput('');
    }
  };

  // 清空
  const handleClear = () => {
    setInput('');
    setSalt('');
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

  return (
    <main className="content">
      <h1>加盐加密 (Hash with Salt)</h1>
      <hr />
      
      {/* 配置区 */}
      <div className="json-toolbar">
        <div className="indent-select">
          <label>算法：</label>
          <select value={algorithm} onChange={(e) => setAlgorithm(e.target.value)}>
            {algorithms.map(alg => (
              <option key={alg} value={alg}>{alg}</option>
            ))}
          </select>
        </div>
        
        <button onClick={generateRandomSalt} className="btn">🎲 随机生成盐值</button>
        <button onClick={handleHash} className="btn btn-primary">开始加密</button>
        <button onClick={handleClear} className="btn btn-danger">清空</button>
      </div>

      {/* 错误提示 */}
      {error && (
        <div className="json-error">
          <strong>错误：</strong>{error}
        </div>
      )}

      {/* 输入区 */}
      <div className="hash-input-group">
        <div className="hash-input-row">
          <label>原文 (Plain Text)：</label>
          <textarea
            className="json-textarea hash-textarea"
            placeholder="请输入要加密的原文..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            spellCheck={false}
          />
        </div>

        <div className="hash-input-row">
          <label>盐值 (Salt)：</label>
          <input
            type="text"
            className="hash-input"
            placeholder="请输入盐值（可选，建议随机生成）"
            value={salt}
            onChange={(e) => setSalt(e.target.value)}
          />
        </div>
      </div>

      {/* 输出区 */}
      <div className="json-panel" style={{ marginTop: '16px' }}>
        <div className="json-panel-header">
          <span>加密结果 ({algorithm})</span>
          <span className="json-panel-actions">
            <button onClick={handleCopy} disabled={!output} className="btn-sm">复制</button>
          </span>
        </div>
        <textarea
          className="json-textarea hash-textarea"
          placeholder="加密后的 Hash 值..."
          value={output}
          readOnly
          spellCheck={false}
        />
      </div>

      {/* 说明 */}
      <div className="base64-tips">
        <h3>什么是加盐加密？</h3>
        <ul>
          <li><strong>加盐（Salting）</strong>是指在加密前，在原文中追加一段随机字符串（盐值），然后再进行哈希运算。</li>
          <li>加盐可以有效防止<strong>彩虹表（Rainbow Table）</strong>攻击，即使两个用户使用了相同的密码，加盐后生成的 Hash 值也会完全不同。</li>
          <li>本工具采用 <code>原文 + 盐值</code> 的拼接方式进行 {algorithm} 哈希运算，输出 16 进制字符串。</li>
        </ul>
      </div>
    </main>
  );
}

export default HashTool;