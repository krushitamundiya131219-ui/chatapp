import { useState } from 'react'
import Modal from '../Modal'
import { DEMO_USERS } from '../../data/demo'

const GROUP_ICONS = ['👥','🎓','💻','🎮','🏋️','🎵','📚','🚀','🎯','🍕']

function NewGroupModal({ isOpen, onClose, onCreateGroup }) {
  const [groupName, setGroupName] = useState('')
  const [icon,      setIcon]      = useState('👥')
  const [selected,  setSelected]  = useState([])
  const [search,    setSearch]    = useState('')

  const dmUsers = DEMO_USERS.filter(u => u.type === 'dm')
  const filtered = dmUsers.filter(u => u.name.toLowerCase().includes(search.toLowerCase()))

  const toggleUser = (id) =>
    setSelected(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id])

  const handleCreate = () => {
    if (!groupName.trim() || selected.length < 1) return
    const members = dmUsers.filter(u => selected.includes(u.id))
    onCreateGroup({ name: groupName.trim(), icon, members: [...members.map(m => m.name), 'You'] })
    setGroupName(''); setIcon('👥'); setSelected([]); setSearch('')
    onClose()
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Create Group" width={460}>

      {/* Icon picker */}
      <div className="modal-section">
        <div className="modal-section-label">Group Icon</div>
        <div className="avatar-grid">
          {GROUP_ICONS.map(ic => (
            <button key={ic} className={`av-pick-btn ${icon === ic ? 'active' : ''}`} onClick={() => setIcon(ic)}>{ic}</button>
          ))}
        </div>
      </div>

      {/* Name */}
      <div className="modal-section">
        <div className="modal-section-label">Group Name</div>
        <input className="modal-input" type="text" placeholder="Enter group name..." value={groupName} onChange={e => setGroupName(e.target.value)} maxLength={40} autoFocus />
      </div>

      {/* Members */}
      <div className="modal-section">
        <div className="modal-section-label">
          Add Members
          {selected.length > 0 && <span className="modal-badge">{selected.length} selected</span>}
        </div>
        <div className="modal-search-wrap" style={{ marginBottom: 10 }}>
          <span className="modal-search-icon">🔍</span>
          <input className="modal-search-input" placeholder="Search people..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <div className="modal-user-list" style={{ maxHeight: 200 }}>
          {filtered.map(user => (
            <button key={user.id} className={`modal-user-row ${selected.includes(user.id) ? 'selected' : ''}`} onClick={() => toggleUser(user.id)}>
              <div className="modal-user-av" style={{ background: user.avatarColor }}>{user.avatar}</div>
              <div className="modal-user-info">
                <div className="modal-user-name">{user.name}</div>
                <div className="modal-user-sub">
                  <span className="modal-online-dot" style={{ background: user.online ? '#22C55E' : '#6B7280' }} />
                  {user.online ? 'Online' : 'Offline'}
                </div>
              </div>
              <span className="modal-check">{selected.includes(user.id) ? '✓' : ''}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="modal-actions">
        <button className="btn-modal-cancel" onClick={onClose}>Cancel</button>
        <button className="btn-modal-save" onClick={handleCreate} disabled={!groupName.trim() || selected.length < 1}>
          Create Group ({selected.length})
        </button>
      </div>

    </Modal>
  )
}

export default NewGroupModal