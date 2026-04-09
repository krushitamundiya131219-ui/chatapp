import { useState } from 'react'
import Modal from '../Modal'
import { DEMO_USERS } from '../../data/demo'

function NewChatModal({ isOpen, onClose, onStartChat, existingIds = [] }) {
  const [search, setSearch] = useState('')

  const available = DEMO_USERS.filter(u =>
    u.type === 'dm' &&
    !existingIds.includes(u.id) &&
    u.name.toLowerCase().includes(search.toLowerCase())
  )

  const handleSelect = (user) => {
    onStartChat(user)
    onClose()
    setSearch('')
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="New Chat" width={420}>
      <div className="modal-search-wrap">
        <span className="modal-search-icon">🔍</span>
        <input
          className="modal-search-input"
          type="text"
          placeholder="Search people..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          autoFocus
        />
      </div>

      <div className="modal-user-list">
        {available.length === 0
          ? <div className="modal-empty">No users found</div>
          : available.map(user => (
            <button key={user.id} className="modal-user-row" onClick={() => handleSelect(user)}>
              <div className="modal-user-av" style={{ background: user.avatarColor }}>{user.avatar}</div>
              <div className="modal-user-info">
                <div className="modal-user-name">{user.name}</div>
                <div className="modal-user-sub">
                  <span className="modal-online-dot" style={{ background: user.online ? '#22C55E' : '#6B7280' }} />
                  {user.online ? 'Online' : 'Offline'}
                </div>
              </div>
              <span className="modal-user-arrow">→</span>
            </button>
          ))
        }
      </div>
    </Modal>
  )
}

export default NewChatModal