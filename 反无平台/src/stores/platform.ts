import { computed, ref, shallowRef } from 'vue'
import { defineStore } from 'pinia'
import { playConfirmTone, playSiren, unlockAudio } from '../audio/siren'
import {
  buildHourBuckets,
  defaultSettings,
  devices as seedDevices,
  fences as seedFences,
  models as seedModels,
  rules as seedRules,
  seedDeviceLogs,
  seedLiveTargets,
  users as seedUsers,
  whitelist as seedWhitelist,
} from '../data/seed'
import type {
  Alarm,
  AlarmRule,
  AlertPulse,
  C2Event,
  Device,
  DeviceLog,
  DeviceStatus,
  DisposalAction,
  DisposalMethod,
  Fence,
  HourBucket,
  LayerFlags,
  ModelEntry,
  PendingHighRisk,
  PlatformSettings,
  Target,
  TargetClass,
  ThreatLevel,
  WhitelistEntry,
} from '../types/platform'
import { HIGH_RISK_METHODS } from '../types/platform'
import { clamp, dist, headingTo, move, pick, pointInCircle, pointInPolygon, rand, uid } from '../utils/geo'

const MAP_LIMIT = 4200
const HIGH_RISK = new Set<DisposalMethod>(HIGH_RISK_METHODS)

function inFence(x: number, y: number, fence: Fence): boolean {
  if (fence.kind === 'circle') return pointInCircle(x, y, fence.cx, fence.cy, fence.radius)
  return pointInPolygon(x, y, fence.points)
}

