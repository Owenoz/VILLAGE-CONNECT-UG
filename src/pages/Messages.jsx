import { useMemo, useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import {
  Search, Send, Paperclip, Phone, Video, MoreVertical,
  ArrowLeft, CheckCheck, MessageCircle, Plus
} from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useToast } from '../components/Toast'
import './Messages.css'

export default function Messages() {
  const [conversations, setConversations] = useState([])
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(true)
  const [currentUserId, setCurrentUserId] = useState(null)
  const toast = useToast()
  const [selectedId, setSelectedId] = useState(null)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All')
  const [message, setMessage] = useState('')
  const [mobileChatOpen, setMobileChatOpen] = useState(false)

  // Load conversations
  useEffect(() => {
    let mounted = true

    async function loadConversations() {
      try {
        const { data: { session } } = await supabase.auth.getSession()
        if (!session?.user) {
          setLoading(false)
          return
        }

        setCurrentUserId(session.user.id)

        // Get unique conversations - simplified version showing last message
        const { data: messagesData, error } = await supabase
          .from('messages')
          .select(`
            id,
            sender_id,
            receiver_id,
            content,
            read,
            created_at,
            sender:profiles!messages_sender_id_fkey (full_name, username),
            receiver:profiles!messages_receiver_id_fkey (full_name, username)
          `)
          .or(`sender_id.eq.${session.user.id},receiver_id.eq.${session.user.id}`)
          .order('created_at', { ascending: false })
          .limit(50)

        if (!mounted) return

        if (error) {
          console.error('Failed to load messages:', error)
          toast?.error('Failed to load conversations')
        } else {
          // Group messages by conversation partner
          const conversationMap = new Map()
          
          messagesData?.forEach(msg => {
            const isFromMe = msg.sender_id === session.user.id
            const partnerId = isFromMe ? msg.receiver_id : msg.sender_id
            const partnerProfile = isFromMe ? msg.receiver : msg.sender
            
            if (!conversationMap.has(partnerId)) {
              const name = partnerProfile?.full_name || partnerProfile?.username || 'Community member'
              const initials = name.split(' ').filter(Boolean).slice(0, 2).map(p => p[0].toUpperCase()).join('') || 'CM'
              
              conversationMap.set(partnerId, {
                id: partnerId,
                name,
                initials,
                color: ['rose', 'blue', 'purple', 'green'][Array.from(conversationMap.keys()).length % 4],
                role: 'Community member',
                message: msg.content,
                time: new Date(msg.created_at).toLocaleDateString(),
                unread: !isFromMe && !msg.read ? 1 : 0,
                online: false
              })
            }
          })
          
          setConversations(Array.from(conversationMap.values()))
        }
      } catch (err) {
        console.error('Conversations loading error:', err)
        if (mounted) toast?.error('Failed to load conversations')
      } finally {
        if (mounted) setLoading(false)
      }
    }

    loadConversations()

    // Real-time subscription
    const channel = supabase
      .channel('messages-changes')
      .on('postgres_changes',
        { event: '*', schema: 'public', table: 'messages' },
        () => {
          loadConversations()
        }
      )
      .subscribe()

    return () => {
      mounted = false
      channel.unsubscribe()
    }
  }, [])

  // Load messages for selected conversation
  useEffect(() => {
    let mounted = true

    async function loadMessages() {
      if (!selectedId || !currentUserId) return

      const { data, error } = await supabase
        .from('messages')
        .select('*')
        .or(`and(sender_id.eq.${currentUserId},receiver_id.eq.${selectedId}),and(sender_id.eq.${selectedId},receiver_id.eq.${currentUserId})`)
        .order('created_at', { ascending: true })

      if (!mounted) return

      if (error) {
        console.error('Failed to load messages:', error)
      } else {
        setMessages(data || [])
        
        // Mark messages as read
        const unreadIds = data?.filter(m => m.receiver_id === currentUserId && !m.read).map(m => m.id) || []
        if (unreadIds.length > 0) {
          supabase.from('messages').update({ read: true }).in('id', unreadIds).then()
        }
      }
    }

    loadMessages()

    return () => {
      mounted = false
    }
  }, [selectedId, currentUserId])

  const selectedChat = conversations.find(chat => chat.id === selectedId)

  const filteredChats = useMemo(() => {
    return conversations.filter(chat => {
      const matchesSearch = chat.name.toLowerCase().includes(search.toLowerCase())
      const matchesFilter = filter === 'All' || chat.unread > 0
      return matchesSearch && matchesFilter
    })
  }, [conversations, search, filter])

  function openChat(id) {
    setSelectedId(id)
    setMobileChatOpen(true)
  }

  async function sendMessage(event) {
    event.preventDefault()
    if (!message.trim() || !selectedChat || !currentUserId) return

    try {
      const { error } = await supabase
        .from('messages')
        .insert({
          sender_id: currentUserId,
          receiver_id: selectedChat.id,
          content: message.trim(),
          read: false
        })

      if (error) throw error

      setMessage('')
    } catch (error) {
      console.error('Failed to send message:', error)
      toast?.error('Failed to send message')
    }
  }

  return (
    <motion.section
      className="messages-page"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <div className="messages-heading">
        <div>
          <span className="messages-eyebrow">STAY CONNECTED</span>
          <h1>Messages</h1>
          <p>Conversations that bring your community closer.</p>
        </div>
        <button className="messages-new-button" type="button">
          <Plus size={18} />
          <span>New message</span>
        </button>
      </div>

      <div className={`messages-layout ${mobileChatOpen ? 'chat-open' : ''}`}>
        <aside className="messages-inbox">
          <div className="inbox-title">
            <div>
              <h2>Inbox</h2>
              <span>{conversations.length} conversations</span>
            </div>
            <MessageCircle size={20} />
          </div>

          <label className="messages-search">
            <Search size={17} />
            <input
              value={search}
              onChange={event => setSearch(event.target.value)}
              placeholder="Search conversations..."
            />
          </label>

          <div className="messages-filters">
            {['All', 'Unread'].map(item => (
              <button
                key={item}
                type="button"
                className={filter === item ? 'active' : ''}
                onClick={() => setFilter(item)}
              >
                {item}
              </button>
            ))}
          </div>

          <div className="conversation-list">
            {filteredChats.map(chat => (
              <button
                type="button"
                key={chat.id}
                className={`conversation-item ${selectedId === chat.id ? 'selected' : ''}`}
                onClick={() => openChat(chat.id)}
              >
                <span className={`conversation-avatar ${chat.color}`}>
                  {chat.initials}
                  {chat.online && <i />}
                </span>
                <span className="conversation-info">
                  <span className="conversation-topline">
                    <strong>{chat.name}</strong>
                    <small>{chat.time}</small>
                  </span>
                  <span className="conversation-bottomline">
                    <span>{chat.message}</span>
                    {chat.unread > 0 && <b>{chat.unread}</b>}
                  </span>
                </span>
              </button>
            ))}

            {filteredChats.length === 0 && (
              <div className="messages-empty">
                <MessageCircle size={25} />
                <p>No conversations found.</p>
              </div>
            )}
          </div>
        </aside>

        <section className="chat-panel">
          {selectedChat ? (
            <>
              <header className="chat-header">
                <button
                  type="button"
                  className="chat-back"
                  onClick={() => setMobileChatOpen(false)}
                  aria-label="Back to inbox"
                >
                  <ArrowLeft size={20} />
                </button>
                <span className={`conversation-avatar ${selectedChat.color}`}>
                  {selectedChat.initials}
                  {selectedChat.online && <i />}
                </span>
                <div className="chat-person">
                  <strong>{selectedChat.name}</strong>
                  <span>{selectedChat.online ? 'Online' : selectedChat.role}</span>
                </div>
                <div className="chat-actions">
                  <button type="button" aria-label="Voice call"><Phone size={18} /></button>
                  <button type="button" aria-label="Video call"><Video size={19} /></button>
                  <button type="button" aria-label="More options"><MoreVertical size={19} /></button>
                </div>
              </header>

              <div className="chat-notice">
                <span>Community conversations</span>
                <p>Be respectful. Never share your password or private account details.</p>
              </div>

              <div className="chat-messages">
                <div className="chat-date">TODAY</div>
                {messages.map(msg => {
                  const isFromMe = msg.sender_id === currentUserId
                  const time = new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                  return (
                    <div key={msg.id} className={`message-row ${isFromMe ? 'mine' : ''}`}>
                      <div className="message-bubble">
                        <p>{msg.content}</p>
                        <span>{time} {isFromMe && <CheckCheck size={13} />}</span>
                      </div>
                    </div>
                  )
                })}
              </div>

              <form className="chat-compose" onSubmit={sendMessage}>
                <button type="button" aria-label="Attach a file">
                  <Paperclip size={19} />
                </button>
                <input
                  value={message}
                  onChange={event => setMessage(event.target.value)}
                  placeholder="Write a message..."
                  aria-label="Write a message"
                />
                <button
                  className="send-message"
                  type="submit"
                  disabled={!message.trim()}
                  aria-label="Send message"
                >
                  <Send size={18} />
                </button>
              </form>
            </>
          ) : (
            <div className="messages-empty">
              <MessageCircle size={32} />
              <p>Select a conversation to start chatting.</p>
            </div>
          )}
        </section>
      </div>
    </motion.section>
  )
}
