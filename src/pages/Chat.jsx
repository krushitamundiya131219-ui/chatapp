import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import Sidebar from '../components/Sidebar'
import ChatWindow from '../components/ChatWindow'
import ProfileModal from '../components/modals/ProfileModal'
import SettingsModal from '../components/modals/SettingsModal'
import NewChatModal from '../components/modals/NewChatModal'
import NewGroupModal from '../components/modals/NewGroupModal'
import { createSocketAdapter } from '../lib/realtime'
import '../styles/chat.css'
import '../styles/modals.css'

// Current user - will be updated after login
let CURRENT_USER = {
  id: 'user1',
  name: 'Krush Patel',
  avatar: 'KP',
  avatarColor: '#6C63FF',
  email: 'krush@example.com',
  online: true,
  bio: 'Building cool stuff 🚀',
  status: 'Online'
}

function Chat() {
  const navigate = useNavigate()

  // ── Data State ──
  const [users, setUsers] = useState([])
  const [messages, setMessages] = useState({})
  const [activeUser, setActiveUser] = useState(null)
  const [cursors, setCursors] = useState({})
  const [onlineUsers, setOnlineUsers] = useState([])
  const [typingUsers, setTypingUsers] = useState({})

  const adapterRef = useRef(null)
  const [isConnected, setIsConnected] = useState(false)

  // ── Sidebar UI State ──
  const [search, setSearch] = useState('')
  const [tab, setTab] = useState('all')

  // ── Modals State ──
  const [showProfile, setShowProfile] = useState(false)
  const [showSettings, setShowSettings] = useState(false)
  const [showNewChat, setShowNewChat] = useState(false)
  const [showNewGroup, setShowNewGroup] = useState(false)

  // ── Profile State ──
  const [profile, setProfile] = useState(CURRENT_USER)

  // ── Load chats from backend ──
  const loadChats = async (userId) => {
    try {
      const response = await fetch(`http://localhost:4000/users/${userId}/chats`)
      if (response.ok) {
        const chats = await response.json()
        
        // Transform chats to match the expected format
        const transformedUsers = []
        for (const chat of chats) {
          if (chat.type === 'dm') {
            // For DM, we need to get the other participant's info
            const participantsRes = await fetch(`http://localhost:4000/chats/${chat.id}/participants`)
            let otherUser = null
            if (participantsRes.ok) {
              const participants = await participantsRes.json()
              otherUser = participants.find(p => p.id !== userId)
            }
            
            transformedUsers.push({
              id: chat.id,
              name: otherUser?.name || chat.name || 'User',
              avatar: otherUser?.avatar || '👤',
              avatarColor: otherUser?.avatar_color || chat.avatar_color || '#6C63FF',
              online: onlineUsers.includes(otherUser?.id),
              lastMessage: chat.last_message || 'No messages yet',
              time: chat.last_message_time ? new Date(chat.last_message_time).toLocaleTimeString() : 'Now',
              unread: chat.unread_count || 0,
              type: 'dm',
              otherUserId: otherUser?.id
            })
          } else {
            // Group chat
            transformedUsers.push({
              id: chat.id,
              name: chat.name || 'Group',
              avatar: '👥',
              avatarColor: chat.avatar_color || '#22C55E',
              online: true,
              lastMessage: chat.last_message || 'No messages yet',
              time: chat.last_message_time ? new Date(chat.last_message_time).toLocaleTimeString() : 'Now',
              unread: chat.unread_count || 0,
              type: 'group',
              members: chat.participants || []
            })
          }
        }
        
        setUsers(transformedUsers)
        if (transformedUsers.length > 0 && !activeUser) {
          setActiveUser(transformedUsers[0])
        }
      }
    } catch (err) {
      console.error('Failed to load chats:', err)
      // Fallback to demo data if backend not available
      loadDemoData()
    }
  }

  // ── Load demo data as fallback ──
  const loadDemoData = () => {
    const DEMO_USERS = [
      { id: 'chat1', name: 'Priya Sharma', avatar: 'PS', avatarColor: '#FF6584', online: true, lastMessage: 'Sounds good! See you tomorrow 👍', time: '2m ago', unread: 2, type: 'dm', otherUserId: 'user2' },
      { id: 'chat2', name: 'Rahul Verma', avatar: 'RV', avatarColor: '#22C55E', online: true, lastMessage: 'Can you share the notes?', time: '15m ago', unread: 0, type: 'dm', otherUserId: 'user3' },
      { id: 'chat3', name: 'CS Class 2025', avatar: 'CS', avatarColor: '#F59E0B', online: true, lastMessage: 'Ananya: Project submission tmrw!', time: '1h ago', unread: 5, type: 'group', members: ['Ananya', 'Rohan', 'Yash', 'You'] },
      { id: 'chat4', name: 'Ananya Patel', avatar: 'AP', avatarColor: '#06B6D4', online: false, lastMessage: 'Thanks for the help!', time: '3h ago', unread: 0, type: 'dm', otherUserId: 'user4' },
      { id: 'chat5', name: 'Dev Team', avatar: 'DT', avatarColor: '#8B5CF6', online: false, lastMessage: 'Rohan: Push code by 5pm', time: 'Yesterday', unread: 0, type: 'group', members: ['Rohan', 'Yash', 'You'] },
    ]
    setUsers(DEMO_USERS)
    if (DEMO_USERS.length > 0 && !activeUser) {
      setActiveUser(DEMO_USERS[0])
    }
  }

  // ── Initialize connection ──
  useEffect(() => {
    let mounted = true
    let cleanupAdapter

    const init = async () => {
      try {
        // Get current user from localStorage or use default
        const savedUser = localStorage.getItem('chatUser')
        if (savedUser) {
          const parsed = JSON.parse(savedUser)
          CURRENT_USER = { ...CURRENT_USER, ...parsed }
          setProfile(CURRENT_USER)
        }

        const userId = CURRENT_USER.id
        
        // Login to get token
        const loginRes = await fetch('http://localhost:4000/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ userId: userId })
        })
        
        if (!loginRes.ok) {
          throw new Error('Login failed')
        }
        
        const loginData = await loginRes.json()
        
        if (!mounted) return
        
        // Create socket adapter
        const adapter = createSocketAdapter('http://localhost:4000', { 
          userId: userId,
          token: loginData.token
        })
        adapterRef.current = adapter
        setIsConnected(true)
        
        // Load chats
        await loadChats(userId)
        
        // ── Socket Event Handlers ──
        const onEvent = (evt) => {
          if (!evt) return
          
          switch (evt.type) {
            case 'message':
            case 'new_message':
              handleNewMessage(evt)
              break
            case 'delivery_receipt':
              handleDeliveryReceipt(evt)
              break
            case 'read_receipt':
              handleReadReceipt(evt)
              break
            case 'user_typing':
              handleTyping(evt)
              break
            case 'online_users':
              setOnlineUsers(evt.users || [])
              updateUsersOnlineStatus(evt.users || [])
              break
            default:
              break
          }
        }
        
        adapter.on(onEvent)
        
        cleanupAdapter = () => {
          adapter.off(onEvent)
          adapter.close()
        }
        
      } catch (err) {
        console.error('Failed to connect to backend:', err)
        // Fallback to demo mode
        setIsConnected(false)
        loadDemoData()
      }
    }
    
    init()
    
    return () => {
      mounted = false
      if (cleanupAdapter) cleanupAdapter()
    }
  }, [])
  
  // ── Handle new message ──
  const handleNewMessage = (msg) => {
    const formattedMsg = {
      id: msg.id,
      text: msg.content,
      type: msg.type || 'text',
      time: new Date(msg.sentAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      sender: msg.senderId === CURRENT_USER.id ? 'me' : 'them',
      senderId: msg.senderId,
      senderName: msg.senderName,
      senderColor: msg.senderColor,
      delivered: msg.delivered || false,
      read: msg.read || false,
      fileName: msg.fileName,
      fileSize: msg.fileSize,
      fileUrl: msg.fileUrl
    }
    
    // Update messages state
    setMessages(prev => ({
      ...prev,
      [msg.chatId]: [...(prev[msg.chatId] || []), formattedMsg]
    }))
    
    // Update sidebar preview
    setUsers(prev => prev.map(user =>
      user.id === msg.chatId
        ? { ...user, lastMessage: msg.content?.substring(0, 50) || '📎 File', time: 'Just now' }
        : user
    ))
  }
  
  // ── Handle delivery receipt ──
  const handleDeliveryReceipt = ({ chatId, messageId }) => {
    setMessages(prev => ({
      ...prev,
      [chatId]: (prev[chatId] || []).map(m =>
        m.id === messageId ? { ...m, delivered: true } : m
      )
    }))
  }
  
  // ── Handle read receipt ──
  const handleReadReceipt = ({ chatId, messageId }) => {
    setMessages(prev => ({
      ...prev,
      [chatId]: (prev[chatId] || []).map(m =>
        m.id === messageId ? { ...m, read: true } : m
      )
    }))
  }
  
  // ── Handle typing indicator ──
  const handleTyping = ({ userId, chatId, isTyping }) => {
    if (chatId === activeUser?.id && userId !== CURRENT_USER.id) {
      setTypingUsers(prev => ({
        ...prev,
        [chatId]: isTyping ? userId : null
      }))
    }
  }
  
  // ── Update users online status ──
  const updateUsersOnlineStatus = (onlineList) => {
    setUsers(prev => prev.map(user => ({
      ...user,
      online: user.type === 'dm' ? onlineList.includes(user.otherUserId) : user.online
    })))
  }
  
  // ── Select a chat ──
  const handleSelectUser = async (user) => {
    setActiveUser(user)
    
    // Mark as read
    setUsers(prev => prev.map(u => 
      u.id === user.id ? { ...u, unread: 0 } : u
    ))
    
    // Join the room via socket
    if (adapterRef.current && isConnected) {
      adapterRef.current.join(user.id)
    }
  }
  
  // ── Send message ──
  const handleSend = async (newMsg) => {
    const adapter = adapterRef.current
    
    if (adapter && isConnected && activeUser) {
      // Send via WebSocket to backend
      adapter.send({ 
        type: 'message', 
        chatId: activeUser.id, 
        payload: { 
          content: newMsg.text,
          type: newMsg.type || 'text'
        } 
      })
      
      // Optimistically update UI
      const optimisticMsg = {
        ...newMsg,
        id: 'temp_' + Date.now(),
        delivered: false,
        read: false
      }
      
      setMessages(prev => ({
        ...prev,
        [activeUser.id]: [...(prev[activeUser.id] || []), optimisticMsg]
      }))
      
      // Update sidebar preview
      setUsers(prev => prev.map(u =>
        u.id === activeUser.id
          ? { ...u, lastMessage: newMsg.type === 'text' ? newMsg.text.substring(0, 50) : '📎 File', time: 'Just now' }
          : u
      ))
    } else {
      // Fallback for demo mode
      setMessages(prev => ({
        ...prev,
        [activeUser.id]: [...(prev[activeUser.id] || []), newMsg],
      }))
    }
  }
  
  // ── Send typing indicator ──
  const sendTyping = (isTyping) => {
    if (adapterRef.current && isConnected && activeUser) {
      adapterRef.current.typing(activeUser.id, isTyping)
    }
  }
  
  // ── Load earlier messages ──
  const loadEarlier = async () => {
    const chatId = activeUser?.id
    if (!chatId) return
    
    const cursor = cursors[chatId]
    if (!cursor) return
    
    try {
      const res = await fetch(`http://localhost:4000/chats/${chatId}/messages?before=${cursor}&limit=50`)
      const rows = await res.json()
      const nextCursor = res.headers.get('X-Next-Cursor')
      
      if (nextCursor) {
        setCursors(prev => ({ ...prev, [chatId]: nextCursor }))
      } else {
        setCursors(prev => {
          const copy = { ...prev }
          delete copy[chatId]
          return copy
        })
      }
      
      const mapped = rows.map(r => ({
        id: r.id,
        text: r.content,
        type: r.type || 'text',
        time: new Date(r.sent_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        sender: r.sender_id === CURRENT_USER.id ? 'me' : 'them',
        senderId: r.sender_id,
        senderName: r.sender_name,
        senderColor: r.sender_color,
        sentAt: r.sent_at,
        delivered: !!r.delivered,
        read: !!r.read
      }))
      
      setMessages(prev => ({
        ...prev,
        [chatId]: [...mapped, ...(prev[chatId] || [])]
      }))
    } catch (err) {
      console.error('Failed to load earlier messages:', err)
    }
  }
  
  // ── Load messages when active chat changes ──
  useEffect(() => {
    const chatId = activeUser?.id
    if (!chatId) return
    
    // Join room via socket
    if (adapterRef.current && isConnected) {
      adapterRef.current.join(chatId)
    }
    
    // Fetch messages from backend
    const fetchMessages = async () => {
      try {
        const res = await fetch(`http://localhost:4000/chats/${chatId}/messages?limit=50`)
        const rows = await res.json()
        
        const nextCursor = res.headers.get('X-Next-Cursor')
        if (nextCursor) {
          setCursors(prev => ({ ...prev, [chatId]: nextCursor }))
        }
        
        const mapped = rows.map(r => ({
          id: r.id,
          text: r.content,
          type: r.type || 'text',
          time: new Date(r.sent_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          sender: r.sender_id === CURRENT_USER.id ? 'me' : 'them',
          senderId: r.sender_id,
          senderName: r.sender_name,
          senderColor: r.sender_color,
          sentAt: r.sent_at,
          delivered: !!r.delivered,
          read: !!r.read
        }))
        
        setMessages(prev => ({ ...prev, [chatId]: mapped }))
        
        // Send read receipts for messages not from current user
        if (adapterRef.current && isConnected) {
          for (const msg of mapped) {
            if (msg.senderId !== CURRENT_USER.id) {
              adapterRef.current.emitRaw('read', { chatId, messageId: msg.id })
            }
          }
        }
      } catch (err) {
        console.error('Failed to fetch messages:', err)
        // Load demo messages if backend not available
        loadDemoMessages(chatId)
      }
    }
    
    fetchMessages()
  }, [activeUser?.id, isConnected])
  
  // ── Load demo messages as fallback ──
  const loadDemoMessages = (chatId) => {
    const DEMO_MESSAGES = {
      chat1: [
        { id: 1, text: 'Hey! Are you coming to college tomorrow?', type: 'text', time: '10:00 AM', sender: 'them' },
        { id: 2, text: 'Yes of course! Got that AWT submission right?', type: 'text', time: '10:02 AM', sender: 'me' },
        { id: 3, text: 'Yes exactly 😄 Did you complete the frontend?', type: 'text', time: '10:03 AM', sender: 'them' },
        { id: 4, text: 'Almost done! Just polishing the chat UI', type: 'text', time: '10:05 AM', sender: 'me' },
      ],
      chat2: [
        { id: 1, text: 'Bhai can you share the OS notes?', type: 'text', time: '9:30 AM', sender: 'them' },
        { id: 2, text: 'Sure, hold on a sec', type: 'text', time: '9:32 AM', sender: 'me' },
      ],
      chat3: [
        { id: 1, text: 'Guys project submission is tomorrow at 11am sharp', type: 'text', time: '8:00 AM', sender: 'them', senderName: 'Ananya', senderColor: '#F59E0B' },
        { id: 2, text: 'My frontend is ready ✅', type: 'text', time: '8:05 AM', sender: 'me' },
      ],
    }
    
    setMessages(prev => ({
      ...prev,
      [chatId]: DEMO_MESSAGES[chatId] || []
    }))
  }
  
  // ── Start a new 1-to-1 chat ──
  const handleStartChat = async (user) => {
    // Check if chat already exists
    const existingChat = users.find(u => u.type === 'dm' && u.otherUserId === user.id)
    if (existingChat) {
      setActiveUser(existingChat)
      setTab('all')
      return
    }
    
    // Create new chat via API
    try {
      const response = await fetch('http://localhost:4000/chats', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'dm',
          participantIds: [user.id]
        })
      })
      
      if (response.ok) {
        const data = await response.json()
        const newChat = {
          id: data.chatId,
          name: user.name,
          avatar: user.avatar,
          avatarColor: user.avatarColor,
          online: user.online,
          lastMessage: 'Say hello! 👋',
          time: 'Now',
          unread: 0,
          type: 'dm',
          otherUserId: user.id
        }
        setUsers(prev => [newChat, ...prev])
        setActiveUser(newChat)
      }
    } catch (err) {
      // Fallback: add locally
      const newChat = {
        id: Date.now().toString(),
        name: user.name,
        avatar: user.avatar,
        avatarColor: user.avatarColor,
        online: user.online,
        lastMessage: 'Say hello! 👋',
        time: 'Now',
        unread: 0,
        type: 'dm',
        otherUserId: user.id
      }
      setUsers(prev => [newChat, ...prev])
      setActiveUser(newChat)
    }
    
    setTab('all')
  }
  
  // ── Create a new group ──
  const handleCreateGroup = async ({ name, icon, members }) => {
    try {
      const response = await fetch('http://localhost:4000/chats', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'group',
          name: name,
          avatarColor: '#22C55E',
          participantIds: members.map(m => m.id)
        })
      })
      
      if (response.ok) {
        const data = await response.json()
        const newGroup = {
          id: data.chatId,
          name: name,
          avatar: icon || '👥',
          avatarColor: '#22C55E',
          online: true,
          lastMessage: 'Group created',
          time: 'Now',
          unread: 0,
          type: 'group',
          members: members.map(m => m.name)
        }
        setUsers(prev => [newGroup, ...prev])
        setActiveUser(newGroup)
      }
    } catch (err) {
      // Fallback: add locally
      const newGroup = {
        id: Date.now().toString(),
        name: name,
        avatar: icon || '👥',
        avatarColor: '#22C55E',
        online: true,
        lastMessage: 'Group created',
        time: 'Now',
        unread: 0,
        type: 'group',
        members: members.map(m => m.name),
      }
      setUsers(prev => [newGroup, ...prev])
      setMessages(prev => ({
        ...prev,
        [newGroup.id]: [{
          id: Date.now(),
          type: 'text',
          text: `Welcome to ${name}! 🎉`,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          sender: 'them',
          senderName: 'System',
          senderColor: '#6C63FF',
        }],
      }))
      setActiveUser(newGroup)
    }
    setTab('all')
  }
  
  // ── Save profile edits ──
  const handleSaveProfile = async (updated) => {
    try {
      const response = await fetch(`http://localhost:4000/users/${CURRENT_USER.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: updated.name,
          avatar: updated.avatar,
          avatarColor: updated.avatarColor,
          bio: updated.bio,
          status: updated.status
        })
      })
      
      if (response.ok) {
        const data = await response.json()
        CURRENT_USER = { ...CURRENT_USER, ...data.user }
        setProfile(CURRENT_USER)
        localStorage.setItem('chatUser', JSON.stringify(CURRENT_USER))
        
        // Update user in sidebar
        setUsers(prev => prev.map(user => 
          user.type === 'dm' && user.otherUserId === CURRENT_USER.id
            ? { ...user, name: CURRENT_USER.name, avatar: CURRENT_USER.avatar, avatarColor: CURRENT_USER.avatarColor }
            : user
        ))
      }
    } catch (err) {
      // Fallback: update locally
      Object.assign(CURRENT_USER, updated)
      setProfile(CURRENT_USER)
      localStorage.setItem('chatUser', JSON.stringify(CURRENT_USER))
    }
  }
  
  // ── Logout ──
  const handleLogout = () => {
    if (adapterRef.current) {
      adapterRef.current.close()
    }
    localStorage.removeItem('chatUser')
    navigate('/login')
  }
  
  // Check if active user has typing indicator
  const isTyping = typingUsers[activeUser?.id] !== null
  
  return (
    <div className="chat-app">
      {/* ── Left Sidebar ── */}
      <Sidebar
        users={users}
        activeUser={activeUser}
        onSelectUser={handleSelectUser}
        search={search}
        onSearch={setSearch}
        tab={tab}
        onTabChange={setTab}
        onLogout={handleLogout}
        onOpenProfile={() => setShowProfile(true)}
        onOpenSettings={() => setShowSettings(true)}
        onNewChat={() => setShowNewChat(true)}
        onNewGroup={() => setShowNewGroup(true)}
      />

      {/* ── Main Chat Area ── */}
      <ChatWindow
        user={activeUser}
        messages={messages[activeUser?.id] || []}
        onSend={handleSend}
        onTyping={sendTyping}
        hasEarlier={!!cursors[activeUser?.id]}
        onLoadEarlier={loadEarlier}
        isTyping={isTyping}
      />

      {/* ── Modals ── */}
      <ProfileModal
        isOpen={showProfile}
        onClose={() => setShowProfile(false)}
        profile={profile}
        onSave={handleSaveProfile}
      />

      <SettingsModal
        isOpen={showSettings}
        onClose={() => setShowSettings(false)}
        onLogout={handleLogout}
      />

      <NewChatModal
        isOpen={showNewChat}
        onClose={() => setShowNewChat(false)}
        onStartChat={handleStartChat}
        existingIds={users.map(u => u.otherUserId).filter(Boolean)}
      />

      <NewGroupModal
        isOpen={showNewGroup}
        onClose={() => setShowNewGroup(false)}
        onCreateGroup={handleCreateGroup}
      />
    </div>
  )
}

export default Chat