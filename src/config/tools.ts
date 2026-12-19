export interface ToolItem {
  name: string;
  desc: string;
  url: string;
  tag?: string;
}

export const TOOL_LIST: ToolItem[] = [
  { name: 'JSON格式化', desc: 'JSON在线格式化、校验、压缩工具', url: '#/tool/json', tag: '热门' },
  { name: 'Base64编解码', desc: 'Base64编码与解码在线转换', url: '#/tool/base64' },
  { name: 'URL编解码', desc: 'URL参数编码与解码', url: '#/tool/url' },
  { name: '时间戳转换', desc: 'Unix时间戳与日期互转', url: '#/tool/timestamp' },
  { name: '正则表达式测试', desc: '在线正则表达式测试与匹配', url: '#/tool/regex', tag: '推荐' },
  { name: 'Markdown编辑器', desc: '在线Markdown编辑与预览', url: '#/tool/markdown' },
  { name: '二维码生成', desc: '文本/链接生成二维码', url: '#/tool/qrcode' },
  { name: '颜色转换', desc: 'HEX/RGB/HSL颜色值互转', url: '#/tool/color' },
  { name: '加盐加密', desc: 'SHA系列加盐哈希加密工具', url: '#/tool/hash', tag: '安全' },
  { name: 'SQL格式化', desc: 'SQL在线格式化、压缩、高亮', url: '#/tool/sql', tag: '热门' },
  { name: '文本对比', desc: '在线文本差异对比与高亮', url: '#/tool/diff', tag: '推荐' },
  { name: '图片Base64', desc: '图片与Base64字符串互转', url: '#/tool/image-base64', tag: '实用' }, // 新增
];