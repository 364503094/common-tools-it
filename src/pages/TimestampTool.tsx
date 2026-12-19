import { useState, useEffect } from 'react';

function TimestampTool() {
  // 当前时间戳（秒）
  const [currentTimestamp, setCurrentTimestamp] = useState(Math.floor(Date.now() / 1000));
  // 输入的时间戳
  const [inputTimestamp, setInputTimestamp] = useState('');
  // 输入的日期字符串
  const [inputDate, setInputDate] = useState('');
  // 转换结果
  const [convertedDate, setConvertedDate] = useState('');
  const [convertedTimestamp, setConvertedTimestamp] = useState('');
  // 错误信息
  const [error, setError] = useState('');
  // 时区偏移（分钟），默认为本地时区
  const [timezoneOffset, setTimezoneOffset] = useState(new Date().getTimezoneOffset());
  // 时间戳单位（秒/毫秒）
  const [unit, setUnit] = useState<'s' | 'ms'>('s');

  // 实时更新当前时间戳
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTimestamp(Math.floor(Date.now() / 1000));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // 格式化日期（带时区偏移）
  const formatDate = (date: Date, offset: number) => {
    // 调整时区
    const adjustedDate = new Date(date.getTime() - offset * 60 * 1000);
    
    const year = adjustedDate.getFullYear();
    const month = String(adjustedDate.getMonth() + 1).padStart(2, '0');
    const day = String(adjustedDate.getDate()).padStart(2, '0');
    const hours = String(adjustedDate.getHours()).padStart(2, '0');
    const minutes = String(adjustedDate.getMinutes()).padStart(2, '0');
    const seconds = String(adjustedDate.getSeconds()).padStart(2, '0');
    
    return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
  };

  // 时间戳转日期
  const handleTimestampToDate = () => {
    try {
      setError('');
      if (!inputTimestamp) {
        setError('请输入时间戳');
        return;
      }

      const ts = parseInt(inputTimestamp, 10);
      if (isNaN(ts)) {
        setError('时间戳必须是数字');
        return;
      }

      // 根据单位转换为毫秒
      const ms = unit === 's' ? ts * 1000 : ts;
      const date = new Date(ms);
      
      // 检查日期是否有效
      if (date.toString() === 'Invalid Date') {
        setError('无效的时间戳');
        return;
      }

      const formatted = formatDate(date, timezoneOffset);
      setConvertedDate(formatted);
      setConvertedTimestamp(inputTimestamp);
    } catch (e) {
      setError('转换失败：' + (e as Error).message);
    }
  };

  // 日期转时间戳
  const handleDateToTimestamp = () => {
    try {
      setError('');
      if (!inputDate) {
        setError('请输入日期');
        return;
      }

      const date = new Date(inputDate);
      
      if (date.toString() === 'Invalid Date') {
        setError('无效的日期格式');
        return;
      }

      const ms = date.getTime();
      const ts = unit === 's' ? Math.floor(ms / 1000) : ms;
      
      setConvertedTimestamp(ts.toString());
      setConvertedDate(formatDate(date, timezoneOffset));
    } catch (e) {
      setError('转换失败：' + (e as Error).message);
    }
  };

  // 使用当前时间戳
  const useCurrentTimestamp = () => {
    setInputTimestamp(currentTimestamp.toString());
    setError('');
  };

  // 使用当前日期
  const useCurrentDate = () => {
    const now = new Date();
    const formatted = formatDate(now, 0); // 使用本地时间
    setInputDate(formatted);
    setError('');
  };

  // 清空
  const handleClear = () => {
    setInputTimestamp('');
    setInputDate('');
    setConvertedDate('');
    setConvertedTimestamp('');
    setError('');
  };

  // 复制结果
  const handleCopy = (text: string) => {
    if (text) {
      navigator.clipboard.writeText(text);
      alert('已复制到剪贴板');
    }
  };

  // 时区选项
  const timezoneOptions = [
    { label: 'UTC (0时区)', value: 0 },
    { label: '北京时间 (UTC+8)', value: -480 },
    { label: '东京 (UTC+9)', value: -540 },
    { label: '伦敦 (UTC+0)', value: 0 },
    { label: '纽约 (UTC-5)', value: 300 },
    { label: '洛杉矶 (UTC-8)', value: 480 },
    { label: '本地时区', value: new Date().getTimezoneOffset() },
  ];

  return (
    <main className="content">
      <h1>时间戳转换</h1>
      <hr />

      {/* 当前时间显示 */}
      <div className="timestamp-current">
        <div className="timestamp-current-item">
          <span className="timestamp-label">当前时间戳（秒）：</span>
          <span className="timestamp-value">{currentTimestamp}</span>
          <button onClick={useCurrentTimestamp} className="btn-sm">使用</button>
        </div>
        <div className="timestamp-current-item">
          <span className="timestamp-label">当前时间戳（毫秒）：</span>
          <span className="timestamp-value">{currentTimestamp * 1000}</span>
        </div>
        <div className="timestamp-current-item">
          <span className="timestamp-label">当前日期：</span>
          <span className="timestamp-value">{formatDate(new Date(), 0)}</span>
          <button onClick={useCurrentDate} className="btn-sm">使用</button>
        </div>
      </div>

      {/* 配置区 */}
      <div className="json-toolbar">
        <div className="indent-select">
          <label>时间单位：</label>
          <select value={unit} onChange={(e) => setUnit(e.target.value as 's' | 'ms')}>
            <option value="s">秒 (s)</option>
            <option value="ms">毫秒 (ms)</option>
          </select>
        </div>

        <div className="indent-select">
          <label>时区：</label>
          <select 
            value={timezoneOffset} 
            onChange={(e) => setTimezoneOffset(parseInt(e.target.value, 10))}
          >
            {timezoneOptions.map((opt, idx) => (
              <option key={idx} value={opt.value}>{opt.label}</option>
            ))}
          </select>
        </div>

        <button onClick={handleClear} className="btn btn-danger">清空</button>
      </div>

      {/* 错误提示 */}
      {error && (
        <div className="json-error">
          <strong>错误：</strong>{error}
        </div>
      )}

      {/* 时间戳转日期 */}
      <div className="timestamp-section">
        <h3>时间戳 → 日期</h3>
        <div className="timestamp-input-group">
          <input
            type="text"
            className="timestamp-input"
            placeholder={`请输入${unit === 's' ? '10位' : '13位'}时间戳...`}
            value={inputTimestamp}
            onChange={(e) => setInputTimestamp(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleTimestampToDate()}
          />
          <button onClick={handleTimestampToDate} className="btn btn-primary">转换</button>
        </div>
        {convertedDate && (
          <div className="timestamp-result">
            <span className="timestamp-result-label">转换结果：</span>
            <span className="timestamp-result-value">{convertedDate}</span>
            <button onClick={() => handleCopy(convertedDate)} className="btn-sm">复制</button>
          </div>
        )}
      </div>

      {/* 日期转时间戳 */}
      <div className="timestamp-section">
        <h3>日期 → 时间戳</h3>
        <div className="timestamp-input-group">
          <input
            type="text"
            className="timestamp-input"
            placeholder="请输入日期（如：2024-01-01 00:00:00）..."
            value={inputDate}
            onChange={(e) => setInputDate(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleDateToTimestamp()}
          />
          <button onClick={handleDateToTimestamp} className="btn btn-primary">转换</button>
        </div>
        {convertedTimestamp && (
          <div className="timestamp-result">
            <span className="timestamp-result-label">转换结果：</span>
            <span className="timestamp-result-value">{convertedTimestamp}</span>
            <button onClick={() => handleCopy(convertedTimestamp)} className="btn-sm">复制</button>
          </div>
        )}
      </div>

      {/* 说明 */}
      <div className="base64-tips">
        <h3>说明</h3>
        <ul>
          <li><strong>Unix 时间戳</strong>：是从 1970年1月1日（UTC/GMT的午夜）开始所经过的秒数（或毫秒数）</li>
          <li><strong>秒级时间戳</strong>：通常为 10 位数字（如：1704067200）</li>
          <li><strong>毫秒级时间戳</strong>：通常为 13 位数字（如：1704067200000）</li>
          <li>不同编程语言获取时间戳的单位可能不同，JavaScript 的 <code>Date.now()</code> 返回毫秒，PHP 的 <code>time()</code> 返回秒</li>
          <li>时区会影响日期的显示，但不影响时间戳的值（时间戳是全球统一的）</li>
        </ul>
      </div>
    </main>
  );
}

export default TimestampTool;