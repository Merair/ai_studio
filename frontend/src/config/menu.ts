export interface MenuItem {
  title: string
  icon: string
  path: string
}

export default [
  { title: 'Dashboard', icon: 'House', path: '/' },
  { title: 'Chat', icon: 'ChatDotRound', path: '/chat' },
  { title: 'Agents', icon: 'User', path: '/agents' },
  { title: 'Workflow', icon: 'Connection', path: '/workflow' },
  { title: 'Prompt', icon: 'Edit', path: '/prompt' },
  { title: 'Memory', icon: 'Collection', path: '/memory' },
  { title: 'Knowledge', icon: 'Reading', path: '/knowledge' },
  { title: 'MCP', icon: 'Tools', path: '/mcp' },
  { title: 'Settings', icon: 'Setting', path: '/settings' },
] satisfies MenuItem[]
