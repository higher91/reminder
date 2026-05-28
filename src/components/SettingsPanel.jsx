import React, { useState, useEffect } from 'react'
import { PRESET_SIT_DURATIONS, SOUND_TYPES } from '../constants'
import './SettingsPanel.css'

export default function SettingsPanel({ settings, updateSettings, onClose }) {
  const [localSettings, setLocalSettings] = useState(settings)
  const [customSitDuration, setCustomSitDuration] = useState('')
  const [customBreakDuration, setCustomBreakDuration] = useState(settings.breakDuration)

  useEffect(() => {
    setLocalSettings(settings)
    setCustomBreakDuration(settings.breakDuration)
  }, [settings])

  // 判断是否是自定义久坐时长
  const isCustomSitDuration = !PRESET_SIT_DURATIONS.includes(localSettings.sitDuration)

  const handleSitDurationChange = (value) => {
    if (value === 'custom') {
      setLocalSettings(prev => ({ ...prev, sitDuration: parseInt(customSitDuration) || 20 }))
    } else {
      setLocalSettings(prev => ({ ...prev, sitDuration: parseInt(value) }))
      setCustomSitDuration('')
    }
  }

  const handleCustomSitDurationInput = (e) => {
    const val = e.target.value
    setCustomSitDuration(val)
    if (val && parseInt(val) > 0) {
      setLocalSettings(prev => ({ ...prev, sitDuration: parseInt(val) }))
    }
  }

  const handleBreakDurationChange = (e) => {
    const val = parseInt(e.target.value)
    if (val > 0 && val <= 60) {
      setCustomBreakDuration(val)
      setLocalSettings(prev => ({ ...prev, breakDuration: val }))
    }
  }

  const handleReminderMethodChange = (method) => {
    setLocalSettings(prev => ({
      ...prev,
      reminderMethods: {
        ...prev.reminderMethods,
        [method]: !prev.reminderMethods[method]
      }
    }))
  }

  const handleSoundTypeChange = (e) => {
    setLocalSettings(prev => ({ ...prev, soundType: e.target.value }))
  }

  const handleAutoStartChange = (e) => {
    setLocalSettings(prev => ({ ...prev, autoStart: e.target.checked }))
  }

  const handleSave = async () => {
    await updateSettings(localSettings)
    onClose()
  }

  return (
    <div className="settings-panel">
      <div className="settings-header">
        <h3>设置</h3>
        <button className="close-btn" onClick={onClose}>x</button>
      </div>

      <div className="settings-section">
        <label className="section-title">久坐提醒阈值</label>
        <div className="duration-options">
          {PRESET_SIT_DURATIONS.map(d => (
            <button
              key={d}
              className={`duration-btn ${localSettings.sitDuration === d ? 'active' : ''}`}
              onClick={() => handleSitDurationChange(d.toString())}
            >
              {d} 分钟
            </button>
          ))}
          <button
            className={`duration-btn ${isCustomSitDuration ? 'active' : ''}`}
            onClick={() => handleSitDurationChange('custom')}
          >
            自定义
          </button>
        </div>
        {isCustomSitDuration && (
          <div className="custom-input">
            <input
              type="number"
              min="1"
              max="120"
              value={customSitDuration}
              onChange={handleCustomSitDurationInput}
              placeholder="输入分钟数 (1-120)"
            />
          </div>
        )}
      </div>

      <div className="settings-section">
        <label className="section-title">休息时长</label>
        <div className="break-duration-input">
          <input
            type="number"
            min="1"
            max="60"
            value={customBreakDuration}
            onChange={handleBreakDurationChange}
          />
          <span className="unit-label">分钟</span>
        </div>
      </div>

      <div className="settings-section">
        <label className="section-title">提醒方式</label>
        <div className="reminder-methods">
          <label className="checkbox-item">
            <input
              type="checkbox"
              checked={localSettings.reminderMethods.popup}
              onChange={() => handleReminderMethodChange('popup')}
            />
            <span>弹框通知</span>
          </label>
          <label className="checkbox-item">
            <input
              type="checkbox"
              checked={localSettings.reminderMethods.tray}
              onChange={() => handleReminderMethodChange('tray')}
            />
            <span>系统托盘提示</span>
          </label>
          <label className="checkbox-item">
            <input
              type="checkbox"
              checked={localSettings.reminderMethods.sound}
              onChange={() => handleReminderMethodChange('sound')}
            />
            <span>声音提醒</span>
          </label>
        </div>
      </div>

      <div className="settings-section">
        <label className="section-title">提醒音效</label>
        <div className="sound-type-select">
          {SOUND_TYPES.map(s => (
            <label key={s.value} className="radio-item">
              <input
                type="radio"
                name="soundType"
                value={s.value}
                checked={localSettings.soundType === s.value}
                onChange={handleSoundTypeChange}
              />
              <span>{s.label}</span>
            </label>
          ))}
        </div>
      </div>

      <div className="settings-section">
        <label className="checkbox-item">
          <input
            type="checkbox"
            checked={localSettings.autoStart}
            onChange={handleAutoStartChange}
          />
          <span>开机自启动</span>
        </label>
      </div>

      <button className="save-btn" onClick={handleSave}>保存设置</button>
    </div>
  )
}