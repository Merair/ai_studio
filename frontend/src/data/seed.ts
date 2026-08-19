import type {
  AlarmRule,
  Device,
  DeviceLog,
  Fence,
  HourBucket,
  ModelEntry,
  PlatformSettings,
  Target,
  UserAccount,
  WhitelistEntry,
} from '../types/platform'
import { headingTo, uid } from '../utils/geo'

export const CENTER = { lon: 114.392, lat: 30.521 }

export const fences: Fence[] = [
  {
    id: 'f-core',
    name: '核心禁飞区',
    kind: 'circle',
    cx: 0,
    cy: 0,
    radius: 850,
    points: [],
    autoDispose: true,
    color: '#fb7185',
    defaultOn: true,
  },
  {
    id: 'f-warn',
    name: '预警警戒圈',
    kind: 'circle',
    cx: 0,
    cy: 0,
    radius: 2400,
    points: [],
    autoDispose: false,
    color: '#fbbf24',
    defaultOn: true,
  },
  {
    id: 'f-east',
    name: '东侧重点防护区',
    kind: 'polygon',
    cx: 1600,
    cy: 200,
    radius: 0,
    points: [
      { x: 900, y: -400 },
      { x: 2400, y: -200 },
      { x: 2500, y: 900 },
      { x: 1100, y: 1100 },
      { x: 700, y: 300 },
    ],
    autoDispose: false,
    color: '#38bdf8',
    defaultOn: true,
  },
]

export const devices: Device[] = [
  {
    id: 'dev-r1',
    name: '相控阵雷达-北哨',
    type: 'radar',
    model: 'KW-R2400',
    x: 180,
    y: 1680,
    status: 'online',
    protocol: 'UDP',
    range: 8000,
    scanSpeed: 24,
    preset: 'P1 全域扫描',
    autoDispose: false,
    fenceId: 'f-warn',
    cpu: 41,
    temp: 36,
    heartbeatAt: Date.now(),
    params: 'X波段 / 1.2° 波束',
    remark: '园区北侧制高点',
  },
  {
    id: 'dev-r2',
    name: '脉冲雷达-西岗',
    type: 'radar',
    model: 'KW-R1800',
    x: -1720,
    y: -280,
    status: 'online',
    protocol: 'TCP',
    range: 6000,
    scanSpeed: 18,
    preset: 'P2 低空补盲',
    autoDispose: false,
    fenceId: 'f-warn',
    cpu: 33,
    temp: 34,
    heartbeatAt: Date.now(),
    params: 'S波段 / 低慢小模式',
    remark: '西侧补盲',
  },
  {
    id: 'dev-s1',
    name: '频谱侦测-东岭',
    type: 'spectrum',
    model: 'KW-S900',
    x: 1540,
    y: -760,
    status: 'online',
    protocol: 'HTTP',
    range: 5000,
    scanSpeed: 12,
    preset: 'ISM 全频段',
    autoDispose: false,
    fenceId: 'f-east',
    cpu: 52,
    temp: 39,
    heartbeatAt: Date.now(),
    params: '400MHz–6GHz',
    remark: '协议指纹库 v3.2',
  },
  {
    id: 'dev-e1',
    name: '光电转台-中枢',
    type: 'eo',
    model: 'KW-EO360',
    x: 60,
    y: -140,
    status: 'online',
    protocol: 'SDK',
    range: 3500,
    scanSpeed: 8,
    preset: '自动跟踪',
    autoDispose: false,
    fenceId: 'f-core',
    cpu: 28,
    temp: 31,
    heartbeatAt: Date.now(),
    params: '可见光+热成像 30x',
    remark: '指挥所屋顶',
  },
  {
    id: 'dev-j1',
    name: '定向干扰-A',
    type: 'jammer',
    model: 'KW-J4B',
    x: -420,
    y: 640,
    status: 'online',
    protocol: 'TCP',
    range: 2200,
    scanSpeed: 0,
    preset: 'GNSS+2.4G',
    autoDispose: true,
    fenceId: 'f-core',
    cpu: 22,
    temp: 33,
    heartbeatAt: Date.now(),
    params: '四通道定向',
    remark: '核心区默认自动处置',
  },
  {
    id: 'dev-j2',
    name: '定向干扰-B',
    type: 'jammer',
    model: 'KW-J4B',
    x: 920,
    y: 380,
    status: 'online',
    protocol: 'TCP',
    range: 2200,
    scanSpeed: 0,
    preset: '5.8G 遥控',
    autoDispose: false,
    fenceId: 'f-east',
    cpu: 19,
    temp: 32,
    heartbeatAt: Date.now(),
    params: '四通道定向',
    remark: '东区待命',
  },
  {
    id: 'dev-sp1',
    name: '诱骗基站-南坪',
    type: 'spoof',
    model: 'KW-D100',
    x: -880,
    y: -1180,
    status: 'online',
    protocol: 'SDK',
    range: 1800,
    scanSpeed: 0,
    preset: '迫降航线 A',
    autoDispose: false,
    fenceId: 'f-core',
    cpu: 26,
    temp: 30,
    heartbeatAt: Date.now(),
    params: '伪卫星 8 通道',
    remark: '引导至南坪迫降点',
  },
  {
    id: 'dev-g1',
    name: '反制枪-机动1',
    type: 'gun',
    model: 'KW-G20',
    x: 340,
    y: 90,
    status: 'online',
    protocol: 'PRIVATE',
    range: 800,
    scanSpeed: 0,
    preset: '单兵待命',
    autoDispose: false,
    fenceId: 'f-core',
    cpu: 8,
    temp: 27,
    heartbeatAt: Date.now(),
    params: '手持定向 / 高危',
    remark: '需双重授权',
  },
  {
    id: 'dev-s2',
    name: '频谱侦测-备机',
    type: 'spectrum',
    model: 'KW-S700',
    x: -640,
    y: 1420,
    status: 'fault',
    protocol: 'HTTP',
    range: 4000,
    scanSpeed: 10,
    preset: '停机自检',
    autoDispose: false,
    fenceId: 'f-warn',
    cpu: 0,
    temp: 48,
    heartbeatAt: Date.now() - 180000,
    params: '射频前端过温',
    remark: '等待更换功放',
  },
  {
    id: 'dev-r3',
    name: '补盲雷达-检修',
    type: 'radar',
    model: 'KW-R1200',
    x: 2100,
    y: 1500,
    status: 'maintenance',
    protocol: 'UDP',
    range: 4500,
    scanSpeed: 0,
    preset: '关机',
    autoDispose: false,
    fenceId: 'f-east',
    cpu: 5,
    temp: 24,
    heartbeatAt: Date.now() - 60000,
    params: '例行保养',
    remark: '计划今日 18:00 恢复',
  },
]

