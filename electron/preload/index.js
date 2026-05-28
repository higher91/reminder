const { contextBridge, ipcRenderer } = require('electron')

// 通过contextBridge暴露安全的API给渲染进程
contextBridge.exposeInMainWorld('api', {
  // 计时器操作
  timer: {
    start: () => ipcRenderer.invoke('timer:start'),
    pause: () => ipcRenderer.invoke('timer:pause'),
    resume: () => ipcRenderer.invoke('timer:resume'),
    stop: () => ipcRenderer.invoke('timer:stop'),
    getState: () => ipcRenderer.invoke('timer:getState'),

    // 监听计时器tick
    onTick: (callback) => {
      ipcRenderer.on('timer:tick', (_event, data) => callback(data))
    },
    removeTickListener: () => {
      ipcRenderer.removeAllListeners('timer:tick')
    },

    // 监听久坐到期
    onSitExpired: (callback) => {
      ipcRenderer.on('timer:sitExpired', () => callback())
    },

    // 监听休息到期
    onBreakExpired: (callback) => {
      ipcRenderer.on('timer:breakExpired', () => callback())
    }
  },

  // 设置操作
  settings: {
    get: () => ipcRenderer.invoke('settings:get'),
    set: (settings) => ipcRenderer.invoke('settings:set', settings)
  }
})