function MessageBubble({ message, isSent, onImageClick, onReply }) {
  const side = isSent ? 'sent' : 'received'

  const handleContextMenu = (e) => {
    e.preventDefault()
    if (onReply) {
      onReply()
    }
  }

  if (message.type === 'file') {
    return (
      <div 
        className={`msg-bubble ${side}`} 
        style={{ padding: '8px 10px', cursor: 'pointer' }}
        onContextMenu={handleContextMenu}
        onDoubleClick={onReply}
      >
        <div className="file-bubble">
          <div className="file-icon-wrap">📎</div>
          <div className="file-meta">
            <div className="file-name">{message.fileName}</div>
            <div className="file-size">{message.fileSize}</div>
          </div>
          <span style={{ fontSize: 14, opacity: 0.7 }}>⬇</span>
        </div>
      </div>
    )
  }

  if (message.type === 'image') {
    return (
      <div 
        className={`msg-bubble ${side}`} 
        style={{ padding: '6px', cursor: 'pointer' }}
        onContextMenu={handleContextMenu}
        onDoubleClick={onReply}
      >
        <img 
          src={message.fileUrl} 
          alt="Shared" 
          className="msg-img" 
          onClick={() => onImageClick?.(message.fileUrl)} 
        />
        {message.text && <p style={{ marginTop: 6, fontSize: 14, padding: '0 4px' }}>{message.text}</p>}
      </div>
    )
  }

  return (
    <div 
      className={`msg-bubble ${side}`}
      onContextMenu={handleContextMenu}
      onDoubleClick={onReply}
      style={{ cursor: 'pointer', position: 'relative' }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <div style={{ flex: 1, wordBreak: 'break-word' }}>{message.text}</div>
        {isSent && (
          <div style={{ fontSize: 10, opacity: 0.7, whiteSpace: 'nowrap' }}>
            {message.read ? '✓✓' : (message.delivered ? '✓✓' : '✓')}
          </div>
        )}
      </div>
      
      {/* Tooltip for reply */}
      <div 
        style={{
          position: 'absolute',
          bottom: '100%',
          right: isSent ? 0 : 'auto',
          left: isSent ? 'auto' : 0,
          background: 'var(--bg-elevated)',
          fontSize: '10px',
          padding: '2px 6px',
          borderRadius: '4px',
          color: 'var(--text-muted)',
          opacity: 0,
          transition: 'opacity 0.2s',
          pointerEvents: 'none',
          whiteSpace: 'nowrap'
        }}
        className="msg-tooltip"
      >
        Double click or right click to reply
      </div>
    </div>
  )
}

export default MessageBubble