import { useState, useRef, useEffect } from 'react'
import MessageBubble from './MessageBubble'
import TypingIndicator from './TypingIndicator'
import InputBox from './InputBox'
import OnlineBadge from './OnlineBadge'
import UserInfoPanel from './UserInfoPanel'

const now = () => new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
const fmtSize = (b) => b < 1024 ? b + ' B' : b < 1048576 ? (b/1024).toFixed(1) + ' KB' : (b/1048576).toFixed(1) + ' MB'

function ChatWindow({ 
  user, 
  messages, 
  onSend, 
  onTyping, 
  hasEarlier, 
  onLoadEarlier, 
  isTyping = false 
}) {
  const [text, setText] = useState('')
  const [showInfo, setShowInfo] = useState(false)
  const [lightbox, setLightbox] = useState(null)
  const [replyingTo, setReplyingTo] = useState(null)
  const [isSending, setIsSending] = useState(false)
  
  const bottomRef = useRef(null)
  const messagesEndRef = useRef(null)
  const typingTimeoutRef = useRef(null)
  const prevMessagesLengthRef = useRef(0)

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    if (messages.length > prevMessagesLengthRef.current) {
      scrollToBottom()
    }
    prevMessagesLengthRef.current = messages.length
  }, [messages])

  // Scroll to bottom when typing indicator appears
  useEffect(() => {
    if (isTyping) {
      scrollToBottom()
    }
  }, [isTyping])

  // Reset state when user changes
  useEffect(() => {
    setText('')
    setShowInfo(false)
    setReplyingTo(null)
    prevMessagesLengthRef.current = 0
    scrollToBottom()
  }, [user?.id])

  const scrollToBottom = () => {
    setTimeout(() => {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }, 100)
  }

  const handleTextChange = (value) => {
    setText(value)
    
    // Send typing indicator
    if (onTyping) {
      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current)
      onTyping(true)
      typingTimeoutRef.current = setTimeout(() => {
        onTyping(false)
      }, 1500)
    }
  }

  const handleSend = async () => {
    const trimmedText = text.trim()
    if (!trimmedText) return
    
    if (isSending) return
    setIsSending(true)
    
    const newMessage = {
      id: Date.now(),
      text: trimmedText,
      type: 'text',
      time: now(),
      sender: 'me',
      delivered: false,
      read: false,
      replyTo: replyingTo
    }
    
    // Send the message
    await onSend(newMessage)
    
    // Clear input and reply state
    setText('')
    setReplyingTo(null)
    
    // Stop typing indicator
    if (onTyping) {
      onTyping(false)
      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current)
    }
    
    setIsSending(false)
    
    // Scroll to bottom after sending
    setTimeout(scrollToBottom, 50)
  }

  const handleFileSelect = async (file) => {
    const isImage = file.type.startsWith('image/')
    const isPDF = file.type === 'application/pdf'
    const isDocument = file.type.includes('document') || file.name.endsWith('.doc') || file.name.endsWith('.docx')
    
    let filePreview = null
    if (isImage) {
      filePreview = URL.createObjectURL(file)
    }
    
    const newMessage = {
      id: Date.now(),
      type: isImage ? 'image' : 'file',
      fileUrl: filePreview,
      fileName: file.name,
      fileSize: fmtSize(file.size),
      time: now(),
      sender: 'me',
      delivered: false,
      read: false
    }
    
    await onSend(newMessage)
    scrollToBottom()
  }

  const handleReply = (message) => {
    setReplyingTo(message)
    // Focus the input box
    setTimeout(() => {
      const textarea = document.querySelector('.msg-textarea')
      if (textarea) textarea.focus()
    }, 100)
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    } else if (e.key === 'Escape' && replyingTo) {
      setReplyingTo(null)
    }
  }

  // Group messages by date
  const groupMessagesByDate = () => {
    const groups = []
    let currentDate = null
    let currentGroup = []
    
    messages.forEach((msg, index) => {
      const msgDate = new Date(msg.time)
      const dateKey = msgDate.toDateString()
      
      if (dateKey !== currentDate) {
        if (currentGroup.length > 0) {
          groups.push({ date: currentDate, messages: [...currentGroup] })
        }
        currentDate = dateKey
        currentGroup = [msg]
      } else {
        currentGroup.push(msg)
      }
    })
    
    if (currentGroup.length > 0) {
      groups.push({ date: currentDate, messages: currentGroup })
    }
    
    return groups
  }

  const formatDateHeader = (dateString) => {
    if (!dateString) return ''
    const date = new Date(dateString)
    const today = new Date()
    const yesterday = new Date(today)
    yesterday.setDate(yesterday.getDate() - 1)
    
    if (date.toDateString() === today.toDateString()) {
      return 'Today'
    } else if (date.toDateString() === yesterday.toDateString()) {
      return 'Yesterday'
    } else {
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    }
  }

  if (!user) {
    return (
      <div className="chat-window">
        <div className="chat-empty">
          <div className="chat-empty-icon">💬</div>
          <h3>Welcome to ChatFlow</h3>
          <p>Select a conversation from the sidebar to start chatting</p>
        </div>
      </div>
    )
  }

  const messageGroups = groupMessagesByDate()

  return (
    <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
      <div className="chat-window">
        {/* Header */}
        <div className="chat-header">
          <div className="chat-header-left">
            <div className="chat-avatar" style={{ position: 'relative' }}>
              <div 
                className="av-circle" 
                style={{ 
                  width: 44, 
                  height: 44, 
                  fontSize: 16, 
                  fontWeight: 700,
                  background: user.avatarColor || 'var(--primary)' 
                }}
              >
                {user.avatar}
              </div>
              <OnlineBadge isOnline={user.online} />
            </div>
            <div>
              <div className="chat-header-name">{user.name}</div>
              <div className={`chat-header-sub ${user.online ? 'is-online' : ''}`}>
                {user.type === 'group' 
                  ? `${user.members?.length || 0} members` 
                  : user.online 
                    ? '● Online' 
                    : 'Last seen recently'
                }
              </div>
            </div>
          </div>
          <div className="chat-header-right">
            <button className="icon-btn round" title="Voice Call" onClick={() => alert('Voice call feature coming soon!')}>
              📞
            </button>
            <button className="icon-btn round" title="Video Call" onClick={() => alert('Video call feature coming soon!')}>
              📹
            </button>
            <button 
              className={`icon-btn round ${showInfo ? 'active-icon' : ''}`} 
              title="Info" 
              onClick={() => setShowInfo(v => !v)}
            >
              ℹ️
            </button>
          </div>
        </div>

        {/* Messages Area */}
        <div className="messages-wrap" id="messages-container">
          {/* Load More Button */}
          {hasEarlier && (
            <div style={{ textAlign: 'center', padding: '12px', marginBottom: '8px' }}>
              <button 
                onClick={onLoadEarlier}
                style={{
                  background: 'var(--bg-elevated)',
                  border: '1px solid var(--border)',
                  borderRadius: '20px',
                  padding: '6px 16px',
                  fontSize: '12px',
                  color: 'var(--text-secondary)',
                  cursor: 'pointer',
                  transition: 'all 0.2s'
                }}
                onMouseEnter={(e) => {
                  e.target.style.background = 'var(--primary-light)'
                  e.target.style.color = 'var(--primary)'
                }}
                onMouseLeave={(e) => {
                  e.target.style.background = 'var(--bg-elevated)'
                  e.target.style.color = 'var(--text-secondary)'
                }}
              >
                📤 Load earlier messages
              </button>
            </div>
          )}

          {/* Messages Grouped by Date */}
          {messageGroups.map((group, groupIdx) => (
            <div key={groupIdx}>
              {/* Date Header */}
              <div className="date-chip">
                <span>{formatDateHeader(group.date)}</span>
              </div>
              
              {/* Messages in this date group */}
              {group.messages.map((msg, idx) => {
                const isSent = msg.sender === 'me'
                const isFirstInGroup = idx === 0 || group.messages[idx-1].sender !== msg.sender
                const isLastInGroup = idx === group.messages.length - 1 || group.messages[idx+1].sender !== msg.sender
                
                return (
                  <div 
                    key={msg.id} 
                    className={`msg-group ${isSent ? 'sent' : 'received'}`}
                    style={{ marginBottom: isLastInGroup ? '8px' : '2px' }}
                  >
                    {/* Sender name for group chats */}
                    {!isSent && msg.senderName && isFirstInGroup && user.type === 'group' && (
                      <div className="msg-sender-name" style={{ color: msg.senderColor || 'var(--primary)' }}>
                        {msg.senderName}
                      </div>
                    )}
                    
                    {/* Reply indicator */}
                    {msg.replyTo && (
                      <div 
                        className="reply-indicator"
                        style={{
                          fontSize: '11px',
                          color: 'var(--text-muted)',
                          marginBottom: '3px',
                          padding: '0 10px',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '6px'
                        }}
                      >
                        <span>↩️</span>
                        <span>Replying to: {msg.replyTo.text?.substring(0, 40)}</span>
                      </div>
                    )}
                    
                    {/* Message Bubble */}
                    <MessageBubble 
                      message={msg} 
                      isSent={isSent} 
                      onImageClick={setLightbox}
                      onReply={() => handleReply(msg)}
                    />
                    
                    {/* Message Meta (time and status) */}
                    <div className={`msg-meta ${isSent ? 'sent' : ''}`}>
                      <span>{msg.time}</span>
                      {isSent && (
                        <span className="tick" style={{ 
                          color: msg.read ? '#22C55E' : (msg.delivered ? '#6C63FF' : '#888'),
                          marginLeft: '4px'
                        }}>
                          {msg.read ? '✓✓ read' : (msg.delivered ? '✓✓ delivered' : '✓ sent')}
                        </span>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          ))}
          
          {/* Typing Indicator */}
          {isTyping && (
            <TypingIndicator name={user.name?.split(' ')[0] || user.name} />
          )}
          
          {/* Reply indicator in input area */}
          {replyingTo && (
            <div 
              style={{
                position: 'sticky',
                bottom: '80px',
                left: 0,
                right: 0,
                background: 'var(--bg-surface)',
                borderTop: '1px solid var(--border)',
                borderBottom: '1px solid var(--border)',
                padding: '8px 20px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                fontSize: '12px',
                color: 'var(--text-secondary)',
                zIndex: 10
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span>↩️ Replying to:</span>
                <span style={{ color: 'var(--text-primary)', maxWidth: '300px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {replyingTo.text?.substring(0, 50)}
                </span>
              </div>
              <button 
                onClick={() => setReplyingTo(null)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'var(--text-muted)',
                  cursor: 'pointer',
                  fontSize: '16px',
                  padding: '4px 8px'
                }}
              >
                ✕
              </button>
            </div>
          )}
          
          <div ref={bottomRef} />
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <InputBox 
          value={text} 
          onChange={handleTextChange}
          onSend={handleSend}
          onFileSelect={handleFileSelect}
          onKeyDown={handleKeyDown}
          placeholder={`Message ${user.name?.split(' ')[0] || user.name}...`}
          isSending={isSending}
        />
      </div>

      {/* Info Panel */}
      {showInfo && (
        <UserInfoPanel 
          user={user} 
          messages={messages} 
          onClose={() => setShowInfo(false)} 
          onStartCall={() => alert('Call feature coming soon!')}
        />
      )}

      {/* Lightbox for images */}
      {lightbox && (
        <div className="lightbox" onClick={() => setLightbox(null)}>
          <img src={lightbox} alt="Full size" />
          <button 
            onClick={() => setLightbox(null)}
            style={{
              position: 'absolute',
              top: '20px',
              right: '20px',
              background: 'rgba(0,0,0,0.5)',
              border: 'none',
              color: 'white',
              fontSize: '24px',
              cursor: 'pointer',
              width: '40px',
              height: '40px',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            ✕
          </button>
        </div>
      )}
    </div>
  )
}

export default ChatWindow