function hhmm(ts = Date.now()): string {
  const d = new Date(ts)
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

function inTimeWindow(rule: AlarmRule, ts: number): boolean {
  const cur = hhmm(ts)
  if (rule.timeStart <= rule.timeEnd) return cur >= rule.timeStart && cur <= rule.timeEnd
  return cur >= rule.timeStart || cur <= rule.timeEnd
}

export const usePlatformStore = defineStore('platform', () => {
  const now = Date.now()
  const running = ref(true)
  const mapMode = ref<'2d' | '3d'>('2d')
  const selectedTargetId = ref<string | null>(null)
  const selectedDeviceId = ref<string | null>(null)
  const selectedAlarmId = ref<string | null>(null)
  const selectedEventId = ref<string | null>(null)
  const layers = ref<LayerFlags>({
    devices: true,
    fences: true,
    trails: true,
    labels: true,
    sweep: true,
  })
  const settings = ref<PlatformSettings>({ ...defaultSettings })
  const fences = ref<Fence[]>(seedFences.map((f) => ({ ...f, points: f.points.map((p) => ({ ...p })) })))
  const devices = ref<Device[]>(seedDevices.map((d) => ({ ...d })))
  const deviceLogs = ref<DeviceLog[]>(seedDeviceLogs(now))
  const targets = ref<Target[]>(seedLiveTargets(now))
  const models = ref<ModelEntry[]>(seedModels.map((m) => ({ ...m })))
  const whitelist = ref<WhitelistEntry[]>(seedWhitelist.map((w) => ({ ...w })))
  const rules = ref<AlarmRule[]>(seedRules.map((r) => ({ ...r, classes: [...r.classes] })))
  const alarms = ref<Alarm[]>([])
  const events = ref<C2Event[]>([])
  const actions = ref<DisposalAction[]>([])
  const logs = ref<
    {
      id: string
      time: number
      operator: string
      type: string
      detail: string
      result: 'ok' | 'fail'
    }[]
  >([])
  const hours = ref<HourBucket[]>(buildHourBuckets())
  const pulses = ref<AlertPulse[]>([])
  const pendingHighRisk = ref<PendingHighRisk | null>(null)
  const latestAlert = ref<Alarm | null>(null)
  const strobeUntil = ref(0)
  const playback = ref<{
    active: boolean
    eventId: string | null
    cursor: number
    speed: number
    points: Target['trail']
    title: string
  }>({
    active: false,
    eventId: null,
    cursor: 0,
    speed: 1,
    points: [],
    title: '',
  })

  const users = seedUsers
  const tickHandle = shallowRef<number | null>(null)
  let lastTs = performance.now()
  let spawnAcc = 0
  const lastAlarmAt = new Map<string, number>()
  const autoArmed = new Set<string>()

  const currentUser = computed(() => users.find((u) => u.id === settings.value.currentUserId) ?? users[0])
  const operatorName = computed(() => currentUser.value.name)

  const liveTargets = computed(() => targets.value.filter((t) => t.status === 'tracking' || t.status === 'whitelist'))
  const openAlarms = computed(() => alarms.value.filter((a) => a.status === 'open' || a.status === 'acked'))
  const handlingEvents = computed(() => events.value.filter((e) => e.status !== 'closed'))

  const todayStats = computed(() => {
    const bucket = hours.value.reduce(
      (acc, h) => {
        acc.detections += h.detections
        acc.alarms += h.alarms
        acc.disposals += h.disposals
        return acc
      },
      { detections: 0, alarms: 0, disposals: 0 },
    )
    const online = devices.value.filter((d) => d.status === 'online').length
    return {
      ...bucket,
      devicesOnline: online,
      devicesTotal: devices.value.length,
      tracking: liveTargets.value.length,
      openAlarms: openAlarms.value.length,
    }
  })

  const selectedTarget = computed(() => targets.value.find((t) => t.id === selectedTargetId.value) ?? null)
  const selectedDevice = computed(() => devices.value.find((d) => d.id === selectedDeviceId.value) ?? null)
  const selectedAlarm = computed(() => alarms.value.find((a) => a.id === selectedAlarmId.value) ?? null)
  const selectedEvent = computed(() => events.value.find((e) => e.id === selectedEventId.value) ?? null)

  function log(type: string, detail: string, result: 'ok' | 'fail' = 'ok') {
    logs.value.unshift({
      id: uid('L'),
      time: Date.now(),
      operator: operatorName.value,
      type,
      detail,
      result,
    })
    if (logs.value.length > 400) logs.value.length = 400
  }

  function bumpHour(key: 'detections' | 'alarms' | 'disposals') {
    const last = hours.value[hours.value.length - 1]
    if (last) last[key] += 1
  }

  function findFences(x: number, y: number): string[] {
    return fences.value.filter((f) => inFence(x, y, f)).map((f) => f.id)
  }

  function recommendMethod(target: Target): DisposalMethod {
    if (target.speed > 24) return 'jam_rc'
    if (target.alt < 50) return 'spoof'
    if (target.threat === 'critical') return 'jam_full'
    return 'jam_gnss'
  }

  function recommendDevice(method: DisposalMethod): Device | undefined {
    const type = method === 'spoof' ? 'spoof' : method === 'gun' ? 'gun' : 'jammer'
    return devices.value.find((d) => d.type === type && d.status === 'online') ?? devices.value.find((d) => d.status === 'online')
  }

  function matchWhitelist(t: Target): WhitelistEntry | undefined {
    return whitelist.value.find((w) => w.enabled && (w.sn === t.sn || (w.brand === t.brand && w.model === t.model && t.status === 'whitelist')))
  }

  function raiseAlarm(target: Target, rule: AlarmRule, message: string) {
    const suppress = settings.value.suppressSec * 1000
    const prev = lastAlarmAt.get(`${target.id}:${rule.id}`) ?? 0
    if (Date.now() - prev < suppress) return
    lastAlarmAt.set(`${target.id}:${rule.id}`, Date.now())

    const alarm: Alarm = {
      id: uid('ALM'),
      targetId: target.id,
      ruleId: rule.id,
      level: rule.level,
      time: Date.now(),
      status: 'open',
      message,
    }
    alarms.value.unshift(alarm)
    bumpHour('alarms')

    const ev: C2Event = {
      id: uid('EVT'),
      alarmId: alarm.id,
      targetId: target.id,
      status: 'created',
      createdAt: Date.now(),
      summary: `${target.callsign} ${message}`,
    }
    events.value.unshift(ev)

    pulses.value.push({ id: uid('P'), targetId: target.id, level: rule.level, at: Date.now() })
    if (pulses.value.length > 12) pulses.value.shift()

    latestAlert.value = alarm
    selectedAlarmId.value = alarm.id
    selectedTargetId.value = target.id

    const intense = rule.level === 'critical' || rule.level === 'danger'
    strobeUntil.value = Date.now() + (intense ? 4200 : 2200)
    if (settings.value.soundEnabled) playSiren(settings.value.soundVolume, intense ? 4600 : 2400)

    log('告警触发', `${alarm.id} ${message} / 目标 ${target.callsign}`)

    const fence = fences.value.find((f) => f.id === rule.fenceId)
    if (fence?.autoDispose && target.cls !== 'bird' && !matchWhitelist(target)) {
      autoArmed.add(target.id)
      window.setTimeout(() => {
        if (!autoArmed.has(target.id)) return
        const still = targets.value.find((t) => t.id === target.id)
        if (!still || still.status !== 'tracking') return
        executeDisposal(still.id, recommendMethod(still), '系统自动', true)
      }, 1800)
    }
  }

  function evaluateRules(target: Target) {
    if (target.status !== 'tracking') return
    if (matchWhitelist(target)) return
    for (const rule of rules.value) {
      if (!rule.enabled) continue
      if (!rule.classes.includes(target.cls)) continue
      if (!inTimeWindow(rule, Date.now())) continue
      if (target.speed < rule.minSpeed) continue
      if (target.alt < rule.minAlt || target.alt > rule.maxAlt) continue
      if (rule.fenceId !== 'any') {
        const fence = fences.value.find((f) => f.id === rule.fenceId)
        if (!fence || !inFence(target.x, target.y, fence)) continue
      }
      const fenceName =
        rule.fenceId === 'any' ? '防区' : (fences.value.find((f) => f.id === rule.fenceId)?.name ?? '防区')
      raiseAlarm(target, rule, `触发规则「${rule.name}」· ${fenceName}`)
    }
  }

  function spawnTarget(partial?: Partial<Target>) {
    const cls: TargetClass = partial?.cls ?? pick(['uav', 'uav', 'uav', 'unknown', 'bird'])
    const catalog = models.value.filter((m) => m.cls === cls)
    const model = catalog.length ? pick(catalog) : models.value[0]
    const ang = rand(0, Math.PI * 2)
    const radius = rand(2800, 3900)
    const x = partial?.x ?? Math.sin(ang) * radius
    const y = partial?.y ?? Math.cos(ang) * radius
    const heading = partial?.heading ?? headingTo(x, y, rand(-200, 200), rand(-200, 200))
    const t: Target = {
      id: uid('T'),
      callsign: partial?.callsign ?? `${cls === 'bird' ? 'BIO' : cls === 'uav' ? 'UAV' : 'UNK'}-${Math.floor(rand(10, 99))}`,
      cls,
      model: model.model,
      brand: model.brand,
      sn: partial?.sn ?? (cls === 'uav' ? `SN${Math.floor(rand(10000, 99999))}` : '-'),
      x,
      y,
      alt: partial?.alt ?? rand(30, 160),
      speed: partial?.speed ?? (cls === 'bird' ? rand(8, 14) : rand(9, 28)),
      heading,
      threat: partial?.threat ?? (model.blacklisted ? 'critical' : cls === 'uav' ? 'high' : 'low'),
      sensors: { radar: true, spectrum: cls === 'uav', eo: false },
      trail: [],
      status: 'tracking',
      tags: model.blacklisted ? ['黑名单'] : [],
      firstSeen: Date.now(),
      lastSeen: Date.now(),
      inFenceIds: [],
      blacklisted: model.blacklisted,
      ...partial,
    }
    t.sensors = { radar: true, spectrum: cls === 'uav', eo: dist(t.x, t.y, 0, 0) < 2200 }
    targets.value.unshift(t)
    bumpHour('detections')
    log('目标发现', `${t.callsign} ${t.brand} ${t.model} 进入探测范围`)
    evaluateRules(t)
    return t
  }

  function injectRaid() {
    spawnTarget({
      callsign: 'RAID-α',
      cls: 'uav',
      brand: 'FPV',
      model: '穿越机-自制',
      sn: 'RAID-A',
      x: -200,
      y: 3000,
      alt: 45,
      speed: 34,
      heading: headingTo(-200, 3000, 0, 0),
      threat: 'critical',
      tags: ['集群突防', '黑名单'],
      blacklisted: true,
    })
    spawnTarget({
      callsign: 'RAID-β',
      cls: 'uav',
      brand: '未知',
      model: '固定翼侦察',
      sn: 'RAID-B',
      x: 3200,
      y: 400,
      alt: 130,
      speed: 22,
      heading: headingTo(3200, 400, 200, 0),
      threat: 'high',
      tags: ['集群突防'],
      blacklisted: true,
    })
    spawnTarget({
      callsign: 'RAID-γ',
      cls: 'unknown',
      brand: '未知',
      model: '未知旋翼',
      x: -2800,
      y: -1600,
      alt: 70,
      speed: 16,
      heading: headingTo(-2800, -1600, 0, 0),
      threat: 'high',
      tags: ['集群突防'],
    })
    log('演练注入', '模拟三机协同突防')
  }

  function tick(dt: number) {
    const ts = Date.now()
    for (const d of devices.value) {
      if (d.status === 'online') {
        d.cpu = clamp(d.cpu + rand(-1.2, 1.2), 8, 86)
        d.temp = clamp(d.temp + rand(-0.2, 0.25), 24, 58)
        d.heartbeatAt = ts
      }
    }

    for (const t of targets.value) {
      if (t.status !== 'tracking' && t.status !== 'whitelist') continue
      if (t.cls === 'bird') t.heading += rand(-0.35, 0.35) * dt
      else t.heading += rand(-0.08, 0.08) * dt

      const next = move(t.x, t.y, t.heading, t.speed, dt)
      t.x = clamp(next.x, -MAP_LIMIT, MAP_LIMIT)
      t.y = clamp(next.y, -MAP_LIMIT, MAP_LIMIT)
      t.alt = clamp(t.alt + rand(-4, 4) * dt, 12, 280)
      t.lastSeen = ts
      t.sensors.eo = dist(t.x, t.y, 60, -140) < 2400 && devices.value.find((d) => d.id === 'dev-e1')?.status === 'online'
      t.sensors.spectrum = t.cls === 'uav' && devices.value.find((d) => d.type === 'spectrum' && d.status === 'online') != null
      t.trail.push({ x: t.x, y: t.y, t: ts, alt: t.alt })
      if (t.trail.length > 80) t.trail.splice(0, t.trail.length - 80)

      const ids = findFences(t.x, t.y)
      const entered = ids.filter((id) => !t.inFenceIds.includes(id))
      t.inFenceIds = ids
      if (entered.length) evaluateRules(t)
    }

    spawnAcc += dt
    if (spawnAcc > rand(9, 16) && liveTargets.value.length < 10) {
      spawnAcc = 0
      spawnTarget()
    }

    if (playback.value.active) {
      playback.value.cursor += dt * playback.value.speed
    }

    if (pendingHighRisk.value && pendingHighRisk.value.expires < ts) {
      log('高危授权', '验证码超时，处置指令作废', 'fail')
      pendingHighRisk.value = null
    }

    pulses.value = pulses.value.filter((p) => ts - p.at < 5000)
  }

  function loop(ts: number) {
    const dt = Math.min(0.2, (ts - lastTs) / 1000)
    lastTs = ts
    if (running.value) tick(dt)
    tickHandle.value = window.requestAnimationFrame(loop)
  }

  function start() {
    if (tickHandle.value != null) return
    lastTs = performance.now()
    log('系统', '科为反无指挥平台仿真引擎启动')
    for (const t of targets.value) evaluateRules(t)
    tickHandle.value = window.requestAnimationFrame(loop)
  }

  function toggleRunning() {
    running.value = !running.value
    log('系统', running.value ? '仿真继续' : '仿真暂停')
  }

  function selectTarget(id: string | null) {
    selectedTargetId.value = id
    if (id) {
      const a = alarms.value.find((x) => x.targetId === id && (x.status === 'open' || x.status === 'acked'))
      if (a) selectedAlarmId.value = a.id
    }
  }

  function ackAlarm(id: string) {
    const a = alarms.value.find((x) => x.id === id)
    if (!a || a.status !== 'open') return
    a.status = 'acked'
    a.operator = operatorName.value
    a.ackAt = Date.now()
    log('告警确认', `${id} 由 ${operatorName.value} 确认`)
  }

  function markFalseAlarm(id: string) {
    const a = alarms.value.find((x) => x.id === id)
    if (!a) return
    a.status = 'false_alarm'
    a.operator = operatorName.value
    a.closeAt = Date.now()
    const t = targets.value.find((x) => x.id === a.targetId)
    if (t) {
      t.tags = [...new Set([...t.tags, '误报'])]
      t.threat = 'low'
    }
    const ev = events.value.find((e) => e.alarmId === id)
    if (ev) {
      ev.status = 'closed'
      ev.closedAt = Date.now()
      ev.result = 'success'
      ev.summary += ' · 标记误报闭环'
    }
    if (latestAlert.value?.id === id) latestAlert.value = null
    log('标记误报', `${id}`)
  }

  function closeAlarm(id: string) {
    const a = alarms.value.find((x) => x.id === id)
    if (!a) return
    a.status = 'closed'
    a.operator = operatorName.value
    a.closeAt = Date.now()
    if (latestAlert.value?.id === id) latestAlert.value = null
    log('告警关闭', id)
  }

  function dismissLatest() {
    latestAlert.value = null
  }

  function executeDisposal(targetId: string, method: DisposalMethod, operator = operatorName.value, auto = false) {
    const target = targets.value.find((t) => t.id === targetId)
    if (!target) return
    const device = recommendDevice(method)
    if (!device || device.status !== 'online') {
      log('处置失败', '无可用处置设备', 'fail')
      return
    }

    let ev = events.value.find((e) => e.targetId === targetId && e.status !== 'closed')
    if (!ev) {
      ev = {
        id: uid('EVT'),
        alarmId: alarms.value.find((a) => a.targetId === targetId)?.id ?? '',
        targetId,
        status: 'created',
        createdAt: Date.now(),
        summary: `手动生成事件 · ${target.callsign}`,
      }
      events.value.unshift(ev)
    }

    const action: DisposalAction = {
      id: uid('ACT'),
      eventId: ev.id,
      targetId,
      deviceId: device.id,
      method,
      operator,
      time: Date.now(),
      highRisk: HIGH_RISK.has(method),
      confirmed: !HIGH_RISK.has(method) || auto,
      result: 'pending',
      note: auto ? '围栏自动处置' : '人工选择预案',
    }

    if (HIGH_RISK.has(method) && !auto) {
      pendingHighRisk.value = {
        actionId: action.id,
        method,
        code: String(Math.floor(1000 + Math.random() * 9000)),
        expires: Date.now() + 30000,
        targetId,
      }
      actions.value.unshift(action)
      ev.status = 'handling'
      log('高危操作', `${method} 等待双重授权`)
      return
    }

    actions.value.unshift(action)
    ev.status = 'handling'
    applyDisposal(action, target, device)
  }

  function applyDisposal(action: DisposalAction, target: Target, device: Device) {
    const successRate = action.method === 'gun' ? 0.72 : action.method === 'spoof' ? 0.8 : 0.88
    const ok = Math.random() < successRate
    window.setTimeout(() => {
      const still = targets.value.find((t) => t.id === target.id)
      const act = actions.value.find((a) => a.id === action.id)
      const ev = events.value.find((e) => e.id === action.eventId)
      if (!still || !act) return
      if (ok) {
        act.result = 'success'
        act.note += ' · 目标信号中断 / 航迹丢失'
        still.status = 'disposed'
        still.speed = 0
        autoArmed.delete(still.id)
        const related = alarms.value.filter((a) => a.targetId === still.id && a.status !== 'closed' && a.status !== 'false_alarm')
        related.forEach((a) => {
          a.status = 'closed'
          a.closeAt = Date.now()
          a.operator = action.operator
        })
        if (ev) {
          ev.status = 'closed'
          ev.closedAt = Date.now()
          ev.result = 'success'
          ev.summary += ` · ${device.name} 处置成功`
        }
        if (latestAlert.value && related.some((a) => a.id === latestAlert.value?.id)) latestAlert.value = null
        bumpHour('disposals')
        playConfirmTone(settings.value.soundVolume * 0.7)
        log('处置完成', `${still.callsign} 经 ${device.name} 失效`)
      } else {
        act.result = 'partial'
        act.note += ' · 目标机动规避，建议更换手段'
        still.speed *= 0.7
        still.heading += rand(-0.8, 0.8)
        if (ev) ev.summary += ' · 首次处置未完全生效'
        log('处置反馈', `${still.callsign} 部分生效`, 'fail')
      }
    }, rand(900, 1600))
    log('处置执行', `${operatorName.value === action.operator ? '' : '[自动] '}${device.name} → ${target.callsign} / ${action.method}`)
  }

  function confirmHighRisk(code: string) {
    const pending = pendingHighRisk.value
    if (!pending) return false
    if (code.trim() !== pending.code) {
      log('高危授权', '验证码错误', 'fail')
      return false
    }
    const action = actions.value.find((a) => a.id === pending.actionId)
    const target = targets.value.find((t) => t.id === pending.targetId)
    const device = action ? devices.value.find((d) => d.id === action.deviceId) : undefined
    pendingHighRisk.value = null
    if (!action || !target || !device) return false
    action.confirmed = true
    applyDisposal(action, target, device)
    log('高危授权', `验证通过，执行 ${action.method}`)
    return true
  }

  function cancelHighRisk() {
    if (!pendingHighRisk.value) return
    const action = actions.value.find((a) => a.id === pendingHighRisk.value?.actionId)
    if (action) action.result = 'failed'
    log('高危授权', '操作员取消高危处置')
    pendingHighRisk.value = null
  }

  function updateDevice(id: string, patch: Partial<Device>) {
    const d = devices.value.find((x) => x.id === id)
    if (!d) return
    Object.assign(d, patch)
    deviceLogs.value.unshift({
      id: uid('dl'),
      deviceId: id,
      time: Date.now(),
      level: 'info',
      message: `参数更新 ${Object.keys(patch).join(', ')}`,
    })
    log('设备管理', `更新 ${d.name}`)
  }

  function setDeviceStatus(id: string, status: DeviceStatus) {
    const d = devices.value.find((x) => x.id === id)
    if (!d) return
    d.status = status
    deviceLogs.value.unshift({
      id: uid('dl'),
      deviceId: id,
      time: Date.now(),
      level: status === 'online' ? 'info' : status === 'fault' ? 'error' : 'warn',
      message: `状态变更为 ${status}`,
    })
    log('设备状态', `${d.name} → ${status}`)
  }

  function updateFence(id: string, patch: Partial<Fence>) {
    const f = fences.value.find((x) => x.id === id)
    if (!f) return
    Object.assign(f, patch)
    log('电子围栏', `更新 ${f.name}`)
  }

  function updateRule(id: string, patch: Partial<AlarmRule>) {
    const r = rules.value.find((x) => x.id === id)
    if (!r) return
    Object.assign(r, patch)
    log('告警规则', `更新 ${r.name}`)
  }

  function addRule() {
    const r: AlarmRule = {
      id: uid('rule'),
      name: '新建规则',
      enabled: true,
      fenceId: 'f-warn',
      minSpeed: 0,
      minAlt: 0,
      maxAlt: 500,
      timeStart: '00:00',
      timeEnd: '23:59',
      classes: ['uav', 'unknown'],
      level: 'warn',
    }
    rules.value.push(r)
    log('告警规则', '新增规则')
  }

  function markTarget(id: string, threat: ThreatLevel, tag?: string) {
    const t = targets.value.find((x) => x.id === id)
    if (!t) return
    t.threat = threat
    if (tag) t.tags = [...new Set([...t.tags, tag])]
    log('目标标记', `${t.callsign} 威胁=${threat}${tag ? ` 标签=${tag}` : ''}`)
  }

  function batchMark(ids: string[], threat: ThreatLevel, tag: string) {
    ids.forEach((id) => markTarget(id, threat, tag))
  }

  function addWhitelist(entry: Omit<WhitelistEntry, 'id'>) {
    whitelist.value.push({ ...entry, id: uid('w') })
    log('白名单', `新增 ${entry.name}`)
  }

  function toggleWhitelist(id: string) {
    const w = whitelist.value.find((x) => x.id === id)
    if (!w) return
    w.enabled = !w.enabled
    log('白名单', `${w.name} ${w.enabled ? '启用' : '停用'}`)
  }

  function toggleModelBlacklist(id: string) {
    const m = models.value.find((x) => x.id === id)
    if (!m) return
    m.blacklisted = !m.blacklisted
    log('机型库', `${m.brand} ${m.model} ${m.blacklisted ? '加入' : '移出'}黑名单`)
  }

  function startPlayback(eventId: string) {
    const ev = events.value.find((e) => e.id === eventId)
    const t = ev ? targets.value.find((x) => x.id === ev.targetId) : undefined
    if (!ev || !t || t.trail.length < 2) {
      log('轨迹回放', '该事件缺少足够航迹', 'fail')
      return
    }
    playback.value = {
      active: true,
      eventId,
      cursor: 0,
      speed: 1,
      points: t.trail.map((p) => ({ ...p })),
      title: `${t.callsign} 航迹回放`,
    }
    log('轨迹回放', playback.value.title)
  }

  function stopPlayback() {
    playback.value.active = false
  }

  function exportEventReport(eventId: string) {
    const ev = events.value.find((e) => e.id === eventId)
    if (!ev) return
    const t = targets.value.find((x) => x.id === ev.targetId)
    const relatedAlarms = alarms.value.filter((a) => a.targetId === ev.targetId)
    const relatedActs = actions.value.filter((a) => a.eventId === ev.id)
    const html = `<!doctype html><html lang="zh-CN"><meta charset="utf-8"/><title>事件报告 ${ev.id}</title>
<body style="font-family:sans-serif;background:#071428;color:#e0f2fe;padding:32px">
<h1>科为反无平台 · 事件档案</h1>
<p>事件编号 ${ev.id}</p>
<p>状态 ${ev.status} / 结果 ${ev.result ?? '-'}</p>
<p>目标 ${t?.callsign ?? ev.targetId} · ${t?.brand} ${t?.model}</p>
<p>摘要 ${ev.summary}</p>
<h2>告警</h2>
<ul>${relatedAlarms.map((a) => `<li>${a.id} ${a.message} ${a.status}</li>`).join('')}</ul>
<h2>处置</h2>
<ul>${relatedActs.map((a) => `<li>${a.method} ${a.result} ${a.note}</li>`).join('')}</ul>
</body></html>`
    const blob = new Blob([html], { type: 'text/html' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `kewei-event-${ev.id}.html`
    a.click()
    URL.revokeObjectURL(url)
    log('导出', `事件报告 ${ev.id}`)
  }

  function updateSettings(patch: Partial<PlatformSettings>) {
    Object.assign(settings.value, patch)
    log('系统配置', `更新 ${Object.keys(patch).join(', ')}`)
  }

  function armAudio() {
    void unlockAudio()
  }

  function manualAlarm(targetId: string) {
    const t = targets.value.find((x) => x.id === targetId)
    if (!t) return
    const rule = rules.value[0]
    raiseAlarm(t, { ...rule, id: 'manual', name: '人工触发', level: 'danger' }, '操作员手动触发告警')
  }

  return {
    running,
    mapMode,
    layers,
    settings,
    fences,
    devices,
    deviceLogs,
    targets,
    models,
    whitelist,
    rules,
    alarms,
    events,
    actions,
    logs,
    hours,
    pulses,
    pendingHighRisk,
    latestAlert,
    strobeUntil,
    playback,
    users,
    currentUser,
    operatorName,
    liveTargets,
    openAlarms,
    handlingEvents,
    todayStats,
    selectedTargetId,
    selectedDeviceId,
    selectedAlarmId,
    selectedEventId,
    selectedTarget,
    selectedDevice,
    selectedAlarm,
    selectedEvent,
    start,
    toggleRunning,
    selectTarget,
    selectedDeviceSet: (id: string | null) => {
      selectedDeviceId.value = id
    },
    selectAlarm: (id: string | null) => {
      selectedAlarmId.value = id
      const a = alarms.value.find((x) => x.id === id)
      if (a) selectedTargetId.value = a.targetId
    },
    selectEvent: (id: string | null) => {
      selectedEventId.value = id
    },
    ackAlarm,
    markFalseAlarm,
    closeAlarm,
    dismissLatest,
    executeDisposal,
    confirmHighRisk,
    cancelHighRisk,
    updateDevice,
    setDeviceStatus,
    updateFence,
    updateRule,
    addRule,
    markTarget,
    batchMark,
    addWhitelist,
    toggleWhitelist,
    toggleModelBlacklist,
    startPlayback,
    stopPlayback,
    exportEventReport,
    updateSettings,
    armAudio,
    spawnTarget,
    injectRaid,
    manualAlarm,
    recommendMethod,
    recommendDevice,
    log,
  }
})
