import { useState, useEffect, useMemo } from 'react';

interface MatchResult {
  index: number;
  text: string;
  groups: string[];
}

function RegexTool() {
  const [pattern, setPattern] = useState('');
  const [text, setText] = useState('');
  const [flags, setFlags] = useState('g');
  const [error, setError] = useState('');
  const [matchResults, setMatchResults] = useState<MatchResult[]>([]);
  const [highlightedText, setHighlightedText] = useState<React.ReactNode>(text);

  // 常用正则模板
  const commonPatterns = [
    { name: '邮箱地址', pattern: '[\\w.-]+@[\\w.-]+\\.\\w+' },
    { name: '手机号（中国）', pattern: '1[3-9]\\d{9}' },
    { name: 'URL链接', pattern: 'https?:\\/\\/[\\w\\-]+(\\.[\\w\\-]+)+[\\w\\-\\.,@?^=%&:/~\\+#]*' },
    { name: 'IPv4地址', pattern: '((25[0-5]|2[0-4]\\d|[01]?\\d\\d?)\\.){3}(25[0-5]|2[0-4]\\d|[01]?\\d\\d?)' },
    { name: '身份证号', pattern: '[1-9]\\d{5}(18|19|([23]\\d))\\d{2}((0[1-9])|(10|11|12))(([0-2][1-9])|10|20|30|31)\\d{3}[0-9Xx]' },
    { name: '日期(YYYY-MM-DD)', pattern: '\\d{4}-\\d{2}-\\d{2}' },
  ];

  // 执行正则匹配
  useEffect(() => {
    if (!pattern || !text) {
      setMatchResults([]);
      setHighlightedText(text);
      setError('');
      return;
    }

    try {
      setError('');
      const regex = new RegExp(pattern, flags);
      const results: MatchResult[] = [];
      let match: RegExpExecArray | null;
      
      // 重置 lastIndex（全局匹配时需要）
      if (flags.includes('g')) {
        regex.lastIndex = 0;
      }

      // 收集所有匹配结果
      while ((match = regex.exec(text)) !== null) {
        results.push({
          index: match.index,
          text: match[0],
          groups: Array.from(match).slice(1), // 去掉完整匹配，只保留分组
        });
        
        // 防止空匹配导致无限循环
        if (match[0] === '') {
          regex.lastIndex++;
        }
        
        // 非全局模式只匹配第一个
        if (!flags.includes('g')) {
          break;
        }
      }

      setMatchResults(results);

      // 生成高亮文本
      if (results.length > 0) {
        const parts: React.ReactNode[] = [];
        let lastIndex = 0;

        results.forEach((result, idx) => {
          // 添加匹配前的普通文本
          if (result.index > lastIndex) {
            parts.push(text.slice(lastIndex, result.index));
          }
          
          // 添加高亮的匹配文本
          parts.push(
            <mark key={idx} className="regex-highlight">
              {result.text}
            </mark>
          );
          
          lastIndex = result.index + result.text.length;
        });

        // 添加最后剩余的文本
        if (lastIndex < text.length) {
          parts.push(text.slice(lastIndex));
        }

        setHighlightedText(parts);
      } else {
        setHighlightedText(text);
      }
    } catch (e) {
      setError('正则表达式错误：' + (e as Error).message);
      setMatchResults([]);
      setHighlightedText(text);
    }
  }, [pattern, text, flags]);

  // 切换修饰符
  const toggleFlag = (flag: string) => {
    if (flags.includes(flag)) {
      setFlags(flags.replace(flag, ''));
    } else {
      setFlags(flags + flag);
    }
  };

  // 加载常用模板
  const loadPattern = (p: string) => {
    setPattern(p);
  };

  // 清空
  const handleClear = () => {
    setPattern('');
    setText('');
    setFlags('g');
    setMatchResults([]);
    setError('');
  };

  // 复制匹配结果
  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    alert('已复制到剪贴板');
  };

  // 修饰符说明
  const flagDescriptions = {
    g: '全局搜索（找出所有匹配而不是找到第一个就停止）',
    i: '不区分大小写',
    m: '多行搜索（^ 和 $ 匹配每行的开头/结尾）',
    s: '允许 . 匹配换行符',
    u: 'Unicode 模式',
    y: '粘性搜索（从 lastIndex 开始匹配）',
  };

  return (
    <main className="content">
      <h1>正则表达式测试</h1>
      <hr />

      {/* 常用模板 */}
      <div className="regex-templates">
        <span className="regex-templates-label">常用模板：</span>
        {commonPatterns.map((item, idx) => (
          <button
            key={idx}
            onClick={() => loadPattern(item.pattern)}
            className="btn-sm"
            title={item.pattern}
          >
            {item.name}
          </button>
        ))}
      </div>

      {/* 正则输入区 */}
      <div className="regex-input-section">
        <div className="regex-input-group">
          <label>正则表达式：</label>
          <div className="regex-input-wrapper">
            <span className="regex-slash">/</span>
            <input
              type="text"
              className="regex-input"
              placeholder="输入正则表达式..."
              value={pattern}
              onChange={(e) => setPattern(e.target.value)}
              spellCheck={false}
            />
            <span className="regex-slash">/</span>
            <input
              type="text"
              className="regex-flags"
              placeholder="修饰符"
              value={flags}
              onChange={(e) => setFlags(e.target.value)}
              spellCheck={false}
            />
          </div>
        </div>

        {/* 修饰符选择 */}
        <div className="regex-flags-section">
          <label>修饰符：</label>
          {Object.keys(flagDescriptions).map((flag) => (
            <label key={flag} className="regex-flag-item" title={flagDescriptions[flag as keyof typeof flagDescriptions]}>
              <input
                type="checkbox"
                checked={flags.includes(flag)}
                onChange={() => toggleFlag(flag)}
              />
              <span>{flag}</span>
            </label>
          ))}
        </div>
      </div>

      {/* 错误提示 */}
      {error && (
        <div className="json-error">
          <strong>错误：</strong>{error}
        </div>
      )}

      {/* 测试文本输入 */}
      <div className="regex-text-section">
        <div className="json-panel-header">
          <span>测试文本</span>
          <button onClick={handleClear} className="btn-sm btn-danger">清空</button>
        </div>
        <textarea
          className="json-textarea"
          placeholder="输入要测试的文本..."
          value={text}
          onChange={(e) => setText(e.target.value)}
          spellCheck={false}
        />
      </div>

      {/* 匹配结果高亮预览 */}
      {text && !error && (
        <div className="regex-preview-section">
          <div className="json-panel-header">
            <span>匹配结果预览（高亮显示）</span>
            <span className="regex-match-count">
              共匹配 {matchResults.length} 处
            </span>
          </div>
          <div className="regex-preview">
            {highlightedText}
          </div>
        </div>
      )}

      {/* 匹配结果详情 */}
      {matchResults.length > 0 && (
        <div className="regex-results-section">
          <div className="json-panel-header">
            <span>匹配详情</span>
          </div>
          <div className="regex-results">
            {matchResults.map((result, idx) => (
              <div key={idx} className="regex-result-item">
                <div className="regex-result-header">
                  <span className="regex-result-index">匹配 #{idx + 1}</span>
                  <span className="regex-result-position">位置：{result.index}</span>
                  <button onClick={() => handleCopy(result.text)} className="btn-sm">复制</button>
                </div>
                <div className="regex-result-content">
                  <div className="regex-result-row">
                    <span className="regex-result-label">完整匹配：</span>
                    <code className="regex-result-value">{result.text}</code>
                  </div>
                  {result.groups.length > 0 && (
                    <div className="regex-result-row">
                      <span className="regex-result-label">捕获分组：</span>
                      <div className="regex-result-groups">
                        {result.groups.map((group, gIdx) => (
                          <span key={gIdx} className="regex-result-group">
                            <span className="regex-group-index">${gIdx + 1}</span>
                            <code>{group || '(空)'}</code>
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 说明 */}
      <div className="base64-tips">
        <h3>说明</h3>
        <ul>
          <li><strong>实时匹配</strong>：输入正则表达式或测试文本后，自动实时匹配并高亮显示结果</li>
          <li><strong>修饰符</strong>：g（全局）、i（不区分大小写）、m（多行）、s（点号匹配换行）、u（Unicode）、y（粘性）</li>
          <li><strong>捕获分组</strong>：使用括号 () 创建分组，匹配结果中会显示每个分组的捕获内容</li>
          <li><strong>常用模板</strong>：点击顶部按钮可快速加载常用的正则表达式模板</li>
          <li>注意：正则表达式语法请参考 JavaScript RegExp 文档</li>
        </ul>
      </div>
    </main>
  );
}

export default RegexTool;