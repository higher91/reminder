// 常量定义

// 计时器状态枚举
export const TimerState = {
  IDLE: 'IDLE',
  SITTING: 'SITTING',
  BREAKING: 'BREAKING',
  PAUSED: 'PAUSED'
}

// 预设久坐阈值（分钟）
export const PRESET_SIT_DURATIONS = [20, 30, 60]

// 默认设置
export const DEFAULT_SETTINGS = {
  sitDuration: 30,
  breakDuration: 20,
  reminderMethods: {
    popup: true,
    tray: false,
    sound: true
  },
  soundType: 'default',
  autoStart: false
}

// 休息建议列表
export const BREAK_ADVICE_LIST = [
  '站起来走动几分钟，让血液循环起来',
  '去喝一杯水，保持身体水分充足',
  '做几个简单的拉伸动作，放松肩颈',
  '看看远处，让眼睛休息一下',
  '深呼吸几次，放松身心',
  '去窗边看看外面的风景',
  '做几个深蹲，活动一下腿部',
  '转转脖子，缓解颈部疲劳',
  '伸伸手臂，放松肩膀肌肉',
  '到走廊走走，活动全身',
  '闭眼休息一会儿，让眼睛充分放松',
  '轻轻按摩太阳穴，缓解头部疲劳'
]

// 音效类型
export const SOUND_TYPES = [
  { value: 'default', label: '默认音效' },
  { value: 'gentle', label: '轻柔音效' }
]

// 状态显示文案
export const STATE_LABELS = {
  IDLE: '未开始',
  SITTING: '久坐计时中',
  BREAKING: '休息时间',
  PAUSED: '已暂停'
}

// 状态对应的颜色
export const STATE_COLORS = {
  IDLE: '#78909c',
  SITTING: '#2196F3',
  BREAKING: '#FF9800',
  PAUSED: '#9E9E9E'
}

// 格式化时间（秒 → MM:SS）
export function formatTime(seconds) {
  if (seconds < 0) seconds = 0
  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
}

// 获取随机休息建议
export function getRandomAdvice() {
  return BREAK_ADVICE_LIST[Math.floor(Math.random() * BREAK_ADVICE_LIST.length)]
}