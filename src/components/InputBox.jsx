import { useRef } from 'react'

function InputBox({ value, onChange, onSend, onFileSelect, onKeyDown, placeholder, isSending }) {
  const fileRef = useRef(null)
  const textareaRef = useRef(null)

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      onSend()
    }
    onKeyDown?.(e)
  }

  const handleChange = (e) => {
    const el = e.target
    el.style.height = 'auto'
    el.style.height = Math.min(el.scrollHeight, 120) + 'px'
    onChange(e.target.value)
  }

  const handleFile = (e) => {
    const file = e.target.files[0]
    if (file) {
      onFileSelect(file)
      e.target.value = ''
    }
  }

  const handleEmoji = () => {
    // Simple emoji picker for demo
    const emojis = ['😊', '😂', '❤️', '👍', '🎉', '🔥', '✨', '💯']
    const randomEmoji = emojis[Math.floor(Math.random() * emojis.length)]
    onChange(value + randomEmoji)
    textareaRef.current?.focus()
  }

  return (
    <div className="input-area">
      <div className="input-left-actions">
        <button 
          className="attach-btn" 
          onClick={() => fileRef.current?.click()} 
          title="Attach file"
          type="button"
        >
          📎
        </button>
        <input 
          type="file" 
          ref={fileRef} 
          onChange={handleFile} 
          style={{ display: 'none' }} 
          accept="image/*,.pdf,.doc,.docx,.txt,.zip"
        />
      </div>
      
      <div className="input-box-wrap">
        <textarea
          ref={textareaRef}
          className="msg-textarea"
          placeholder={placeholder || 'Type a message...'}
          value={value}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          rows={1}
          disabled={isSending}
        />
        <button 
          className="emoji-btn" 
          title="Add emoji" 
          onClick={handleEmoji}
          type="button"
        >
          😊
        </button>
      </div>
      
      <button 
        className="send-btn" 
        onClick={onSend} 
        disabled={!value.trim() || isSending}
        title="Send message (Enter)"
        type="button"
      >
        {isSending ? '⏳' : '➤'}
      </button>
    </div>
  )
}

export default InputBox