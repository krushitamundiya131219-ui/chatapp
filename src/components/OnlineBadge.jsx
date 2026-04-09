function OnlineBadge({ isOnline }) {
  return <span className={`av-dot ${isOnline ? 'online' : 'offline'}`} title={isOnline ? 'Online' : 'Offline'} />
}
export default OnlineBadge