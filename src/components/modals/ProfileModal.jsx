import { useState } from 'react'
import Modal from '../Modal'

const AVATARS = ['😊','🧑','👩','🧔','👱','🧕','👨‍💻','👩‍💻','🦸','🧙','🎭','🐱']
const COLORS  = ['#6C63FF','#FF6584','#22C55E','#F59E0B','#06B6D4','#8B5CF6','#EC4899','#EF4444']
const STATUSES = { Online:'#22C55E', Away:'#F59E0B', Busy:'#EF4444', Invisible:'#6B7280' }

function ProfileModal({ isOpen, onClose, profile, onSave }) {
  const [name,        setName]        = useState(profile.name)
  const [bio,         setBio]         = useState(profile.bio || '')
  const [avatar,      setAvatar]      = useState(profile.avatar)
  const [color,       setColor]       = useState(profile.avatarColor || '#6C63FF')
  const [status,      setStatus]      = useState(profile.status || 'Online')
  const [saved,       setSaved]       = useState(false)

  const handleSave = () => {
    if (!name.trim()) return
    onSave({ ...profile, name: name.trim(), bio, avatar, avatarColor: color, status })
    setSaved(true)
    setTimeout(() => { setSaved(false); onClose() }, 800)
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Edit Profile" width={500}>
      {/* Preview */}
      <div className="profile-preview">
        <div className="profile-av-big" style={{ background: color }}>{avatar}</div>
        <div className="profile-status-dot" style={{ background: STATUSES[status] }} />
        <div className="profile-name-preview">{name || 'Your Name'}</div>
        <div className="profile-bio-preview">{bio || 'No bio yet'}</div>
      </div>

      {/* Avatar */}
      <div className="modal-section">
        <div className="modal-section-label">Avatar</div>
        <div className="avatar-grid">
          {AVATARS.map(av => (
            <button key={av} className={`av-pick-btn ${avatar === av ? 'active' : ''}`} onClick={() => setAvatar(av)}>{av}</button>
          ))}
        </div>
      </div>

      {/* Color */}
      <div className="modal-section">
        <div className="modal-section-label">Avatar Color</div>
        <div className="color-row">
          {COLORS.map(c => (
            <button key={c} className={`color-swatch ${color === c ? 'active' : ''}`} style={{ background: c }} onClick={() => setColor(c)} />
          ))}
        </div>
      </div>

      {/* Name */}
      <div className="modal-section">
        <div className="modal-section-label">Display Name</div>
        <input className="modal-input" type="text" placeholder="Your name" value={name} onChange={e => setName(e.target.value)} maxLength={30} />
        <div className="input-count">{name.length}/30</div>
      </div>

      {/* Bio */}
      <div className="modal-section">
        <div className="modal-section-label">Bio</div>
        <textarea className="modal-input modal-textarea" placeholder="Tell people about yourself..." value={bio} onChange={e => setBio(e.target.value)} maxLength={120} rows={3} />
        <div className="input-count">{bio.length}/120</div>
      </div>

      {/* Status */}
      <div className="modal-section">
        <div className="modal-section-label">Status</div>
        <div className="status-options">
          {Object.entries(STATUSES).map(([s, c]) => (
            <button key={s} className={`status-opt ${status === s ? 'active' : ''}`} onClick={() => setStatus(s)}>
              <span className="status-opt-dot" style={{ background: c }} />{s}
            </button>
          ))}
        </div>
      </div>

      <div className="modal-actions">
        <button className="btn-modal-cancel" onClick={onClose}>Cancel</button>
        <button className="btn-modal-save" onClick={handleSave} disabled={!name.trim()}>{saved ? '✓ Saved!' : 'Save Changes'}</button>
      </div>
    </Modal>
  )
}
export default ProfileModal