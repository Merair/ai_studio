/** Element Plus icon name → display glyph (Sprint 4.2 可替换为 @element-plus/icons-vue) */
export const menuIconMap: Record<string, string> = {
  House: '🏠',
  ChatDotRound: '💬',
  User: '👤',
  Connection: '🔗',
  Edit: '✏️',
  Collection: '📦',
  Reading: '📖',
  Tools: '🔧',
  Setting: '⚙️',
}

export function resolveMenuIcon(name: string): string {
  return menuIconMap[name] ?? '•'
}
