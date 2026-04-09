export const CURRENT_USER = {
  id: 'me',
  name: 'Krush Patel',
  avatar: 'KP',
  email: 'krush@example.com',
  online: true,
}

export const DEMO_USERS = [
  { id: 1, name: 'Priya Sharma',    avatar: 'PS', avatarColor: '#6C63FF', online: true,  lastMessage: 'Sounds good! See you tomorrow 👍',   time: '2m ago',   unread: 2, type: 'dm' },
  { id: 2, name: 'Rahul Verma',     avatar: 'RV', avatarColor: '#FF6584', online: true,  lastMessage: 'Can you share the notes?',            time: '15m ago',  unread: 0, type: 'dm' },
  { id: 3, name: 'CS Class 2025',   avatar: 'CS', avatarColor: '#22C55E', online: true,  lastMessage: 'Ananya: Project submission tmrw!',    time: '1h ago',   unread: 5, type: 'group', members: ['Ananya', 'Rohan', 'Yash', 'You'] },
  { id: 4, name: 'Ananya Patel',    avatar: 'AP', avatarColor: '#F59E0B', online: false, lastMessage: 'Thanks for the help!',                time: '3h ago',   unread: 0, type: 'dm' },
  { id: 5, name: 'Dev Team',        avatar: 'DT', avatarColor: '#06B6D4', online: false, lastMessage: 'Rohan: Push code by 5pm',             time: 'Yesterday', unread: 0, type: 'group', members: ['Rohan', 'Yash', 'You'] },
  { id: 6, name: 'Yash Mehta',      avatar: 'YM', avatarColor: '#8B5CF6', online: false, lastMessage: 'Haha exactly! 😄',                    time: 'Yesterday', unread: 0, type: 'dm' },
]

export const DEMO_MESSAGES = {
  1: [
    { id: 1, text: 'Hey! Are you coming to college tomorrow?',         type: 'text', time: '10:00 AM', sender: 'them' },
    { id: 2, text: 'Yes of course! Got that AWT submission right?',    type: 'text', time: '10:02 AM', sender: 'me' },
    { id: 3, text: 'Yes exactly 😄 Did you complete the frontend?',    type: 'text', time: '10:03 AM', sender: 'them' },
    { id: 4, text: 'Almost done! Just polishing the chat UI',          type: 'text', time: '10:05 AM', sender: 'me' },
    { id: 5, text: 'Sounds good! See you tomorrow 👍',                  type: 'text', time: '10:06 AM', sender: 'them' },
  ],
  2: [
    { id: 1, text: 'Bhai can you share the OS notes?',  type: 'text', time: '9:30 AM', sender: 'them' },
    { id: 2, text: 'Sure, hold on a sec',               type: 'text', time: '9:32 AM', sender: 'me' },
    { id: 3, type: 'file', fileName: 'OS_Notes_Unit4.pdf', fileSize: '2.3 MB', time: '9:33 AM', sender: 'me' },
    { id: 4, text: 'Thanks a lot bro! 🙏',              type: 'text', time: '9:35 AM', sender: 'them' },
    { id: 5, text: 'Can you share the notes?',          type: 'text', time: '9:45 AM', sender: 'them' },
  ],
  3: [
    { id: 1, text: 'Guys project submission is tomorrow at 11am sharp', type: 'text', time: '8:00 AM', sender: 'them', senderName: 'Ananya', senderColor: '#F59E0B' },
    { id: 2, text: 'My frontend is ready ✅',                           type: 'text', time: '8:05 AM', sender: 'me' },
    { id: 3, text: 'Backend done too. Need to integrate',               type: 'text', time: '8:10 AM', sender: 'them', senderName: 'Rohan',  senderColor: '#06B6D4' },
    { id: 4, text: 'Project submission tmrw!',                          type: 'text', time: '8:30 AM', sender: 'them', senderName: 'Ananya', senderColor: '#F59E0B' },
  ],
  4: [
    { id: 1, text: 'Thanks for explaining the socket concept!', type: 'text', time: '11:00 AM', sender: 'them' },
    { id: 2, text: 'Anytime! Glad it helped 😊',                type: 'text', time: '11:02 AM', sender: 'me' },
    { id: 3, text: 'Thanks for the help!',                      type: 'text', time: '11:05 AM', sender: 'them' },
  ],
  5: [
    { id: 1, text: 'Everyone push your code before 5pm', type: 'text', time: 'Yesterday', sender: 'them', senderName: 'Rohan', senderColor: '#06B6D4' },
    { id: 2, text: 'Done from my side ✅',               type: 'text', time: 'Yesterday', sender: 'me' },
    { id: 3, text: 'Push code by 5pm',                   type: 'text', time: 'Yesterday', sender: 'them', senderName: 'Rohan', senderColor: '#06B6D4' },
  ],
  6: [
    { id: 1, text: 'Did you watch that new series?', type: 'text', time: 'Yesterday', sender: 'them' },
    { id: 2, text: 'Not yet! Which one?',            type: 'text', time: 'Yesterday', sender: 'me' },
    { id: 3, text: 'Haha exactly! 😄',               type: 'text', time: 'Yesterday', sender: 'them' },
  ],
}

export const AUTO_REPLIES = [
  'Got it! 👍', 'Sure, no problem!', 'Okay let me check...',
  'Sounds good!', 'Haha yes exactly 😄', 'Will do!',
  'Noted! Thanks 🙏', 'Let me get back to you', 'Makes sense!', 'Absolutely!',
]