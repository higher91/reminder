// Electron 主进程入口 - 合并所有模块避免dev模式打包问题

const { app, ipcMain, BrowserWindow, Tray, Menu, nativeImage, shell } = require('electron')
const path = require('path')
const fs = require('fs')
const Store = require('electron-store')

// ==================== 设置存储模块 ====================
const store = new Store({
  name: 'settings',
  defaults: {
    sitDuration: 30,
    breakDuration: 20,
    reminderMethods: { popup: true, tray: false, sound: true },
    soundType: 'default',
    autoStart: false
  }
})

function getSettings() {
  return store.store
}

function setSettings(settings) {
  Object.keys(settings).forEach(key => {
    store.set(key, settings[key])
  })
  return store.store
}

// ==================== 计时器状态 ====================
const TimerState = {
  IDLE: 'IDLE',
  SITTING: 'SITTING',
  BREAKING: 'BREAKING',
  PAUSED: 'PAUSED'
}

// ==================== 计时器管理器 ====================
class TimerManager {
  constructor() {
    this.state = TimerState.IDLE
    this.sitDuration = 30 * 60
    this.breakDuration = 20 * 60
    this.remainingTime = 0
    this.elapsedTime = 0
    this.intervalId = null
    this.pausedFromState = null
    this.mainWindow = null
    this.onSitExpired = null
    this.onBreakExpired = null
  }

  setMainWindow(win) { this.mainWindow = win }
  setCallbacks(onSitExpired, onBreakExpired) {
    this.onSitExpired = onSitExpired
    this.onBreakExpired = onBreakExpired
  }

  loadSettings() {
    const settings = getSettings()
    this.sitDuration = settings.sitDuration * 60
    this.breakDuration = settings.breakDuration * 60
  }

  start() {
    this.loadSettings()
    this.state = TimerState.SITTING
    this.remainingTime = this.sitDuration
    this.elapsedTime = 0
    this.startTicking()
  }

  startBreak() {
    this.loadSettings()
    this.state = TimerState.BREAKING
    this.remainingTime = this.breakDuration
    this.elapsedTime = 0
    this.startTicking()
  }

  pause() {
    this.pausedFromState = this.state
    this.state = TimerState.PAUSED
    this.stopTicking()
    this.emitTick()
  }

  resume() {
    this.state = this.pausedFromState
    this.pausedFromState = null
    this.startTicking()
  }

  stop() {
    this.state = TimerState.IDLE
    this.remainingTime = 0
    this.elapsedTime = 0
    this.pausedFromState = null
    this.stopTicking()
    this.emitTick()
  }

  startTicking() {
    if (this.intervalId) clearInterval(this.intervalId)
    this.intervalId = setInterval(() => {
      this.remainingTime--
      this.elapsedTime++
      this.emitTick()
      if (this.remainingTime <= 0) {
        this.stopTicking()
        this.onExpired()
      }
    }, 1000)
  }

  stopTicking() {
    if (this.intervalId) {
      clearInterval(this.intervalId)
      this.intervalId = null
    }
  }

  onExpired() {
    if (this.state === TimerState.SITTING) {
      if (this.onSitExpired) this.onSitExpired()
    } else if (this.state === TimerState.BREAKING) {
      if (this.onBreakExpired) this.onBreakExpired()
    }
  }

  emitTick() {
    if (this.mainWindow && !this.mainWindow.isDestroyed()) {
      const totalDuration = this.state === TimerState.SITTING
        ? this.sitDuration
        : this.state === TimerState.BREAKING
          ? this.breakDuration
          : this.sitDuration
      const progress = totalDuration > 0 ? this.elapsedTime / totalDuration : 0
      this.mainWindow.webContents.send('timer:tick', {
        state: this.state,
        remainingTime: this.remainingTime,
        elapsedTime: this.elapsedTime,
        totalDuration,
        progress: Math.min(progress, 1)
      })
    }
  }

  getState() {
    const totalDuration = this.state === TimerState.SITTING
      ? this.sitDuration
      : this.state === TimerState.BREAKING
        ? this.breakDuration
        : this.sitDuration
    const progress = totalDuration > 0 ? this.elapsedTime / totalDuration : 0
    return {
      state: this.state,
      remainingTime: this.remainingTime,
      elapsedTime: this.elapsedTime,
      totalDuration,
      progress: Math.min(progress, 1)
    }
  }
}

// ==================== 窗口管理 ====================
let mainWindow = null
let appIsQuitting = false

