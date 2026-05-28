import React from 'react'
import { formatTime, STATE_COLORS, TimerState } from '../constants'
import './TimerDisplay.css'

export default function TimerDisplay({ timerState }) {
  const { state, remainingTime, progress } = timerState
  const color = STATE_COLORS[state] || '#78909c'

  // 圆环参数
  const size = 220
  const strokeWidth = 12
  const radius = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  const offset = circumference - progress * circumference

  // 圆心文字
  const timeDisplay = state === TimerState.IDLE ? '00:00' : formatTime(remainingTime)

  return (
    <div className="timer-display">
      <svg width={size} height={size} className="timer-ring">
        {/* 背景圆环 */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#e0e0e0"
          strokeWidth={strokeWidth}
        />
        {/* 进度圆环 */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
          className="progress-ring"
        />
      </svg>
      <div className="timer-text">
        <span className="time-display">{timeDisplay}</span>
      </div>
    </div>
  )
}