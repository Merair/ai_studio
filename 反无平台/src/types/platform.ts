export type DeviceType = 'radar' | 'spectrum' | 'eo' | 'jammer' | 'spoof' | 'gun'
export type DeviceStatus = 'online' | 'offline' | 'fault' | 'maintenance'
export type Protocol = 'TCP' | 'UDP' | 'HTTP' | 'SDK' | 'PRIVATE'
export type TargetClass = 'uav' | 'bird' | 'other' | 'unknown'
export type ThreatLevel = 'low' | 'medium' | 'high' | 'critical'
export type TargetStatus = 'tracking' | 'lost' | 'disposed' | 'whitelist'
export type AlarmLevel = 'info' | 'warn' | 'danger' | 'critical'
export type AlarmStatus = 'open' | 'acked' | 'false_alarm' | 'closed'
export type EventStatus = 'created' | 'handling' | 'closed'
export type DisposalMethod = 'jam_gnss' | 'jam_rc' | 'spoof' | 'gun' | 'jam_full'
export type DisposalResult = 'pending' | 'success' | 'partial' | 'failed'
export type Role = 'admin' | 'operator' | 'auditor' | 'viewer'
export type MapMode = '2d' | '3d'
export type MapSource = 'offline' | 'online' | 'gis'

export interface Point {
  x: number
  y: number
}

export interface TrailPoint extends Point {
  t: number
  alt: number
}

export interface Fence {
  id: string
  name: string
  kind: 'circle' | 'polygon'
  cx: number
  cy: number
  radius: number
  points: Point[]
  autoDispose: boolean
  color: string
  defaultOn: boolean
}

export interface Device {
  id: string
  name: string
  type: DeviceType
  model: string
  x: number
  y: number
  status: DeviceStatus
  protocol: Protocol
  range: number
  scanSpeed: number
  preset: string
  autoDispose: boolean
  fenceId: string
  cpu: number
  temp: number
  heartbeatAt: number
  params: string
  remark: string
}

export interface DeviceLog {
  id: string
  deviceId: string
  time: number
  level: 'info' | 'warn' | 'error'
  message: string
}

export interface Target {
  id: string
  callsign: string
  cls: TargetClass
  model: string
  brand: string
  sn: string
  x: number
  y: number
  alt: number
  speed: number
  heading: number
  threat: ThreatLevel
  sensors: { radar: boolean; spectrum: boolean; eo: boolean }
  trail: TrailPoint[]
  status: TargetStatus
  tags: string[]
  firstSeen: number
  lastSeen: number
  inFenceIds: string[]
  blacklisted: boolean
}

export interface ModelEntry {
  id: string
  brand: string
  model: string
  cls: TargetClass
  blacklisted: boolean
  note: string
}

export interface WhitelistEntry {
  id: string
  name: string
  sn: string
  brand: string
  model: string
  rule: string
  enabled: boolean
}

export interface AlarmRule {
  id: string
  name: string
  enabled: boolean
  fenceId: string | 'any'
  minSpeed: number
  minAlt: number
  maxAlt: number
  timeStart: string
  timeEnd: string
  classes: TargetClass[]
  level: AlarmLevel
}

export interface Alarm {
  id: string
  targetId: string
  ruleId: string
  level: AlarmLevel
  time: number
  status: AlarmStatus
  message: string
  operator?: string
  ackAt?: number
  closeAt?: number
}

export interface DisposalAction {
  id: string
  eventId: string
  targetId: string
  deviceId: string
  method: DisposalMethod
  operator: string
  time: number
  highRisk: boolean
  confirmed: boolean
  result: DisposalResult
  note: string
}

export interface C2Event {
  id: string
  alarmId: string
  targetId: string
  status: EventStatus
  createdAt: number
  closedAt?: number
  result?: DisposalResult
  summary: string
}

export interface OpLog {
  id: string
  time: number
  operator: string
  type: string
  detail: string
  result: 'ok' | 'fail'
}

export interface HourBucket {
  hour: string
  detections: number
  alarms: number
  disposals: number
}

export interface PlatformSettings {
  mapSource: MapSource
  mapCrs: string
  timezone: string
  soundEnabled: boolean
  soundVolume: number
  popupMs: number
  suppressSec: number
  ntpSync: boolean
  retentionDays: number
  currentUserId: string
}

export interface UserAccount {
  id: string
  name: string
  role: Role
  account: string
}

export interface LayerFlags {
  devices: boolean
  fences: boolean
  trails: boolean
  labels: boolean
  sweep: boolean
}

export interface PendingHighRisk {
  actionId: string
  method: DisposalMethod
  code: string
  expires: number
  targetId: string
}

export interface AlertPulse {
  id: string
  targetId: string
  level: AlarmLevel
  at: number
}

export const DEVICE_TYPE_LABEL: Record<DeviceType, string> = {
  radar: '雷达探测',
  spectrum: '频谱侦测',
  eo: '光电跟踪',
  jammer: '定向干扰',
  spoof: '诱骗设备',
  gun: '反制枪',
}

export const DEVICE_STATUS_LABEL: Record<DeviceStatus, string> = {
  online: '在线',
  offline: '离线',
  fault: '故障',
  maintenance: '维护中',
}

export const CLASS_LABEL: Record<TargetClass, string> = {
  uav: '无人机',
  bird: '鸟类',
  other: '其他',
  unknown: '未知',
}

export const THREAT_LABEL: Record<ThreatLevel, string> = {
  low: '低',
  medium: '中',
  high: '高',
  critical: '紧急',
}

export const ALARM_LEVEL_LABEL: Record<AlarmLevel, string> = {
  info: '提示',
  warn: '警告',
  danger: '危险',
  critical: '紧急',
}

export const ALARM_STATUS_LABEL: Record<AlarmStatus, string> = {
  open: '待处理',
  acked: '已确认',
  false_alarm: '误报',
  closed: '已关闭',
}

export const EVENT_STATUS_LABEL: Record<EventStatus, string> = {
  created: '已生成',
  handling: '处置中',
  closed: '已闭环',
}

export const METHOD_LABEL: Record<DisposalMethod, string> = {
  jam_gnss: 'GNSS 干扰',
  jam_rc: '遥控链路干扰',
  spoof: 'GPS 诱骗迫降',
  gun: '反制枪定向打击',
  jam_full: '全域电磁压制',
}

export const RESULT_LABEL: Record<DisposalResult, string> = {
  pending: '执行中',
  success: '成功',
  partial: '部分生效',
  failed: '失败',
}

export const ROLE_LABEL: Record<Role, string> = {
  admin: '系统管理员',
  operator: '值班操作员',
  auditor: '审计员',
  viewer: '只读观察员',
}

export const HIGH_RISK_METHODS: DisposalMethod[] = ['gun', 'jam_full']