function getAppIcon() {
  const iconPath = path.join(__dirname, '../../resources/icon.ico')
  if (fs.existsSync(iconPath)) {
    return iconPath
  }
  const svgIcon = `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32">
    <circle cx="16" cy="16" r="15" fill="#2196F3" stroke="white" stroke-width="1"/>
    <text x="16" y="20" text-anchor="middle" fill="white" font-size="16" font-weight="bold">R</text>
  </svg>`
  return nativeImage.createFromBuffer(Buffer.from(svgIcon))
}

function createMainWindow() {
  mainWindow = new BrowserWindow({
    width: 420,
    height: 540,
    resizable: false,
    frame: true,
    title: '久坐提醒',
    icon: getAppIcon(),
    webPreferences: {
      preload: path.join(__dirname, '../preload/index.js'),
      sandbox: false,
      contextIsolation: true
    }
  })

  if (process.env.ELECTRON_RENDERER_URL) {
    mainWindow.loadURL(process.env.ELECTRON_RENDERER_URL)
  } else {
    mainWindow.loadFile(path.join(__dirname, '../../out/renderer/index.html'))
  }

  mainWindow.on('close', (event) => {
    if (!appIsQuitting) {
      event.preventDefault()
      mainWindow.hide()
    }
  })

  return mainWindow
}

function setAppQuitting(val) { appIsQuitting = val }
function getMainWindow() { return mainWindow }
function showMainWindow() {
  if (mainWindow) {
    mainWindow.show()
    mainWindow.focus()
  }
}

