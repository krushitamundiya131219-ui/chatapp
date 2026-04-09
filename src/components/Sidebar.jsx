import OnlineBadge from './OnlineBadge'
import { CURRENT_USER } from '../data/demo'

function Sidebar({ users, activeUser, onSelectUser, search, onSearch, tab, onTabChange,
  onLogout, onOpenProfile, onOpenSettings, onNewChat, onNewGroup }) {

  const filtered = users
    .filter(u => u.name.toLowerCase().includes(search.toLowerCase()))
    .filter(u => tab === 'all' ? true : u.type === tab.replace('groups','group').replace('dm','dm'))

  return (
    <div className="sidebar">
      {/* Header */}
      <div className="sb-header">
        <div className="sb-brand">
          <div className="sb-brand-icon">💬</div>
          <span className="sb-brand-name">ChatFlow</span>
        </div>
        <div className="sb-header-btns">
          <button className="icon-btn" title="New Chat"  onClick={onNewChat}>✏️</button>
          <button className="icon-btn" title="New Group" onClick={onNewGroup}>👥</button>
        </div>
      </div>

      {/* Search */}
      <div className="sb-search">
        <div className="sb-search-wrap">
          <span className="sb-search-icon">🔍</span>
          <input className="sb-search-input" type="text" placeholder="Search conversations..." value={search} onChange={e => onSearch(e.target.value)} />
        </div>
      </div>

      {/* Tabs */}
      <div className="sb-tabs">
        {[{key:'all',label:'All'},{key:'dm',label:'Direct'},{key:'groups',label:'Groups'}].map(t => (
          <button key={t.key} className={`sb-tab ${tab === t.key ? 'active' : ''}`} onClick={() => onTabChange(t.key)}>{t.label}</button>
        ))}
      </div>

      {/* List */}
      <div className="sb-list">
        {filtered.length === 0
          ? <div style={{padding:'2rem 1rem',textAlign:'center',color:'var(--text-muted)',fontSize:13}}>No conversations found</div>
          : filtered.map(user => (
            <div key={user.id} className={`chat-row ${activeUser?.id === user.id ? 'active' : ''}`} onClick={() => onSelectUser(user)}>
              <div className="chat-avatar">
                <div className="av-circle" style={{background: user.avatarColor || 'var(--primary)'}}>{user.avatar}</div>
                <OnlineBadge isOnline={user.online} />
              </div>
              <div className="chat-row-info">
                <div className="chat-row-top">
                  <span className="chat-row-name">{user.name}</span>
                  <span className="chat-row-time">{user.time}</span>
                </div>
                <div className="chat-row-bottom">
                  <span className="chat-row-preview">{user.lastMessage}</span>
                  {user.unread > 0 && <span className="unread-pill">{user.unread}</span>}
                </div>
              </div>
            </div>
          ))
        }
      </div>

      {/* Footer */}
      <div className="sb-footer">
        <button className="sb-profile-btn" onClick={onOpenProfile} title="Edit profile">
          <div className="sb-my-av">{CURRENT_USER.avatar}</div>
          <div className="sb-my-info">
            <div className="sb-my-name">{CURRENT_USER.name}</div>
            <div className="sb-my-status">Online</div>
          </div>
        </button>
        <button className="icon-btn" title="Settings" onClick={onOpenSettings}>⚙️</button>
      </div>
    </div>
  )
}
export default Sidebar