import React, { useState } from 'react'
import { useTimer } from './hooks/useTimer'
import { useSettings } from './hooks/useSettings'
import { TimerState } from './constants'
import StatusBar from './components/StatusBar'
import TimerDisplay from './components/TimerDisplay'
import SettingsPanel from './components/SettingsPanel'
import BreakAdvice from './components/BreakAdvice'
import './App.css'

export default function App() {
  const { timerState, start, pause, resume, stop, isIdle, isSitting, isBreaking, isPaused } = useTimer()
  const { settings, updateSettings } = useSettings()
  const [showSettings, setShowSettings] = useState(false)

  const handleStart = () => {
    start()
  }

  const handlePause = () => {
    pause()
  }

  const handleResume = () => {
    resume()
  }

  const handleStop = () => {
    stop()
  }

  const handleSkipBreak = () => {
    stop()
    // 跳过休息后直接重新开始久坐计时
    start()
  }

  return (
    <div className="app">
      <div className="app-header">
        <h1 className="app-title">久坐提醒</h1>
        <button
          className="settings-toggle-btn"
          onClick={() => setShowSettings(!showSettings)}
          title="设置"
        >
          {showSettings ? '返回' : '设置'}
        </button>
      </div>

      {showSettings ? (
        <SettingsPanel
          settings={settings}
          updateSettings={updateSettings}
          onClose={() => setShowSettings(false)}
        />
      ) : (
        <div className="main-content">
          <StatusBar state={timerState.state} />

          {isBreaking ? (
            <BreakAdvice timerState={timerState} onStop={handleSkipBreak} />
          ) : (
            <TimerDisplay timerState={timerState} />
          )}

          <div className="controls">
            {isIdle && (
              <button className="btn btn-start" onClick={handleStart}>
                开始计时
              </button>
            )}

            {isSitting && (
              <>
                <button className="btn btn-pause" onClick={handlePause}>
                  暂停
                </button>
                <button className="btn btn-stop" onClick={handleStop}>
                  停止
                </button>
              </>
            )}

            {isPaused && (
              <>
                <button className="btn btn-resume" onClick={handleResume}>
                  继续
                </button>
                <button className="btn btn-stop" onClick={handleStop}>
                  停止
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  )
}