// ==================== 休息建议 ====================
const breakAdviceList = [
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

function getRandomAdvice() {
  return breakAdviceList[Math.floor(Math.random() * breakAdviceList.length)]
}

// ==================== 提醒管理 ====================
let reminderWindow = null

function createReminderWindow() {
  if (reminderWindow && !reminderWindow.isDestroyed()) {
    reminderWindow.show()
    reminderWindow.focus()
    return reminderWindow
  }

  const advice = getRandomAdvice()
  const html = `<!DOCTYPE html><html><head><meta charset="UTF-8"><style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: "Microsoft YaHei", sans-serif; background: transparent; display: flex; justify-content: center; align-items: center; height: 100vh; overflow: hidden; }
    .card { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); border-radius: 16px; padding: 30px; width: 320px; color: white; text-align: center; box-shadow: 0 10px 40px rgba(0,0,0,0.3); }
    .title { font-size: 22px; font-weight: bold; margin-bottom: 16px; }
    .advice { font-size: 14px; line-height: 1.6; margin-bottom: 20px; opacity: 0.9; }
    .btn { background: rgba(255,255,255,0.2); border: 1px solid rgba(255,255,255,0.4); color: white; padding: 8px 24px; border-radius: 8px; cursor: pointer; font-size: 14px; }
    .btn:hover { background: rgba(255,255,255,0.35); }
  </style></head><body><div class="card"><div class="title">久坐提醒</div><div class="advice">${advice}</div><button class="btn" onclick="window.close()">我知道了</button></div></body></html>`

  reminderWindow = new BrowserWindow({
    width: 360,
    height: 260,
    resizable: false,
    frame: false,
    alwaysOnTop: true,
    skipTaskbar: true,
    transparent: true,
    webPreferences: { sandbox: true, contextIsolation: true }
  })

  reminderWindow.loadURL(`data:text/html;charset=utf-8,${encodeURIComponent(html)}`)
  reminderWindow.on('closed', () => { reminderWindow = null })

  setTimeout(() => {
    if (reminderWindow && !reminderWindow.isDestroyed()) {
      reminderWindow.close()
    }
  }, 5000)

  return reminderWindow
}

function executeReminder(tray) {
  const settings = getSettings()
  const methods = settings.reminderMethods

  if (methods.popup) createReminderWindow()
  if (methods.tray && tray) {
    tray.displayBalloon({
      title: '久坐提醒',
      content: getRandomAdvice(),
      iconType: 'warning'
    })
  }
  if (methods.sound) shell.beep()
}

// ==================== 系统托盘 ====================
let tray = null

function createTrayIcon(state) {
  const size = 16
  let color = '#4CAF50'
  if (state === TimerState.SITTING) color = '#2196F3'
  else if (state === TimerState.BREAKING) color = '#FF9800'
  else if (state === TimerState.PAUSED) color = '#9E9E9E'

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
    <circle cx="${size/2}" cy="${size/2}" r="${size/2 - 1}" fill="${color}" stroke="white" stroke-width="1"/>
  </svg>`

  return nativeImage.createFromDataURL(`data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`)
}

function createTray(timerManager) {
  const icon = createTrayIcon(TimerState.IDLE)
  tray = new Tray(icon)
  tray.setToolTip('久坐提醒')

  const contextMenu = Menu.buildFromTemplate([
    { label: '显示主窗口', click: () => showMainWindow() },
    { label: '开始计时', click: () => { timerManager.start(); updateTrayIcon(timerManager.state); updateTrayMenu(timerManager) } },
    { type: 'separator' },
    { label: '退出', click: () => { setAppQuitting(true); app.quit() } }
  ])

  tray.setContextMenu(contextMenu)
  tray.on('double-click', () => showMainWindow())
  return tray
}

function updateTrayIcon(state) {
  if (tray) tray.setImage(createTrayIcon(state))
}

function updateTrayMenu(timerManager) {
  if (!tray) return
  const isRunning = timerManager.state === TimerState.SITTING || timerManager.state === TimerState.BREAKING
  const isPaused = timerManager.state === TimerState.PAUSED
  const isIdle = timerManager.state === TimerState.IDLE

  const contextMenu = Menu.buildFromTemplate([
    { label: '显示主窗口', click: () => showMainWindow() },
    { label: isIdle ? '开始计时' : '重新开始', enabled: isIdle || isRunning || isPaused,
      click: () => { timerManager.start(); updateTrayIcon(timerManager.state); updateTrayMenu(timerManager) } },
    { label: '暂停', enabled: isRunning,
      click: () => { timerManager.pause(); updateTrayIcon(timerManager.state); updateTrayMenu(timerManager) } },
    { label: '继续', enabled: isPaused,
      click: () => { timerManager.resume(); updateTrayIcon(timerManager.state); updateTrayMenu(timerManager) } },
    { label: '停止', enabled: isRunning || isPaused,
      click: () => { timerManager.stop(); updateTrayIcon(timerManager.state); updateTrayMenu(timerManager) } },
    { type: 'separator' },
    { label: '退出', click: () => { setAppQuitting(true); app.quit() } }
  ])

  tray.setContextMenu(contextMenu)
}

// ==================== 主应用启动 ====================
const timerManager = new TimerManager()

if (!app.requestSingleInstanceLock()) {
  app.quit()
} else {
  app.on('second-instance', () => showMainWindow())
}

app.whenReady().then(() => {
  const win = createMainWindow()
  timerManager.setMainWindow(win)
  tray = createTray(timerManager)

  timerManager.setCallbacks(
    // 久坐到期
    () => {
      executeReminder(tray)
      showMainWindow()
      win.webContents.send('timer:sitExpired')
      updateTrayIcon(TimerState.BREAKING)
      timerManager.startBreak()
      updateTrayMenu(timerManager)
    },
    // 休息到期
    () => {
      win.webContents.send('timer:breakExpired')
      updateTrayIcon(TimerState.SITTING)
      timerManager.start()
      updateTrayMenu(timerManager)
    }
  )

  // IPC处理
  ipcMain.handle('timer:start', () => {
    timerManager.start(); updateTrayIcon(timerManager.state); updateTrayMenu(timerManager); return timerManager.getState()
  })
  ipcMain.handle('timer:pause', () => {
    timerManager.pause(); updateTrayIcon(timerManager.state); updateTrayMenu(timerManager); return timerManager.getState()
  })
  ipcMain.handle('timer:resume', () => {
    timerManager.resume(); updateTrayIcon(timerManager.state); updateTrayMenu(timerManager); return timerManager.getState()
  })
  ipcMain.handle('timer:stop', () => {
    timerManager.stop(); updateTrayIcon(timerManager.state); updateTrayMenu(timerManager); return timerManager.getState()
  })
  ipcMain.handle('timer:getState', () => timerManager.getState())
  ipcMain.handle('settings:get', () => getSettings())
  ipcMain.handle('settings:set', (event, settings) => {
    const result = setSettings(settings)
    if (timerManager.state !== TimerState.IDLE) timerManager.loadSettings()
    return result
  })
})

app.on('before-quit', () => { setAppQuitting(true); timerManager.stopTicking() })
app.on('window-all-closed', () => {})
app.on('activate', () => showMainWindow())