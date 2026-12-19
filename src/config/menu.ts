export interface MenuItem {
  text: string;
  href: string;
  active?: boolean;
}

export const MENU_ITEMS: MenuItem[] = [
  { text: '下载', href: '#/download' },
  { text: '在线文档', href: '#/docs' },
  { text: '功能清单', href: '#/features' },
  { text: '购买授权许可', href: '#/license' },
  { text: '购买源码', href: '#/source' },
  { text: '技术支持服务', href: '#/support' },
  { text: '关于我们', href: '#/about' },
  { text: '联系我们', href: '#/contact' },
  { text: '赞助我们', href: '#/sponsor' },
  { text: '全站检索', href: '#/search' },
  { text: '演示环境', href: '#/demo' },
  { text: '感谢', href: '#/thanks' },
  { text: '常用工具', href: '#/', active: true },
];