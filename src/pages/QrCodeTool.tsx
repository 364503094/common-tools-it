import { useState, useEffect, useRef } from 'react';
import QRCode from 'qrcode';

type ContentType = 'text' | 'url' | 'email' | 'phone' | 'wifi';

interface WifiConfig {
  ssid: string;
  password: string;
  encryption: 'WPA' | 'WEP' | 'nopass';
}

function QrCodeTool() {
  const [contentType, setContentType] = useState<ContentType>('text');
  const [content, setContent] = useState('');
  const [wifiConfig, setWifiConfig] = useState<WifiConfig>({
    ssid: '',
    password: '',
    encryption: 'WPA',
  });
  
  // 二维码配置
  const [size, setSize] = useState(256);
  const [foregroundColor, setForegroundColor] = useState('#000000');
  const [backgroundColor, setBackgroundColor] = useState('#ffffff');
  const [errorCorrectionLevel, setErrorCorrectionLevel] = useState<'L' | 'M' | 'Q' | 'H'>('M');
  const [margin, setMargin] = useState(2);
  
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [error, setError] = useState('');
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // 生成 WiFi 内容字符串
  const getWifiContent = () => {
    const { ssid, password, encryption } = wifiConfig;
    if (!ssid) return '';
    return `WIFI:T:${encryption};S:${ssid};P:${password};;`;
  };

  // 获取最终要编码的内容
  const getFinalContent = () => {
    if (contentType === 'wifi') {
      return getWifiContent();
    }
    return content;
  };

  // 生成二维码
  useEffect(() => {
    const finalContent = getFinalContent();
    
    if (!finalContent) {
      setQrDataUrl('');
      setError('');
      return;
    }

    try {
      setError('');
      QRCode.toCanvas(canvasRef.current, finalContent, {
        width: size,
        margin: margin,
        color: {
          dark: foregroundColor,
          light: backgroundColor,
        },
        errorCorrectionLevel: errorCorrectionLevel,
      }, (err) => {
        if (err) {
          setError('生成二维码失败：' + err.message);
        } else {
          setQrDataUrl(canvasRef.current?.toDataURL('image/png') || '');
        }
      });
    } catch (e) {
      setError('生成二维码失败：' + (e as Error).message);
    }
  }, [contentType, content, wifiConfig, size, foregroundColor, backgroundColor, errorCorrectionLevel, margin]);

  // 下载二维码
  const handleDownload = () => {
    if (!qrDataUrl) return;
    const link = document.createElement('a');
    link.download = `qrcode_${Date.now()}.png`;
    link.href = qrDataUrl;
    link.click();
  };

  // 复制到剪贴板
  const handleCopy = async () => {
    if (!canvasRef.current) return;
    try {
      const blob = await new Promise<Blob>((resolve) => {
        canvasRef.current?.toBlob((b) => resolve(b!), 'image/png');
      });
      await navigator.clipboard.write([
        new ClipboardItem({ 'image/png': blob }),
      ]);
      alert('二维码已复制到剪贴板');
    } catch (e) {
      alert('复制失败，请手动下载');
    }
  };

  // 清空
  const handleClear = () => {
    setContent('');
    setWifiConfig({ ssid: '', password: '', encryption: 'WPA' });
    setQrDataUrl('');
  };

  // 内容类型选项
  const contentTypes: { value: ContentType; label: string }[] = [
    { value: 'text', label: '文本' },
    { value: 'url', label: '网址' },
    { value: 'email', label: '邮箱' },
    { value: 'phone', label: '电话' },
    { value: 'wifi', label: 'WiFi' },
  ];

  // 容错率选项
  const errorLevels: { value: 'L' | 'M' | 'Q' | 'H'; label: string; desc: string }[] = [
    { value: 'L', label: 'L (7%)', desc: '低容错' },
    { value: 'M', label: 'M (15%)', desc: '中容错' },
    { value: 'Q', label: 'Q (25%)', desc: '较高容错' },
    { value: 'H', label: 'H (30%)', desc: '高容错' },
  ];

  return (
    <main className="content">
      <h1>二维码生成器</h1>
      <hr />

      <div className="qr-container">
        {/* 左侧：配置区 */}
        <div className="qr-config-panel">
          {/* 内容类型选择 */}
          <div className="qr-form-group">
            <label>内容类型</label>
            <div className="qr-type-switch">
              {contentTypes.map((type) => (
                <button
                  key={type.value}
                  className={contentType === type.value ? 'active' : ''}
                  onClick={() => setContentType(type.value)}
                >
                  {type.label}
                </button>
              ))}
            </div>
          </div>

          {/* 内容输入 */}
          <div className="qr-form-group">
            <label>内容</label>
            {contentType === 'wifi' ? (
              <div className="qr-wifi-config">
                <div className="qr-wifi-row">
                  <label>SSID (网络名称)</label>
                  <input
                    type="text"
                    value={wifiConfig.ssid}
                    onChange={(e) => setWifiConfig({ ...wifiConfig, ssid: e.target.value })}
                    placeholder="输入 WiFi 名称"
                  />
                </div>
                <div className="qr-wifi-row">
                  <label>密码</label>
                  <input
                    type="text"
                    value={wifiConfig.password}
                    onChange={(e) => setWifiConfig({ ...wifiConfig, password: e.target.value })}
                    placeholder="输入 WiFi 密码"
                    disabled={wifiConfig.encryption === 'nopass'}
                  />
                </div>
                <div className="qr-wifi-row">
                  <label>加密方式</label>
                  <select
                    value={wifiConfig.encryption}
                    onChange={(e) => setWifiConfig({ ...wifiConfig, encryption: e.target.value as any })}
                  >
                    <option value="WPA">WPA/WPA2</option>
                    <option value="WEP">WEP</option>
                    <option value="nopass">无密码</option>
                  </select>
                </div>
              </div>
            ) : (
              <textarea
                className="qr-textarea"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder={
                  contentType === 'url' ? 'https://example.com' :
                  contentType === 'email' ? 'mailto:example@email.com' :
                  contentType === 'phone' ? 'tel:13800138000' :
                  '输入要编码的文本内容...'
                }
                rows={4}
              />
            )}
          </div>

          {/* 尺寸配置 */}
          <div className="qr-form-group">
            <label>尺寸：{size}px</label>
            <input
              type="range"
              min="128"
              max="512"
              step="32"
              value={size}
              onChange={(e) => setSize(Number(e.target.value))}
              className="qr-range"
            />
          </div>

          {/* 边距配置 */}
          <div className="qr-form-group">
            <label>边距：{margin}</label>
            <input
              type="range"
              min="0"
              max="10"
              value={margin}
              onChange={(e) => setMargin(Number(e.target.value))}
              className="qr-range"
            />
          </div>

          {/* 颜色配置 */}
          <div className="qr-form-group qr-color-group">
            <div className="qr-color-item">
              <label>前景色</label>
              <input
                type="color"
                value={foregroundColor}
                onChange={(e) => setForegroundColor(e.target.value)}
              />
            </div>
            <div className="qr-color-item">
              <label>背景色</label>
              <input
                type="color"
                value={backgroundColor}
                onChange={(e) => setBackgroundColor(e.target.value)}
              />
            </div>
          </div>

          {/* 容错率 */}
          <div className="qr-form-group">
            <label>容错率</label>
            <div className="qr-error-levels">
              {errorLevels.map((level) => (
                <label key={level.value} className="qr-error-level-item">
                  <input
                    type="radio"
                    name="errorLevel"
                    value={level.value}
                    checked={errorCorrectionLevel === level.value}
                    onChange={() => setErrorCorrectionLevel(level.value)}
                  />
                  <span title={level.desc}>{level.label}</span>
                </label>
              ))}
            </div>
          </div>

          {/* 操作按钮 */}
          <div className="qr-actions">
            <button onClick={handleCopy} className="btn-primary" disabled={!qrDataUrl}>
              复制图片
            </button>
            <button onClick={handleDownload} className="btn-primary" disabled={!qrDataUrl}>
              下载 PNG
            </button>
            <button onClick={handleClear} className="btn-danger">
              清空
            </button>
          </div>
        </div>

        {/* 右侧：预览区 */}
        <div className="qr-preview-panel">
          <div className="qr-preview-header">预览</div>
          <div className="qr-preview-content">
            {error ? (
              <div className="qr-error">{error}</div>
            ) : qrDataUrl ? (
              <div className="qr-image-wrapper">
                <canvas ref={canvasRef} style={{ display: 'none' }} />
                <img src={qrDataUrl} alt="二维码预览" className="qr-image" />
              </div>
            ) : (
              <div className="qr-placeholder">
                <p>输入内容后生成二维码</p>
              </div>
            )}
          </div>
          
          {/* 隐藏 canvas 用于生成 */}
          <canvas ref={canvasRef} style={{ display: 'none' }} />
        </div>
      </div>

      {/* 说明 */}
      <div className="base64-tips">
        <h3>说明</h3>
        <ul>
          <li><strong>内容类型</strong>：支持文本、网址、邮箱、电话、WiFi 等多种格式</li>
          <li><strong>WiFi 二维码</strong>：选择 WiFi 类型后，输入网络名称和密码，手机扫码即可自动连接</li>
          <li><strong>容错率</strong>：容错率越高，二维码被遮挡后仍可识别的概率越大，但数据容量会减小</li>
          <li><strong>颜色</strong>：建议保持前景色深、背景色浅，以确保扫码识别率</li>
          <li><strong>下载</strong>：点击“下载 PNG”保存二维码图片，或“复制图片”直接复制到剪贴板</li>
        </ul>
      </div>
    </main>
  );
}

export default QrCodeTool;