export const models: ModelEntry[] = [
  { id: 'm1', brand: 'DJI', model: 'Mavic 3', cls: 'uav', blacklisted: false, note: '消费级航拍' },
  { id: 'm2', brand: 'DJI', model: 'Mini 4 Pro', cls: 'uav', blacklisted: false, note: '轻小型' },
  { id: 'm3', brand: 'Autel', model: 'EVO II', cls: 'uav', blacklisted: false, note: '行业级' },
  { id: 'm4', brand: 'FPV', model: '穿越机-自制', cls: 'uav', blacklisted: true, note: '高频黑名单' },
  { id: 'm5', brand: 'DJI', model: 'Matrice 30T', cls: 'uav', blacklisted: false, note: '行业机' },
  { id: 'm6', brand: '未知', model: '固定翼侦察', cls: 'uav', blacklisted: true, note: '重点关注' },
  { id: 'm7', brand: '禽类', model: '中大型鸟', cls: 'bird', blacklisted: false, note: '易误报' },
]

export const whitelist: WhitelistEntry[] = [
  {
    id: 'w1',
    name: '园区巡检无人机',
    sn: 'KW-COOP-001',
    brand: 'DJI',
    model: 'Matrice 30T',
    rule: 'SN 精确匹配 + 东侧航线',
    enabled: true,
  },
  {
    id: 'w2',
    name: '消防应急机',
    sn: 'FIRE-09',
    brand: 'Autel',
    model: 'EVO II',
    rule: '任务窗口 08:00-20:00',
    enabled: true,
  },
]

export const rules: AlarmRule[] = [
  {
    id: 'rule-core',
    name: '闯入核心禁飞区',
    enabled: true,
    fenceId: 'f-core',
    minSpeed: 0,
    minAlt: 5,
    maxAlt: 500,
    timeStart: '00:00',
    timeEnd: '23:59',
    classes: ['uav', 'unknown', 'other'],
    level: 'critical',
  },
  {
    id: 'rule-warn',
    name: '进入预警圈',
    enabled: true,
    fenceId: 'f-warn',
    minSpeed: 0,
    minAlt: 8,
    maxAlt: 800,
    timeStart: '00:00',
    timeEnd: '23:59',
    classes: ['uav', 'unknown'],
    level: 'danger',
  },
  {
    id: 'rule-fast',
    name: '高速低空目标',
    enabled: true,
    fenceId: 'any',
    minSpeed: 28,
    minAlt: 0,
    maxAlt: 120,
    timeStart: '00:00',
    timeEnd: '23:59',
    classes: ['uav', 'unknown', 'other'],
    level: 'warn',
  },
]

export const users: UserAccount[] = [
  { id: 'u-lin', name: '林深', role: 'admin', account: 'linshen' },
  { id: 'u-zhao', name: '赵启', role: 'operator', account: 'zhaoqi' },
  { id: 'u-su', name: '苏晚', role: 'auditor', account: 'suwan' },
  { id: 'u-guest', name: '观察席', role: 'viewer', account: 'guest' },
]

export const defaultSettings: PlatformSettings = {
  mapSource: 'offline',
  mapCrs: 'WGS84 / 局部米制',
  timezone: 'Asia/Shanghai UTC+8',
  soundEnabled: true,
  soundVolume: 0.55,
  popupMs: 8000,
  suppressSec: 25,
  ntpSync: true,
  retentionDays: 90,
  currentUserId: 'u-lin',
}

