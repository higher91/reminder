import { useCallback } from 'react'

// 提醒Hook - 使用Web Audio API播放提醒音效
export function useReminder() {
  // 使用Web Audio API播放提示音
  const playSound = useCallback((type = 'default') => {
    try {
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)()
      const oscillator = audioCtx.createOscillator()
      const gainNode = audioCtx.createGain()

      oscillator.connect(gainNode)
      gainNode.connect(audioCtx.destination)

      if (type === 'gentle') {
        // 轻柔音效：低频率，小音量
        oscillator.frequency.setValueAtTime(440, audioCtx.currentTime)
        oscillator.frequency.linearRampToValueAtTime(660, audioCtx.currentTime + 0.5)
        gainNode.gain.setValueAtTime(0.3, audioCtx.currentTime)
        gainNode.gain.linearRampToValueAtTime(0, audioCtx.currentTime + 1)
        oscillator.type = 'sine'
        oscillator.start(audioCtx.currentTime)
        oscillator.stop(audioCtx.currentTime + 1)
      } else {
        // 默认音效：三声提示音
        oscillator.type = 'sine'
        const times = [0, 0.2, 0.4]
        times.forEach((t) => {
          oscillator.frequency.setValueAtTime(800, audioCtx.currentTime + t)
          gainNode.gain.setValueAtTime(0.5, audioCtx.currentTime + t)
          gainNode.gain.linearRampToValueAtTime(0, audioCtx.currentTime + t + 0.15)
        })
        oscillator.start(audioCtx.currentTime)
        oscillator.stop(audioCtx.currentTime + 0.6)
      }
    } catch (e) {
      console.log('播放提醒音效失败:', e)
    }
  }, [])

  return { playSound }
}