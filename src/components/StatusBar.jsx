import React from 'react'
import { STATE_LABELS, STATE_COLORS } from '../constants'
import './StatusBar.css'

export default function StatusBar({ state }) {
  const label = STATE_LABELS[state] || '未知'
  const color = STATE_COLORS[state] || '#78909c'

  return (
    <div className="status-bar">
      <div className="status-badge" style={{ backgroundColor: color }}>
        {label}
      </div>
    </div>
  )
}