import { useState, useEffect, useCallback } from 'react';

type ColorFormat = 'hex' | 'rgb' | 'hsl';

interface ColorValue {
  hex: string;
  rgb: { r: number; g: number; b: number };
  hsl: { h: number; s: number; l: number };
}

function ColorTool() {
  const [color, setColor] = useState<ColorValue>({
    hex: '#3b82f6',
    rgb: { r: 59, g: 130, b: 246 },
    hsl: { h: 217, s: 91, l: 60 },
  });
  
  const [inputFormat, setInputFormat] = useState<ColorFormat>('hex');
  const [inputValue, setInputValue] = useState('#3b82f6');
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  // HEX 转 RGB
  const hexToRgb = (hex: string) => {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result
      ? {
          r: parseInt(result[1], 16),
          g: parseInt(result[2], 16),
          b: parseInt(result[3], 16),
        }
      : null;
  };

  // RGB 转 HEX
  const rgbToHex = (r: number, g: number, b: number) => {
    return (
      '#' +
      [r, g, b]
        .map((x) => {
          const hex = Math.max(0, Math.min(255, x)).toString(16);
          return hex.length === 1 ? '0' + hex : hex;
        })
        .join('')
    );
  };

  // RGB 转 HSL
  const rgbToHsl = (r: number, g: number, b: number) => {
    r /= 255;
    g /= 255;
    b /= 255;
    
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    let h = 0, s = 0;
    const l = (max + min) / 2;

    if (max !== min) {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      
      switch (max) {
        case r:
          h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
          break;
        case g:
          h = ((b - r) / d + 2) / 6;
          break;
        case b:
          h = ((r - g) / d + 4) / 6;
          break;
      }
    }

    return {
      h: Math.round(h * 360),
      s: Math.round(s * 100),
      l: Math.round(l * 100),
    };
  };

  // HSL 转 RGB
  const hslToRgb = (h: number, s: number, l: number) => {
    h /= 360;
    s /= 100;
    l /= 100;

    let r, g, b;

    if (s === 0) {
      r = g = b = l;
    } else {
      const hue2rgb = (p: number, q: number, t: number) => {
        if (t < 0) t += 1;
        if (t > 1) t -= 1;
        if (t < 1 / 6) return p + (q - p) * 6 * t;
        if (t < 1 / 2) return q;
        if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
        return p;
      };

      const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
      const p = 2 * l - q;
      r = hue2rgb(p, q, h + 1 / 3);
      g = hue2rgb(p, q, h);
      b = hue2rgb(p, q, h - 1 / 3);
    }

    return {
      r: Math.round(r * 255),
      g: Math.round(g * 255),
      b: Math.round(b * 255),
    };
  };

  // 更新颜色
  const updateColor = useCallback((newColor: Partial<ColorValue>, format: ColorFormat) => {
    setError('');
    
    let updatedColor: ColorValue;
    
    if (format === 'hex' && newColor.hex) {
      const rgb = hexToRgb(newColor.hex);
      if (!rgb) {
        setError('无效的 HEX 颜色格式');
        return;
      }
      const hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);
      updatedColor = { hex: newColor.hex.toLowerCase(), rgb, hsl };
    } else if (format === 'rgb' && newColor.rgb) {
      const hex = rgbToHex(newColor.rgb.r, newColor.rgb.g, newColor.rgb.b);
      const hsl = rgbToHsl(newColor.rgb.r, newColor.rgb.g, newColor.rgb.b);
      updatedColor = { hex, rgb: newColor.rgb, hsl };
    } else if (format === 'hsl' && newColor.hsl) {
      const rgb = hslToRgb(newColor.hsl.h, newColor.hsl.s, newColor.hsl.l);
      const hex = rgbToHex(rgb.r, rgb.g, rgb.b);
      updatedColor = { hex, rgb, hsl: newColor.hsl };
    } else {
      return;
    }
    
    setColor(updatedColor);
    setInputValue(updatedColor[format] as string);
  }, []);

  // 处理输入变化
  const handleInputChange = (value: string) => {
    setInputValue(value);
    
    if (inputFormat === 'hex') {
      if (/^#?([a-f\d]{3}|[a-f\d]{6})$/i.test(value)) {
        const hex = value.startsWith('#') ? value : '#' + value;
        updateColor({ hex }, 'hex');
      }
    } else if (inputFormat === 'rgb') {
      const match = value.match(/(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/);
      if (match) {
        const r = parseInt(match[1]);
        const g = parseInt(match[2]);
        const b = parseInt(match[3]);
        if (r >= 0 && r <= 255 && g >= 0 && g <= 255 && b >= 0 && b <= 255) {
          updateColor({ rgb: { r, g, b } }, 'rgb');
        }
      }
    } else if (inputFormat === 'hsl') {
      const match = value.match(/(\d+)\s*,\s*(\d+)%\s*,\s*(\d+)%/);
      if (match) {
        const h = parseInt(match[1]);
        const s = parseInt(match[2]);
        const l = parseInt(match[3]);
        if (h >= 0 && h <= 360 && s >= 0 && s <= 100 && l >= 0 && l <= 100) {
          updateColor({ hsl: { h, s, l } }, 'hsl');
        }
      }
    }
  };

  // 复制颜色值
  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('复制失败:', err);
    }
  };

  // 获取当前格式的颜色字符串
  const getColorString = (format: ColorFormat) => {
    switch (format) {
      case 'hex':
        return color.hex;
      case 'rgb':
        return `rgb(${color.rgb.r}, ${color.rgb.g}, ${color.rgb.b})`;
      case 'hsl':
        return `hsl(${color.hsl.h}, ${color.hsl.s}%, ${color.hsl.l}%)`;
    }
  };

  // 生成调色板
  const generatePalette = () => {
    const palette = [];
    for (let i = 0; i < 5; i++) {
      const lightness = Math.max(0, Math.min(100, color.hsl.l + (i - 2) * 15));
      const rgb = hslToRgb(color.hsl.h, color.hsl.s, lightness);
      const hex = rgbToHex(rgb.r, rgb.g, rgb.b);
      palette.push({ hex, lightness });
    }
    return palette;
  };

  const palette = generatePalette();

  return (
    <main className="content">
      <h1>颜色转换工具</h1>
      <hr />

      <div className="color-container">
        {/* 左侧：颜色选择器 */}
        <div className="color-picker-panel">
          <div className="color-preview" style={{ backgroundColor: color.hex }}>
            <span className="color-hex">{color.hex}</span>
          </div>
          
          <div className="color-inputs">
            <div className="color-input-group">
              <label>HEX</label>
              <div className="color-input-wrapper">
                <input
                  type="color"
                  value={color.hex}
                  onChange={(e) => updateColor({ hex: e.target.value }, 'hex')}
                  className="color-picker"
                />
                <input
                  type="text"
                  value={color.hex}
                  onChange={(e) => {
                    setInputValue(e.target.value);
                    handleInputChange(e.target.value);
                  }}
                  className="color-text-input"
                  placeholder="#3b82f6"
                />
              </div>
            </div>

            <div className="color-input-group">
              <label>RGB</label>
              <div className="color-input-wrapper">
                <input
                  type="text"
                  value={`${color.rgb.r}, ${color.rgb.g}, ${color.rgb.b}`}
                  onChange={(e) => {
                    setInputValue(e.target.value);
                    handleInputChange(e.target.value);
                  }}
                  className="color-text-input"
                  placeholder="59, 130, 246"
                />
              </div>
            </div>

            <div className="color-input-group">
              <label>HSL</label>
              <div className="color-input-wrapper">
                <input
                  type="text"
                  value={`${color.hsl.h}, ${color.hsl.s}%, ${color.hsl.l}%`}
                  onChange={(e) => {
                    setInputValue(e.target.value);
                    handleInputChange(e.target.value);
                  }}
                  className="color-text-input"
                  placeholder="217, 91%, 60%"
                />
              </div>
            </div>
          </div>

          {error && <div className="color-error">{error}</div>}

          {/* 快捷操作 */}
          <div className="color-actions">
            <button
              className="btn-primary"
              onClick={() => copyToClipboard(getColorString(inputFormat))}
            >
              {copied ? '已复制!' : '复制当前格式'}
            </button>
            <button
              className="btn-secondary"
              onClick={() => {
                const randomHex = '#' + Math.floor(Math.random()*16777215).toString(16).padStart(6, '0');
                updateColor({ hex: randomHex }, 'hex');
              }}
            >
              随机颜色
            </button>
          </div>
        </div>

        {/* 右侧：详细信息 */}
        <div className="color-detail-panel">
          <h3>颜色信息</h3>
          
          <div className="color-info-grid">
            <div className="color-info-item">
              <span className="color-info-label">HEX</span>
              <span className="color-info-value">{color.hex}</span>
              <button className="copy-btn" onClick={() => copyToClipboard(color.hex)}>复制</button>
            </div>
            
            <div className="color-info-item">
              <span className="color-info-label">RGB</span>
              <span className="color-info-value">
                rgb({color.rgb.r}, {color.rgb.g}, {color.rgb.b})
              </span>
              <button className="copy-btn" onClick={() => copyToClipboard(`rgb(${color.rgb.r}, ${color.rgb.g}, ${color.rgb.b})`)}>复制</button>
            </div>
            
            <div className="color-info-item">
              <span className="color-info-label">HSL</span>
              <span className="color-info-value">
                hsl({color.hsl.h}, {color.hsl.s}%, {color.hsl.l}%)
              </span>
              <button className="copy-btn" onClick={() => copyToClipboard(`hsl(${color.hsl.h}, ${color.hsl.s}%, ${color.hsl.l}%)`)}>复制</button>
            </div>

            <div className="color-info-item">
              <span className="color-info-label">RGBA</span>
              <span className="color-info-value">
                rgba({color.rgb.r}, {color.rgb.g}, {color.rgb.b}, 1)
              </span>
              <button className="copy-btn" onClick={() => copyToClipboard(`rgba(${color.rgb.r}, ${color.rgb.g}, ${color.rgb.b}, 1)`)}>复制</button>
            </div>
          </div>

          {/* 调色板 */}
          <div className="color-palette">
            <h4>同色系调色板</h4>
            <div className="palette-colors">
              {palette.map((item, index) => (
                <div
                  key={index}
                  className="palette-color"
                  style={{ backgroundColor: item.hex }}
                  onClick={() => updateColor({ hex: item.hex }, 'hex')}
                  title={`${item.hex} (亮度: ${item.lightness}%)`}
                >
                  <span>{item.hex}</span>
                </div>
              ))}
            </div>
          </div>

          {/* 常用颜色 */}
          <div className="color-presets">
            <h4>常用颜色</h4>
            <div className="preset-colors">
              {[
                '#ef4444', '#f97316', '#f59e0b', '#84cc16',
                '#22c55e', '#10b981', '#14b8a6', '#06b6d4',
                '#0ea5e9', '#3b82f6', '#6366f1', '#8b5cf6',
                '#a855f7', '#d946ef', '#ec4899', '#f43f5e',
              ].map((hex) => (
                <div
                  key={hex}
                  className="preset-color"
                  style={{ backgroundColor: hex }}
                  onClick={() => updateColor({ hex }, 'hex')}
                  title={hex}
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* 说明 */}
      <div className="base64-tips">
        <h3>说明</h3>
        <ul>
          <li><strong>HEX</strong>：十六进制颜色表示法，格式为 #RRGGBB，如 #3b82f6</li>
          <li><strong>RGB</strong>：红绿蓝颜色表示法，每个通道值范围 0-255，如 rgb(59, 130, 246)</li>
          <li><strong>HSL</strong>：色相饱和度亮度表示法，H: 0-360°, S: 0-100%, L: 0-100%</li>
          <li><strong>取色器</strong>：点击颜色块可以打开系统取色器选择颜色</li>
          <li><strong>调色板</strong>：自动生成当前颜色的同色系明暗变化</li>
        </ul>
      </div>
    </main>
  );
}

export default ColorTool;