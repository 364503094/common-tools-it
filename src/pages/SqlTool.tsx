import { useState, useMemo } from 'react';

// SQL 主要子句关键字（用于换行）
const CLAUSE_KEYWORDS = [
  'SELECT', 'FROM', 'WHERE', 'GROUP BY', 'ORDER BY', 'HAVING',
  'LIMIT', 'INSERT INTO', 'VALUES', 'UPDATE', 'SET', 'DELETE FROM',
  'JOIN', 'LEFT JOIN', 'RIGHT JOIN', 'INNER JOIN', 'OUTER JOIN',
  'FULL JOIN', 'CROSS JOIN', 'ON', 'UNION', 'UNION ALL',
];

// SQL 通用关键字（用于高亮与大小写）
const KEYWORDS = [
  'SELECT', 'FROM', 'WHERE', 'GROUP', 'BY', 'ORDER', 'HAVING',
  'LIMIT', 'OFFSET', 'INSERT', 'INTO', 'VALUES', 'UPDATE', 'SET',
  'DELETE', 'JOIN', 'LEFT', 'RIGHT', 'INNER', 'OUTER', 'FULL',
  'CROSS', 'ON', 'AS', 'AND', 'OR', 'NOT', 'NULL', 'IS', 'IN',
  'LIKE', 'BETWEEN', 'EXISTS', 'CASE', 'WHEN', 'THEN', 'ELSE',
  'END', 'DISTINCT', 'COUNT', 'SUM', 'AVG', 'MAX', 'MIN', 'ASC',
  'DESC', 'CREATE', 'TABLE', 'DROP', 'ALTER', 'ADD', 'PRIMARY',
  'KEY', 'FOREIGN', 'REFERENCES', 'DEFAULT', 'INDEX', 'VIEW',
  'UNION', 'ALL', 'WITH', 'DO', 'IF',
];

const KEYWORD_SET = new Set(KEYWORDS);

type TokenType = 'keyword' | 'string' | 'number' | 'comment' | 'operator' | 'plain';

interface Token {
  type: TokenType;
  value: string;
}

// SQL 分词器
function tokenize(sql: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;
  const len = sql.length;

  while (i < len) {
    const ch = sql[i];

    // 行注释 --
    if (ch === '-' && sql[i + 1] === '-') {
      let j = i + 2;
      while (j < len && sql[j] !== '\n') j++;
      tokens.push({ type: 'comment', value: sql.slice(i, j) });
      i = j;
      continue;
    }

    // 块注释 /* */
    if (ch === '/' && sql[i + 1] === '*') {
      let j = i + 2;
      while (j < len && !(sql[j] === '*' && sql[j + 1] === '/')) j++;
      j += 2;
      tokens.push({ type: 'comment', value: sql.slice(i, Math.min(j, len)) });
      i = j;
      continue;
    }

    // 字符串（单引号 / 双引号 / 反引号）
    if (ch === "'" || ch === '"' || ch === '`') {
      let j = i + 1;
      while (j < len && sql[j] !== ch) {
        if (sql[j] === '\\') j++;
        j++;
      }
      j++;
      tokens.push({ type: 'string', value: sql.slice(i, Math.min(j, len)) });
      i = j;
      continue;
    }

    // 数字
    if (/[0-9]/.test(ch)) {
      let j = i + 1;
      while (j < len && /[0-9.]/.test(sql[j])) j++;
      tokens.push({ type: 'number', value: sql.slice(i, j) });
      i = j;
      continue;
    }

    // 标识符 / 关键字
    if (/[a-zA-Z_]/.test(ch)) {
      let j = i + 1;
      while (j < len && /[a-zA-Z0-9_]/.test(sql[j])) j++;
      const word = sql.slice(i, j);
      const isKw = KEYWORD_SET.has(word.toUpperCase());
      tokens.push({ type: isKw ? 'keyword' : 'plain', value: word });
      i = j;
      continue;
    }

    // 空白
    if (/\s/.test(ch)) {
      let j = i + 1;
      while (j < len && /\s/.test(sql[j])) j++;
      tokens.push({ type: 'plain', value: sql.slice(i, j) });
      i = j;
      continue;
    }

    // 其它（运算符、标点）
    tokens.push({ type: 'operator', value: ch });
    i++;
  }

  return tokens;
}

// 关键字转大写/小写
function transformCase(sql: string, toUpper: boolean): string {
  const tokens = tokenize(sql);
  return tokens
    .map((t) => (t.type === 'keyword' ? (toUpper ? t.value.toUpperCase() : t.value.toLowerCase()) : t.value))
    .join('');
}

// 压缩 SQL
function compressSql(sql: string): string {
  const tokens = tokenize(sql);
  const out = tokens
    .filter((t) => t.type !== 'comment')
    .map((t) => (t.type === 'plain' && /^\s+$/.test(t.value) ? ' ' : t.value))
    .join('');
  // 归并多余空格
  return out.replace(/\s+/g, ' ').replace(/\s*([,()])\s*/g, '$1').trim();
}