export function buildHourBuckets(): HourBucket[] {
  const now = new Date()
  const list: HourBucket[] = []
  for (let i = 11; i >= 0; i--) {
    const d = new Date(now.getTime() - i * 3600000)
    const hour = `${String(d.getHours()).padStart(2, '0')}:00`
    const base = 4 + ((d.getHours() * 7) % 9)
    list.push({
      hour,
      detections: base + Math.floor(Math.random() * 6),
      alarms: Math.max(0, Math.floor(base / 2 + Math.random() * 4) - 1),
      disposals: Math.max(0, Math.floor(base / 3 + Math.random() * 2)),
    })
  }
  return list
}

export function seedDeviceLogs(now: number): DeviceLog[] {
  return [
    { id: uid('dl'), deviceId: 'dev-r1', time: now - 40000, level: 'info', message: '心跳正常，扫描周期 2.5s' },
    { id: uid('dl'), deviceId: 'dev-s1', time: now - 32000, level: 'info', message: '捕获 DJI OcuSync 指纹' },
    { id: uid('dl'), deviceId: 'dev-s2', time: now - 180000, level: 'error', message: '射频前端过温，自动降功率失败' },
    { id: uid('dl'), deviceId: 'dev-j1', time: now - 12000, level: 'info', message: '待命，自动处置策略已加载' },
    { id: uid('dl'), deviceId: 'dev-r3', time: now - 60000, level: 'warn', message: '进入维护模式' },
  ]
}

export function seedLiveTargets(now: number): Target[] {
  const inbound = makeTarget({
    now,
    callsign: 'UAV-北向-07',
    cls: 'uav',
    model: 'Mavic 3',
    brand: 'DJI',
    sn: '1581F6Q8C',
    x: -420,
    y: 2100,
    alt: 86,
    speed: 14,
    heading: headingTo(-420, 2100, 0, 0),
    threat: 'high',
    tags: ['重点关注'],
    blacklisted: false,
  })

  const coop = makeTarget({
    now,
    callsign: 'COOP-巡检',
    cls: 'uav',
    model: 'Matrice 30T',
    brand: 'DJI',
    sn: 'KW-COOP-001',
    x: 1900,
    y: 240,
    alt: 62,
    speed: 8,
    heading: -1.2,
    threat: 'low',
    tags: ['白名单'],
    blacklisted: false,
    status: 'whitelist',
  })

  const bird = makeTarget({
    now,
    callsign: 'BIO-03',
    cls: 'bird',
    model: '中大型鸟',
    brand: '禽类',
    sn: '-',
    x: 700,
    y: -1500,
    alt: 42,
    speed: 11,
    heading: 0.6,
    threat: 'low',
    tags: [],
    blacklisted: false,
  })

  const fpv = makeTarget({
    now,
    callsign: 'FPV-快攻',
    cls: 'uav',
    model: '穿越机-自制',
    brand: 'FPV',
    sn: 'UNK-FPV',
    x: 2600,
    y: 800,
    alt: 38,
    speed: 32,
    heading: headingTo(2600, 800, 400, 200),
    threat: 'critical',
    tags: ['黑名单', '高速'],
    blacklisted: true,
  })

  const unk = makeTarget({
    now,
    callsign: 'UNK-西侧',
    cls: 'unknown',
    model: '未知旋翼',
    brand: '未知',
    sn: '-',
    x: -2400,
    y: 400,
    alt: 110,
    speed: 9,
    heading: 1.1,
    threat: 'medium',
    tags: [],
    blacklisted: false,
  })

  return [inbound, coop, bird, fpv, unk]
}

function makeTarget(p: {
  now: number
  callsign: string
  cls: Target['cls']
  model: string
  brand: string
  sn: string
  x: number
  y: number
  alt: number
  speed: number
  heading: number
  threat: Target['threat']
  tags: string[]
  blacklisted: boolean
  status?: Target['status']
}): Target {
  const trail = Array.from({ length: 18 }, (_, i) => {
    const t = p.now - (18 - i) * 800
    const back = (18 - i) * p.speed * 0.8
    return {
      x: p.x - Math.sin(p.heading) * back,
      y: p.y - Math.cos(p.heading) * back,
      t,
      alt: p.alt,
    }
  })
  return {
    id: uid('T'),
    callsign: p.callsign,
    cls: p.cls,
    model: p.model,
    brand: p.brand,
    sn: p.sn,
    x: p.x,
    y: p.y,
    alt: p.alt,
    speed: p.speed,
    heading: p.heading,
    threat: p.threat,
    sensors: {
      radar: true,
      spectrum: p.cls === 'uav',
      eo: Math.hypot(p.x, p.y) < 2200,
    },
    trail,
    status: p.status ?? 'tracking',
    tags: p.tags,
    firstSeen: p.now - 18000,
    lastSeen: p.now,
    inFenceIds: [],
    blacklisted: p.blacklisted,
  }
}
