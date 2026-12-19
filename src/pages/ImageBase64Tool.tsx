import { useState, useRef, ChangeEvent, DragEvent } from 'react';

type ConvertMode = 'img2base64' | 'base642img';

function ImageBase64Tool() {
  const [mode, setMode] = useState<ConvertMode>('img2base64');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>('');
  const [base64Output, setBase64Output] = useState<string>('');
  const [base64Input, setBase64Input] = useState<string>('');
  const [imageFromBase64, setImageFromBase64] = useState<string>('');
  const [includePrefix, setIncludePrefix] = useState<boolean>(true);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  // 处理文件选择
  const handleFileSelect = (file: File) => {
    setError('');
    
    // 验证文件类型
    if (!file.type.startsWith('image/')) {
      setError('请选择图片文件（JPG、PNG、GIF、WebP 等）');
      return;
    }
    
    // 验证文件大小（限制 10MB）
    if (file.size > 10 * 1024 * 1024) {
      setError('图片大小不能超过 10MB');
      return;
    }
    
    setImageFile(file);
    
    // 读取文件并转换为 Base64
    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result as string;
      setImagePreview(result);
      
      // 根据是否包含前缀来设置输出
      if (includePrefix) {
        setBase64Output(result);
      } else {
        // 移除 Data URI 前缀
        const base64Data = result.split(',')[1] || '';
        setBase64Output(base64Data);
      }
    };
    reader.onerror = () => {
      setError('文件读取失败，请重试');
    };
    reader.readAsDataURL(file);
  };

  // 处理文件输入变化
  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  // 拖拽处理
  const handleDragOver = (e: DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    const file = e.dataTransfer.files[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  // 切换前缀选项时更新输出
  const handlePrefixChange = (checked: boolean) => {
    setIncludePrefix(checked);
    if (imagePreview) {
      if (checked) {
        setBase64Output(imagePreview);
      } else {
        const base64Data = imagePreview.split(',')[1] || '';
        setBase64Output(base64Data);
      }
    }
  };

  // Base64 转图片
  const handleBase64ToImage = () => {
    setError('');
    
    if (!base64Input.trim()) {
      setError('请输入 Base64 字符串');
      return;
    }
    
    let base64Data = base64Input.trim();
    
    // 如果包含前缀，直接使用；否则添加默认前缀
    if (!base64Data.startsWith('data:image')) {
      // 尝试检测图片类型
      if (base64Data.startsWith('/9j/')) {
        base64Data = 'data:image/jpeg;base64,' + base64Data;
      } else if (base64Data.startsWith('iVBOR')) {
        base64Data = 'data:image/png;base64,' + base64Data;
      } else if (base64Data.startsWith('R0lGOD')) {
        base64Data = 'data:image/gif;base64,' + base64Data;
      } else if (base64Data.startsWith('UklGR')) {
        base64Data = 'data:image/webp;base64,' + base64Data;
      } else {
        base64Data = 'data:image/png;base64,' + base64Data;
      }
    }
    
    // 验证 Base64 格式
    try {
      const img = new Image();
      img.onload = () => {
        setImageFromBase64(base64Data);
      };
      img.onerror = () => {
        setError('Base64 字符串格式无效，无法解析为图片');
      };
      img.src = base64Data;
    } catch (e) {
      setError('Base64 字符串解析失败');
    }
  };

  // 复制 Base64
  const handleCopyBase64 = () => {
    if (!base64Output) return;
    navigator.clipboard.writeText(base64Output);
    alert('Base64 字符串已复制到剪贴板');
  };

  // 下载图片
  const handleDownloadImage = () => {
    if (!imageFromBase64 && !imagePreview) return;
    
    const dataUrl = imageFromBase64 || imagePreview;
    const link = document.createElement('a');
    link.href = dataUrl;
    
    // 从 Data URI 中提取文件扩展名
    const mimeMatch = dataUrl.match(/data:image\/([a-z]+);/);
    const ext = mimeMatch ? mimeMatch[1] : 'png';
    link.download = `image_${Date.now()}.${ext}`;
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // 清空所有
  const handleClear = () => {
    setImageFile(null);
    setImagePreview('');
    setBase64Output('');
    setBase64Input('');
    setImageFromBase64('');
    setError('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // 点击上传区域
  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <main className="content">
      <h1>图片 Base64 编解码</h1>
      <hr />

      {/* 模式切换 */}
      <div className="diff-toolbar">
        <div className="diff-mode-switch">
          <button
            className={mode === 'img2base64' ? 'active' : ''}
            onClick={() => setMode('img2base64')}
          >
            图片转 Base64
          </button>
          <button
            className={mode === 'base642img' ? 'active' : ''}
            onClick={() => setMode('base642img')}
          >
            Base64 转图片
          </button>
        </div>
        
        <div className="diff-actions">
          <button onClick={handleClear} className="btn-sm btn-danger">清空</button>
        </div>
      </div>

      {/* 错误提示 */}
      {error && (
        <div className="error-message" style={{ marginBottom: '16px' }}>
          {error}
        </div>
      )}

      {/* 图片转 Base64 */}
      {mode === 'img2base64' && (
        <>
          <div className="image-upload-container">
            <div
              className={`image-upload-area ${isDragging ? 'dragging' : ''}`}
              onClick={handleUploadClick}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                style={{ display: 'none' }}
              />
              {imagePreview ? (
                <div className="image-preview">
                  <img src={imagePreview} alt="预览" />
                  <div className="image-info">
                    <span>{imageFile?.name}</span>
                    <span>{(imageFile?.size || 0).toLocaleString()} 字节</span>
                  </div>
                </div>
              ) : (
                <div className="upload-placeholder">
                  <div className="upload-icon"></div>
                  <p>点击选择图片或拖拽图片到此处</p>
                  <p className="upload-hint">支持 JPG、PNG、GIF、WebP 等格式，最大 10MB</p>
                </div>
              )}
            </div>
          </div>

          {base64Output && (
            <div className="diff-result-container" style={{ marginTop: '16px' }}>
              <div className="json-panel-header">
                <span>Base64 输出</span>
                <div className="diff-actions">
                  <label className="checkbox-label">
                    <input
                      type="checkbox"
                      checked={includePrefix}
                      onChange={(e) => handlePrefixChange(e.target.checked)}
                    />
                    包含 Data URI 前缀
                  </label>
                  <button onClick={handleCopyBase64} className="btn-sm">复制</button>
                  <button onClick={handleDownloadImage} className="btn-sm">下载图片</button>
                </div>
              </div>
              <div className="diff-result-body">
                <textarea
                  className="base64-textarea"
                  value={base64Output}
                  readOnly
                  spellCheck={false}
                />
              </div>
            </div>
          )}
        </>
      )}

      {/* Base64 转图片 */}
      {mode === 'base642img' && (
        <>
          <div className="diff-input-container" style={{ flexDirection: 'column' }}>
            <div className="diff-input-panel">
              <div className="json-panel-header">
                <span>输入 Base64 字符串</span>
              </div>
              <textarea
                className="json-textarea base64-input"
                placeholder="请输入 Base64 字符串（可包含或不包含 data:image/xxx;base64, 前缀）..."
                value={base64Input}
                onChange={(e) => setBase64Input(e.target.value)}
                spellCheck={false}
              />
            </div>
            
            <div className="diff-actions" style={{ marginTop: '12px' }}>
              <button onClick={handleBase64ToImage} className="btn-sm btn-primary">
                转换为图片
              </button>
            </div>
          </div>

          {imageFromBase64 && (
            <div className="diff-result-container" style={{ marginTop: '16px' }}>
              <div className="json-panel-header">
                <span>图片预览</span>
                <div className="diff-actions">
                  <button onClick={handleDownloadImage} className="btn-sm">下载图片</button>
                </div>
              </div>
              <div className="image-result-container">
                <img src={imageFromBase64} alt="转换结果" className="result-image" />
              </div>
            </div>
          )}
        </>
      )}

      {/* 说明 */}
      <div className="base64-tips">
        <h3>说明</h3>
        <ul>
          <li><strong>图片转 Base64</strong>：支持点击上传或拖拽上传，自动转换为 Data URI 格式的 Base64 字符串</li>
          <li><strong>Base64 转图片</strong>：输入 Base64 字符串即可预览图片，支持带或不带前缀的格式</li>
          <li><strong>Data URI 前缀</strong>：格式为 <code>data:image/[type];base64,</code>，如 <code>data:image/png;base64,</code></li>
          <li><strong>应用场景</strong>：小图片内联减少 HTTP 请求、生成二维码、图片格式转换、数据持久化等</li>
          <li><strong>注意事项</strong>：Base64 编码后体积会增大约 33%，建议仅对小图片（&lt; 100KB）使用内联方式</li>
        </ul>
      </div>
    </main>
  );
}

export default ImageBase64Tool;