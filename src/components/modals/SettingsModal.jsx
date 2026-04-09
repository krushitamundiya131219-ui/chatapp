import { useState } from 'react'
import Modal from '../Modal'

const TABS = [
  { key:'notifications', icon:'🔔', label:'Notifications' },
  { key:'appearance',    icon:'🎨', label:'Appearance'    },
  { key:'privacy',       icon:'🔒', label:'Privacy'       },
  { key:'chat',          icon:'💬', label:'Chat'          },
  { key:'account',       icon:'👤', label:'Account'       },
]

const DEFAULTS = {
  msgNotifications:true, soundEnabled:true, desktopNotif:false, groupNotif:true,
  theme:'dark', fontSize:'medium', compactMode:false, showAvatars:true,
  readReceipts:true, onlineStatus:true, typingIndicator:true, lastSeen:'everyone',
  enterToSend:true, mediaAutoDownload:true, linkPreview:true, emojiSuggestions:true,
}

function Toggle({ checked, onChange }) {
  return (
    <button className={`toggle-btn ${checked ? 'on' : 'off'}`} onClick={() => onChange(!checked)}>
      <span className="toggle-knob" />
    </button>
  )
}

function Row({ label, desc, children }) {
  return (
    <div className="setting-row">
      <div className="setting-info">
        <div className="setting-label">{label}</div>
        {desc && <div className="setting-desc">{desc}</div>}
      </div>
      <div className="setting-control">{children}</div>
    </div>
  )
}

function SettingsModal({ isOpen, onClose, onLogout }) {
  const [tab,      setTab]      = useState('notifications')
  const [settings, setSettings] = useState(DEFAULTS)
  const [saved,    setSaved]    = useState(false)

  const set = (k, v) => setSettings(p => ({ ...p, [k]: v }))

  const handleSave = () => { setSaved(true); setTimeout(() => setSaved(false), 1500) }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Settings" width={620}>
      <div className="settings-layout">
        {/* Nav */}
        <div className="settings-nav">
          {TABS.map(t => (
            <button key={t.key} className={`settings-nav-item ${tab === t.key ? 'active' : ''}`} onClick={() => setTab(t.key)}>
              <span className="settings-nav-icon">{t.icon}</span><span>{t.label}</span>
            </button>
          ))}
          <div style={{ flex:1 }} />
          <button className="settings-danger-btn" onClick={onLogout}>🚪 Sign Out</button>
        </div>

        {/* Content */}
        <div className="settings-content">
          {tab === 'notifications' && (
            <div className="settings-section">
              <div className="settings-section-title">Notifications</div>
              <Row label="Message notifications" desc="Get notified for new messages"><Toggle checked={settings.msgNotifications} onChange={v=>set('msgNotifications',v)} /></Row>
              <Row label="Sound"                 desc="Play sound for new messages"><Toggle checked={settings.soundEnabled}      onChange={v=>set('soundEnabled',v)}      /></Row>
              <Row label="Desktop notifications" desc="Show browser notifications"><Toggle checked={settings.desktopNotif}      onChange={v=>set('desktopNotif',v)}      /></Row>
              <Row label="Group notifications"   desc="Notify me for group messages"><Toggle checked={settings.groupNotif}     onChange={v=>set('groupNotif',v)}        /></Row>
            </div>
          )}

          {tab === 'appearance' && (
            <div className="settings-section">
              <div className="settings-section-title">Appearance</div>
              <Row label="Theme">
                <div className="segmented">
                  {['dark','light','system'].map(t=>(
                    <button key={t} className={`seg-btn ${settings.theme===t?'active':''}`} onClick={()=>set('theme',t)}>
                      {t==='dark'?'🌙 Dark':t==='light'?'☀️ Light':'💻 System'}
                    </button>
                  ))}
                </div>
              </Row>
              <Row label="Font size">
                <div className="segmented">
                  {['small','medium','large'].map(s=>(
                    <button key={s} className={`seg-btn ${settings.fontSize===s?'active':''}`} onClick={()=>set('fontSize',s)}>
                      {s.charAt(0).toUpperCase()+s.slice(1)}
                    </button>
                  ))}
                </div>
              </Row>
              <Row label="Compact mode"  desc="Reduce message spacing"><Toggle checked={settings.compactMode}  onChange={v=>set('compactMode',v)}  /></Row>
              <Row label="Show avatars"  desc="Show profile pictures"> <Toggle checked={settings.showAvatars}  onChange={v=>set('showAvatars',v)}  /></Row>
            </div>
          )}

          {tab === 'privacy' && (
            <div className="settings-section">
              <div className="settings-section-title">Privacy</div>
              <Row label="Read receipts"    desc="Let others know you've read"><Toggle checked={settings.readReceipts}    onChange={v=>set('readReceipts',v)}    /></Row>
              <Row label="Online status"    desc="Show when you're online">    <Toggle checked={settings.onlineStatus}    onChange={v=>set('onlineStatus',v)}    /></Row>
              <Row label="Typing indicator" desc="Show when you're typing">    <Toggle checked={settings.typingIndicator} onChange={v=>set('typingIndicator',v)} /></Row>
              <Row label="Last seen">
                <select className="modal-select" value={settings.lastSeen} onChange={e=>set('lastSeen',e.target.value)}>
                  <option value="everyone">Everyone</option>
                  <option value="contacts">My Contacts</option>
                  <option value="nobody">Nobody</option>
                </select>
              </Row>
            </div>
          )}

          {tab === 'chat' && (
            <div className="settings-section">
              <div className="settings-section-title">Chat Settings</div>
              <Row label="Enter to send"       desc="Shift+Enter for new line"><Toggle checked={settings.enterToSend}       onChange={v=>set('enterToSend',v)}       /></Row>
              <Row label="Auto-download media" desc="Download images/files">   <Toggle checked={settings.mediaAutoDownload} onChange={v=>set('mediaAutoDownload',v)} /></Row>
              <Row label="Link preview"        desc="Show link previews">      <Toggle checked={settings.linkPreview}       onChange={v=>set('linkPreview',v)}       /></Row>
              <Row label="Emoji suggestions"   desc="Show emoji while typing"> <Toggle checked={settings.emojiSuggestions}  onChange={v=>set('emojiSuggestions',v)}  /></Row>
            </div>
          )}

          {tab === 'account' && (
            <div className="settings-section">
              <div className="settings-section-title">Account</div>
              <div className="account-info-card">
                <div className="account-info-row"><span className="account-info-label">Email</span><span className="account-info-value">krush@example.com</span></div>
                <div className="account-info-row"><span className="account-info-label">Member since</span><span className="account-info-value">January 2025</span></div>
                <div className="account-info-row"><span className="account-info-label">Plan</span><span className="account-info-value" style={{color:'#F59E0B'}}>⭐ Free</span></div>
              </div>
              <div className="danger-zone">
                <div className="danger-zone-title">⚠️ Danger Zone</div>
                <button className="btn-danger">Change Password</button>
                <button className="btn-danger" style={{marginTop:8}}>Delete Account</button>
              </div>
            </div>
          )}

          {tab !== 'account' && (
            <div className="settings-save-row">
              <button className="btn-modal-save" onClick={handleSave}>{saved ? '✓ Saved!' : 'Save Settings'}</button>
            </div>
          )}
        </div>
      </div>
    </Modal>
  )
}
export default SettingsModal