// 格式化 SQL（关键字大写 + 子句换行 + 缩进）
function formatSql(sql: string, indentSize: number, useTab: boolean): string {
  const upper = transformCase(sql, true);
  const indentStr = useTab ? '\t' : ' '.repeat(indentSize);

  // 按子句关键字前插入换行
  let result = upper;
  // 先处理多词子句
  CLAUSE_KEYWORDS.sort((a, b) => b.length - a.length).forEach((kw) => {
    const pattern = new RegExp('\\b' + kw.replace(/\s+/g, '\\s+') + '\\b', 'g');
    result = result.replace(pattern, '\n' + kw.replace(/\s+/g, ' '));
  });

  // 逗号后换行 + 缩进（仅 SELECT 列表场景，简化处理）
  result = result.replace(/,\s*/g, ',\n' + indentStr);

  // 整理每行：去掉行首多余空格，统一缩进
  const lines = result
    .split('\n')
    .map((line) => line.replace(/\s+/g, ' ').trim())
    .filter((line) => line.length > 0);

  // 第一行不缩进，子句关键字行不缩进，其余跟随缩进
  const formattedLines = lines.map((line) => {
    const isClause = CLAUSE_KEYWORDS.some((kw) => line.startsWith(kw.replace(/\s+/g, ' ')));
    if (isClause || line === lines[0]) {
      return line.startsWith(',') ? line : line;
    }
    return line;
  });

  return formattedLines.join('\n').trim();
}

function SqlTool() {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');
  const [indent, setIndent] = useState(2);
  const [showHighlight, setShowHighlight] = useState(false);

  // 格式化
  const handleFormat = () => {
    try {
      setError('');
      if (!input.trim()) {
        setError('请输入 SQL 语句');
        setOutput('');
        return;
      }
      const useTab = indent === 0;
      const formatted = formatSql(input, indent, useTab);
      setOutput(formatted);
      setShowHighlight(true);
    } catch (e) {
      setError('SQL 处理错误：' + (e as Error).message);
      setOutput('');
    }
  };

  // 压缩
  const handleCompress = () => {
    try {
      setError('');
      if (!input.trim()) {
        setError('请输入 SQL 语句');
        setOutput('');
        return;
      }
      setOutput(compressSql(input));
      setShowHighlight(false);
    } catch (e) {
      setError('SQL 处理错误：' + (e as Error).message);
      setOutput('');
    }
  };

  // 关键字转大写
  const handleUpper = () => {
    setError('');
    if (!input.trim()) {
      setError('请输入 SQL 语句');
      return;
    }
    setOutput(transformCase(input, true));
    setShowHighlight(false);
  };

  // 关键字转小写
  const handleLower = () => {
    setError('');
    if (!input.trim()) {
      setError('请输入 SQL 语句');
      return;
    }
    setOutput(transformCase(input, false));
    setShowHighlight(false);
  };

  // 清空
  const handleClear = () => {
    setInput('');
    setOutput('');
    setError('');
    setShowHighlight(false);
  };

  // 复制
  const handleCopy = (text: string) => {
    if (text) {
      navigator.clipboard.writeText(text);
      alert('已复制到剪贴板');
    }
  };

  // 加载示例
  const loadExample = () => {
    const example =
      "select u.name, u.age, count(o.id) as order_count from users u left join orders o on u.id = o.user_id where u.age > 18 and u.status = 'active' group by u.name, u.age having count(o.id) > 5 order by order_count desc limit 10;";
    setInput(example);
    setError('');
    setShowHighlight(false);
  };

  // 语法高亮渲染
  const highlightedOutput = useMemo(() => {
    if (!showHighlight || !output) return null;
    const tokens = tokenize(output);
    return tokens.map((t, idx) => (
      <span key={idx} className={'sql-token-' + t.type}>
        {t.value}
      </span>
    ));
  }, [output, showHighlight]);

  return (
    <main className="content">
      <h1>SQL 在线编辑</h1>
      <hr />

      {/* 操作按钮区 */}
      <div className="json-toolbar">
        <button onClick={handleFormat} className="btn btn-primary">格式化</button>
        <button onClick={handleCompress} className="btn">压缩</button>
        <button onClick={handleUpper} className="btn">关键字大写</button>
        <button onClick={handleLower} className="btn">关键字小写</button>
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
            <span>输入 SQL</span>
            <span className="json-panel-actions">
              <button onClick={() => handleCopy(input)} disabled={!input} className="btn-sm">复制</button>
            </span>
          </div>
          <textarea
            className="json-textarea"
            placeholder="请输入 SQL 语句..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            spellCheck={false}
          />
        </div>

        <div className="json-panel">
          <div className="json-panel-header">
            <span>输出结果</span>
            <span className="json-panel-actions">
              <button onClick={() => handleCopy(output)} disabled={!output} className="btn-sm">复制</button>
            </span>
          </div>
          {showHighlight ? (
            <pre className="json-textarea sql-highlight-view">{highlightedOutput}</pre>
          ) : (
            <textarea
              className="json-textarea"
              placeholder="格式化结果..."
              value={output}
              readOnly
              spellCheck={false}
            />
          )}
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
          <li><strong>格式化</strong>：自动将关键字转为大写，在主要子句（SELECT/FROM/WHERE/GROUP BY/ORDER BY 等）处换行缩进</li>
          <li><strong>压缩</strong>：去除多余空格和换行，将 SQL 压缩为单行</li>
          <li><strong>关键字大小写</strong>：仅转换 SQL 关键字，不影响字符串、标识符内容</li>
          <li><strong>语法高亮</strong>：格式化后自动高亮显示关键字、字符串、数字、注释</li>
          <li>支持标准 SQL 及 MySQL、PostgreSQL、SQLite 等主流方言的常见语法</li>
        </ul>
      </div>
    </main>
  );
}

export default SqlTool;