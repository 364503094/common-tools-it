import { useState, useMemo } from 'react';
import { diffLines, diffWords, diffChars, Diff } from 'diff';

type DiffMode = 'line' | 'word' | 'char';
type ViewMode = 'side' | 'inline';

interface Options {
  ignoreCase: boolean;
  ignoreWhitespace: boolean;
  ignoreBlankLines: boolean;
}

function DiffTool() {
  const [leftText, setLeftText] = useState('');
  const [rightText, setRightText] = useState('');
  const [mode, setMode] = useState<DiffMode>('line');
  const [view, setView] = useState<ViewMode>('side');
  const [options, setOptions] = useState<Options>({
    ignoreCase: false,
    ignoreWhitespace: false,
    ignoreBlankLines: false,
  });

  // 预处理文本（按选项归一化）
  const normalize = (text: string) => {
    let t = text;
    if (options.ignoreCase) t = t.toLowerCase();
    if (options.ignoreWhitespace) {
      t = t
        .split('\n')
        .map((l) => l.trim().replace(/\s+/g, ' '))
        .join('\n');
    }
    if (options.ignoreBlankLines) {
      t = t
        .split('\n')
        .filter((l) => l.trim() !== '')
        .join('\n');
    }
    return t;
  };

  // 计算差异
  const diffResult = useMemo(() => {
    const a = normalize(leftText);
    const b = normalize(rightText);

    let parts: Diff[];
    if (mode === 'line') parts = diffLines(a, b);
    else if (mode === 'word') parts = diffWords(a, b);
    else parts = diffChars(a, b);

    const added = parts.filter((p) => p.added).length;
    const removed = parts.filter((p) => p.removed).length;
    const same = parts.filter((p) => !p.added && !p.removed).length;

    return { parts, added, removed, same };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [leftText, rightText, mode, options]);

  // 复制结果
  const handleCopy = () => {
    if (!diffResult.parts.length) return;
    const text = diffResult.parts
      .map((p) => (p.added ? '+ ' : p.removed ? '- ' : '  ') + p.value)
      .join('');
    navigator.clipboard.writeText(text);
    alert('已复制对比结果');
  };

  // 加载示例
  const loadExample = () => {
    setLeftText(
      'function hello() {\n  console.log("Hello");\n  return true;\n}\n\nconst name = "Alice";'
    );
    setRightText(
      'function hello() {\n  console.log("Hello, World");\n  return false;\n}\n\nconst name = "Bob";\nconst age = 28;'
    );
  };

  // 清空
  const handleClear = () => {
    setLeftText('');
    setRightText('');
  };

  // 渲染单个差异块
  const renderPart = (part: Diff, idx: number) => {
    const cls = part.added ? 'diff-added' : part.removed ? 'diff-removed' : 'diff-same';
    return (
      <span key={idx} className={cls}>
        {part.value}
      </span>
    );
  };

  // 构建并排视图：把 removed/added 配对成两列
  const buildSideBySide = () => {
    const rows: { left: string; right: string; leftType: string; rightType: string }[] = [];
    let i = 0;
    const parts = diffResult.parts;
    while (i < parts.length) {
      const cur = parts[i];
      const next = parts[i + 1];
      // removed 紧跟 added -> 一行对照
      if (cur.removed && next && next.added) {
        rows.push({
          left: cur.value,
          right: next.value,
          leftType: 'diff-removed',
          rightType: 'diff-added',
        });
        i += 2;
      } else if (cur.removed) {
        rows.push({ left: cur.value, right: '', leftType: 'diff-removed', rightType: 'diff-empty' });
        i += 1;
      } else if (cur.added) {
        rows.push({ left: '', right: cur.value, leftType: 'diff-empty', rightType: 'diff-added' });
        i += 1;
      } else {
        rows.push({ left: cur.value, right: cur.value, leftType: 'diff-same', rightType: 'diff-same' });
        i += 1;
      }
    }
    return rows;
  };

  const sideRows = view === 'side' ? buildSideBySide() : [];
  const hasInput = leftText.length > 0 || rightText.length > 0;

  return (
    <main className="content">
      <h1>文本对比工具</h1>
      <hr />

      {/* 工具栏 */}
      <div className="diff-toolbar">
        <div className="diff-mode-switch">
          <span className="diff-toolbar-label">粒度：</span>
          <button className={mode === 'line' ? 'active' : ''} onClick={() => setMode('line')}>行</button>
          <button className={mode === 'word' ? 'active' : ''} onClick={() => setMode('word')}>词</button>
          <button className={mode === 'char' ? 'active' : ''} onClick={() => setMode('char')}>字符</button>
        </div>

        <div className="diff-mode-switch">
          <span className="diff-toolbar-label">视图：</span>
          <button className={view === 'side' ? 'active' : ''} onClick={() => setView('side')}>并排</button>
          <button className={view === 'inline' ? 'active' : ''} onClick={() => setView('inline')}>内联</button>
        </div>

        <div className="diff-options">
          <label>
            <input
              type="checkbox"
              checked={options.ignoreCase}
              onChange={(e) => setOptions({ ...options, ignoreCase: e.target.checked })}
            />
            忽略大小写
          </label>
          <label>
            <input
              type="checkbox"
              checked={options.ignoreWhitespace}
              onChange={(e) => setOptions({ ...options, ignoreWhitespace: e.target.checked })}
            />
            忽略空格
          </label>
          <label>
            <input
              type="checkbox"
              checked={options.ignoreBlankLines}
              onChange={(e) => setOptions({ ...options, ignoreBlankLines: e.target.checked })}
            />
            忽略空行
          </label>
        </div>

        <div className="diff-actions">
          <button onClick={loadExample} className="btn-sm">加载示例</button>
          <button onClick={handleCopy} disabled={!hasInput} className="btn-sm">复制结果</button>
          <button onClick={handleClear} className="btn-sm btn-danger">清空</button>
        </div>
      </div>

      {/* 输入区 */}
      <div className="diff-input-container">
        <div className="diff-input-panel">
          <div className="json-panel-header"><span>原始文本</span></div>
          <textarea
            className="json-textarea"
            placeholder="请输入原始文本..."
            value={leftText}
            onChange={(e) => setLeftText(e.target.value)}
            spellCheck={false}
          />
        </div>
        <div className="diff-input-panel">
          <div className="json-panel-header"><span>修改后文本</span></div>
          <textarea
            className="json-textarea"
            placeholder="请输入修改后文本..."
            value={rightText}
            onChange={(e) => setRightText(e.target.value)}
            spellCheck={false}
          />
        </div>
      </div>

      {/* 统计信息 */}
      {hasInput && (
        <div className="diff-stats">
          <span className="diff-stat-added">新增 {diffResult.added} 处</span>
          <span className="diff-stat-removed">删除 {diffResult.removed} 处</span>
          <span className="diff-stat-same">相同 {diffResult.same} 处</span>
        </div>
      )}

      {/* 对比结果区 */}
      {hasInput && (
        <div className="diff-result-container">
          <div className="json-panel-header"><span>对比结果</span></div>
          <div className="diff-result-body">
            {view === 'inline' ? (
              <pre className="diff-inline">{diffResult.parts.map((p, i) => renderPart(p, i))}</pre>
            ) : (
              <table className="diff-table">
                <tbody>
                  {sideRows.map((row, i) => (
                    <tr key={i}>
                      <td className={'diff-cell ' + row.leftType}>{row.left}</td>
                      <td className={'diff-cell ' + row.rightType}>{row.right}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {/* 说明 */}
      <div className="base64-tips">
        <h3>说明</h3>
        <ul>
          <li><strong>对比粒度</strong>：支持按行、按词、按字符三种粒度计算差异</li>
          <li><strong>视图模式</strong>：并排视图左右对照，内联视图单栏连续展示（增/删高亮）</li>
          <li><strong>选项</strong>：可忽略大小写、空格、空行的差异</li>
          <li><strong>颜色标识</strong>：绿色为新增内容，红色为删除内容，无色为相同内容</li>
          <li>适用于代码审查、文档校对、版本差异比对等场景</li>
        </ul>
      </div>
    </main>
  );
}

export default DiffTool;