function TypingIndicator({ name }) {
  return (
    <div className="typing-row">
      <div className="typing-bubble-wrap">
        <div className="t-dot" /><div className="t-dot" /><div className="t-dot" />
      </div>
      <span className="typing-name">{name} is typing...</span>
    </div>
  )
}
export default TypingIndicator