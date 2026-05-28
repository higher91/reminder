import { useState, useEffect, useCallback } from 'react'
import { TimerState } from '../constants'

export function useTimer() {
  const [timerState, setTimerState] = useState({
    state: TimerState.IDLE,
    remainingTime: 0,
    elapsedTime: 0,
    totalDuration: 0,
    progress: 0
  })

  useEffect(() => {
    // 监听主进程推送的计时数据
    window.api.timer.onTick((data) => {
      setTimerState(data)
    })

    // 监听久坐到期
    window.api.timer.onSitExpired(() => {
      // 久坐到期后会自动进入BREAKING状态，由主进程处理
    })

    // 监听休息到期
    window.api.timer.onBreakExpired(() => {
      // 休息到期后会自动重新进入SITTING状态，由主进程处理
    })

    // 初始获取状态
    window.api.timer.getState().then((state) => {
      if (state) setTimerState(state)
    })

    return () => {
      window.api.timer.removeTickListener()
    }
  }, [])

  const start = useCallback(async () => {
    const state = await window.api.timer.start()
    setTimerState(state)
  }, [])

  const pause = useCallback(async () => {
    const state = await window.api.timer.pause()
    setTimerState(state)
  }, [])

  const resume = useCallback(async () => {
    const state = await window.api.timer.resume()
    setTimerState(state)
  }, [])

  const stop = useCallback(async () => {
    const state = await window.api.timer.stop()
    setTimerState(state)
  }, [])

  return {
    timerState,
    start,
    pause,
    resume,
    stop,
    isIdle: timerState.state === TimerState.IDLE,
    isSitting: timerState.state === TimerState.SITTING,
    isBreaking: timerState.state === TimerState.BREAKING,
    isPaused: timerState.state === TimerState.PAUSED,
    isRunning: timerState.state === TimerState.SITTING || timerState.state === TimerState.BREAKING
  }
}