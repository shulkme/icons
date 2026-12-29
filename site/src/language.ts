export type Language = 'en' | 'zh-CN'

export function translator(language: Language) {
  return (english: string, chinese: string) =>
    language === 'zh-CN' ? chinese : english
}

export const categoryNames: Record<string, string> = {
  全部图标: 'All icons',
  我的收藏: 'Favorites',
  通用: 'General',
  箭头: 'Arrows',
  操作: 'Actions',
  导航: 'Navigation',
  布局: 'Layout',
  文件: 'Files',
  富文本: 'Rich text',
  表格: 'Table',
  图片编辑: 'Image editing',
  媒体: 'Media',
  沟通: 'Communication',
  设备: 'Devices',
  开发: 'Development',
  安全: 'Security',
  货币: 'Currency',
}
