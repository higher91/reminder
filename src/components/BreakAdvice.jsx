import React, { useState, useEffect } from 'react'
import { formatTime, getRandomAdvice, TimerState } from '../constants'
import './BreakAdvice.css'

export default function BreakAdvice({ timerState, onStop }) {
  const [advice, setAdvice] = useState('')

  useEffect(() => {
    if (timerState.state === TimerState.BREAKING) {
      setAdvice(getRandomAdvice())
    }
  }, [timerState.state])

  if (timerState.state !== TimerState.BREAKING) {
    return null
  }

  return (
    <div className="break-advice">
      <div className="break-card">
        <div className="break-icon">~</div>
        <div className="break-title">休息时间</div>
        <div className="break-timer">{formatTime(timerState.remainingTime)}</div>
        <div className="break-advice-text">{advice}</div>
        <div className="break-tip">休息结束后将自动重新开始计时</div>
        <button className="skip-btn" onClick={onStop}>
          跳过休息
        </button>
      </div>
    </div>
  )
}