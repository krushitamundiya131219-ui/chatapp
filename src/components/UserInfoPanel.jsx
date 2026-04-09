function UserInfoPanel({ user, messages, onClose }) {
  if (!user) return null
  const sharedFiles  = messages.filter(m => m.type === 'file')
  const sharedImages = messages.filter(m => m.type === 'image')

  return (
    <div className="info-panel">
      <div className="info-panel-header">
        <span className="info-panel-title">{user.type === 'group' ? 'Group Info' : 'Contact Info'}</span>
        <button className="icon-btn" onClick={onClose}>✕</button>
      </div>

      <div className="info-profile">
        <div className="info-av" style={{ background: user.avatarColor }}>{user.avatar}</div>
        <div className="info-name">{user.name}</div>
        <div className="info-status" style={{ color: user.online ? '#22C55E' : 'var(--text-muted)' }}>
          {user.type === 'group' ? `${user.members?.length || 0} members` : user.online ? '● Online' : 'Last seen recently'}
        </div>
        <div className="info-actions">
          {[{icon:'📞',label:'Call'},{icon:'📹',label:'Video'},{icon:'🔍',label:'Search'},{icon:'🔕',label:'Mute'}].map(a => (
            <button key={a.label} className="info-action-btn">
              <span className="info-action-icon">{a.icon}</span>
              <span className="info-action-label">{a.label}</span>
            </button>
          ))}
        </div>
      </div>

      {user.type === 'group' && user.members && (
        <div className="info-section">
          <div className="info-section-title">Members ({user.members.length})</div>
          <div className="info-members">
            {user.members.map((m, i) => (
              <div key={i} className="info-member-row">
                <div className="info-member-av" style={{ background: ['#6C63FF','#FF6584','#22C55E','#F59E0B'][i%4] }}>{m.charAt(0)}</div>
                <span className="info-member-name">{m}</span>
                {m === 'You' && <span className="info-you-badge">You</span>}
              </div>
            ))}
          </div>
        </div>
      )}

      {sharedImages.length > 0 && (
        <div className="info-section">
          <div className="info-section-title">Shared Media ({sharedImages.length})</div>
          <div className="info-media-grid">
            {sharedImages.slice(0,6).map(img => <img key={img.id} src={img.fileUrl} alt="shared" className="info-media-thumb" />)}
          </div>
        </div>
      )}

      {sharedFiles.length > 0 && (
        <div className="info-section">
          <div className="info-section-title">Shared Files ({sharedFiles.length})</div>
          <div className="info-files">
            {sharedFiles.map(f => (
              <div key={f.id} className="info-file-row">
                <span className="info-file-icon">📎</span>
                <div className="info-file-meta">
                  <div className="info-file-name">{f.fileName}</div>
                  <div className="info-file-size">{f.fileSize}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="info-section">
        <div className="info-section-title">Options</div>
        <div className="info-options">
          {[
            {icon:'🔕', label:'Mute Notifications'},
            {icon:'📌', label:'Pin Conversation'},
            {icon:'🗑️', label:'Clear Chat', danger:true},
            {icon:'🚫', label: user.type === 'group' ? 'Leave Group' : 'Block User', danger:true},
          ].map(opt => (
            <button key={opt.label} className={`info-option-btn ${opt.danger ? 'danger' : ''}`}>
              <span>{opt.icon}</span><span>{opt.label}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
export default UserInfoPanel