
import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Home, Store, Bike, Landmark, Compass, MessageCircle,
  Bell, Search, Plus, Heart, MessageSquare, Share2,
  MapPin, CalendarDays, Users, ChevronDown, Menu, X,
  Image, Send, MoreHorizontal, ShieldCheck, Sparkles, LogOut
} from 'lucide-react'
import './App.css'
import Marketplace from './pages/Marketplace'
import Transport from './pages/Transport'
import VillageOffice from './pages/VillageOffice'
import Discover from './pages/Discover'
import Messages from './pages/Messages'
import Profile from './pages/Profile'
import Auth from './pages/Auth'
import { supabase, uploadImage } from './lib/supabase'
import ImageUploader from './components/ImageUploader'

const navigation = [
  { label: 'Home', icon: Home },
  { label: 'Marketplace', icon: Store },
  { label: 'Transport', icon: Bike },
  { label: 'Village Office', icon: Landmark },
  { label: 'Discover', icon: Compass },
  { label: 'Messages', icon: MessageCircle },
]

function formatPost(row) {
  const author = row.author || {}
  const authorName = author.full_name || author.username || 'Community member'
  const initials = authorName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map(part => part[0].toUpperCase())
    .join('') || 'VC'

  return {
    id: row.id,
    name: authorName,
    initials,
    role: 'Community member',
    time: new Date(row.created_at).toLocaleString([], {
      dateStyle: 'medium',
      timeStyle: 'short',
    }),
    text: row.content || '',
    image: row.image_url || null,
    category: row.post_type === 'announcement' ? 'Official announcement' : 'Community',
    likes: row.likes_count || 0,
    comments: row.comments_count || 0,
    color: 'green',
    verified: Boolean(author.verified),
  }
}

function App() {
  const [session, setSession] = useState(null)
  const [profile, setProfile] = useState(null)
  const [authLoading, setAuthLoading] = useState(true)

  useEffect(() => {
    let mounted = true

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (mounted) setSession(nextSession)
    })

    supabase.auth.getSession().then(({ data, error }) => {
      if (!mounted) return
      if (error) console.error('Session check failed:', error.message)
      setSession(data?.session ?? null)
      setAuthLoading(false)
    })

    return () => {
      mounted = false
      subscription.unsubscribe()
    }
  }, [])

  useEffect(() => {
    let mounted = true

    async function loadProfile() {
      if (!session?.user?.id) {
        setProfile(null)
        return
      }

      const { data, error } = await supabase
        .from('profiles')
        .select('full_name, username, village_id')
        .eq('id', session.user.id)
        .maybeSingle()

      if (!mounted) return

      if (error) {
        console.error('Profile loading failed:', error.message)
        setProfile(null)
        return
      }

      setProfile(data)
    }

    loadProfile()

    return () => {
      mounted = false
    }
  }, [session?.user?.id])

  async function handleSignOut() {
    const { error } = await supabase.auth.signOut()
    if (error) console.error('Sign out failed:', error.message)
  }

  const displayName =
    profile?.full_name ||
    session?.user?.user_metadata?.full_name ||
    session?.user?.email?.split('@')[0] ||
    'Community member'

  const initials = displayName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map(part => part[0].toUpperCase())
    .join('') || 'VC'

  const [activeNav, setActiveNav] = useState('Home')
  const [posts, setPosts] = useState([])
  const [events, setEvents] = useState([])
  const [feedLoading, setFeedLoading] = useState(true)
  const [feedError, setFeedError] = useState('')
  const [isPublishing, setIsPublishing] = useState(false)
  const [postError, setPostError] = useState('')
  const [liked, setLiked] = useState([])
  const [postText, setPostText] = useState('')
  const [postImage, setPostImage] = useState(null)
  const [postImagePath, setPostImagePath] = useState(null)
  const [uploadingPostImage, setUploadingPostImage] = useState(false)
  const [search, setSearch] = useState('')
  const [showComposer, setShowComposer] = useState(false)
  const [mobileMenu, setMobileMenu] = useState(false)
  const [showNotifications, setShowNotifications] = useState(false)

  useEffect(() => {
    let active = true

    async function loadVillagePosts() {
      if (!profile?.village_id) {
        setPosts([])
        setFeedError(
          profile ? 'Your profile is not linked to a village yet.' : ''
        )
        setFeedLoading(false)
        return
      }

      setFeedLoading(true)
      setFeedError('')

      const { data, error } = await supabase
        .from('posts')
        .select(`
          id,
          user_id,
          village_id,
          content,
          image_url,
          post_type,
          likes_count,
          comments_count,
          created_at,
          author:profiles!posts_user_id_fkey (
            full_name,
            username,
            role,
            verified
          )
        `)
        .eq('village_id', profile.village_id)
        .eq('status', 'published')
        .order('created_at', { ascending: false })

      if (!active) return

      if (error) {
        console.error('Village feed loading failed:', error.message)
        setFeedError('Could not load community posts. Please refresh and try again.')
        setPosts([])
      } else {
        setPosts((data || []).map(formatPost))
      }

      setFeedLoading(false)
    }

    async function loadVillageEvents() {
      if (!profile?.village_id) return

      const { data, error } = await supabase
        .from('community_events')
        .select('*')
        .eq('village_id', profile.village_id)
        .in('status', ['upcoming', 'ongoing'])
        .order('event_date', { ascending: true })
        .limit(2)

      if (!active) return

      if (!error && data) {
        const transformed = data.map(event => {
          const eventDate = new Date(event.event_date)
          const day = eventDate.getDate().toString()
          const month = eventDate.toLocaleString('en-US', { month: 'short' }).toUpperCase()
          
          return {
            day,
            month,
            title: event.title,
            time: event.event_time,
            location: event.location
          }
        })
        setEvents(transformed)
      }
    }

    loadVillagePosts()
    loadVillageEvents()

    return () => {
      active = false
    }
  }, [profile])

  if (authLoading) {
    return <div className="auth-page">Connecting to Village Connect...</div>
  }

  if (!session) {
    return <Auth />
  }

  const filteredPosts = posts.filter(post =>
    `${post.name} ${post.text} ${post.category}`
      .toLowerCase().includes(search.toLowerCase())
  )

  async function handlePostImageUpload(file) {
    setUploadingPostImage(true)
    const result = await uploadImage(file, 'posts', 'community')
    setUploadingPostImage(false)
    
    if (result.error) {
      alert(result.error.message || 'Failed to upload image')
      throw result.error
    }
    
    setPostImage(result.url)
    setPostImagePath(result.path)
  }

  function handlePostImageRemove() {
    setPostImage(null)
    setPostImagePath(null)
  }

  async function publishPost() {
    const content = postText.trim()
    if ((!content && !postImage) || isPublishing) return

    if (!session?.user?.id) {
      setPostError('You must be signed in to publish.')
      return
    }

    // If no village_id, try to get Kibiri village automatically
    let villageId = profile?.village_id
    if (!villageId) {
      const { data: kibiriVillage } = await supabase
        .from('villages')
        .select('id')
        .eq('name', 'Kibiri')
        .eq('district', 'Kyotera')
        .single()
      
      if (kibiriVillage) {
        villageId = kibiriVillage.id
        // Update profile with village
        await supabase
          .from('profiles')
          .update({ village_id: villageId })
          .eq('id', session.user.id)
      } else {
        setPostError('Could not find Kibiri village. Please contact support.')
        return
      }
    }

    setIsPublishing(true)
    setPostError('')

    const { data, error } = await supabase
      .from('posts')
      .insert({
        user_id: session.user.id,
        village_id: villageId,
        content,
        image_url: postImage,
        image_path: postImagePath,
        post_type: 'regular',
        visibility: 'public',
        status: 'published',
      })
      .select(`
        id,
        user_id,
        village_id,
        content,
        image_url,
        post_type,
        likes_count,
        comments_count,
        created_at,
        author:profiles!posts_user_id_fkey (
          full_name,
          username,
          role,
          verified
        )
      `)
      .single()

    if (error) {
      console.error('Post publishing failed:', error.message)
      setPostError('Your post could not be published. Please try again.')
      setIsPublishing(false)
      return
    }

    setPosts(current => [formatPost(data), ...current])
    setPostText('')
    setPostImage(null)
    setPostImagePath(null)
    setShowComposer(false)
    setIsPublishing(false)
  }

  function toggleLike(id) {
    setLiked(current =>
      current.includes(id)
        ? current.filter(item => item !== id)
        : [...current, id]
    )
  }


  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileMenu ? 'sidebar-open' : ''}`}>
        <div className="brand">
          <div className="brand-mark">V</div>
          <div>
            <div className="brand-name">village<span>connect</span></div>
            <div className="brand-caption">UGANDA</div>
          </div>
          <button className="mobile-close icon-button" onClick={() => setMobileMenu(false)}>
            <X size={21} />
          </button>
        </div>

        <button className="village-switcher">
          <div className="village-avatar"><Landmark size={19} /></div>
          <div className="village-details">
            <span>Your community</span>
            <strong>Kibiri Village</strong>
          </div>
          <ChevronDown size={16} />
        </button>

        <div className="nav-heading">MENU</div>
        <nav className="side-nav">
          {navigation.map(item => {
            const Icon = item.icon
            return (
              <button
                key={item.label}
                className={`nav-item ${activeNav === item.label ? 'active' : ''}`}
                onClick={() => {
                  setActiveNav(item.label)
                  setMobileMenu(false)
                }}
              >
                <Icon size={19} strokeWidth={1.8} />
                <span>{item.label}</span>
                {item.label === 'Messages' && <span className="nav-count">2</span>}
              </button>
            )
          })}
        </nav>

        <div className="sidebar-community">
          <div className="sidebar-community-icon"><Users size={19} /></div>
          <strong>Stronger together.</strong>
          <p>Your community is better when everyone is connected.</p>
          <button onClick={() => setActiveNav('Discover')}>Explore community <span>↗</span></button>
        </div>

        <div className="sidebar-profile">
          <div className="profile-avatar" onClick={() => setActiveNav('Profile')} style={{ cursor: 'pointer' }} title="View profile">
            {initials}
          </div>
          <div className="profile-info">
            <strong>{displayName}</strong>
            <span>{profile?.username ? `@${profile.username}` : 'Community member'}</span>
          </div>
          <button
            className="icon-button"
            onClick={handleSignOut}
            aria-label="Sign out"
            title="Sign out"
          >
            <LogOut size={19} />
          </button>
        </div>
      </aside>

      {mobileMenu && <div className="mobile-overlay" onClick={() => setMobileMenu(false)} />}

      <main className="main-area">
        <header className="topbar">
          <button className="icon-button mobile-menu-button" onClick={() => setMobileMenu(true)}>
            <Menu size={22} />
          </button>

          <div className="breadcrumb">
            <span>Community</span>
            <span className="breadcrumb-divider">/</span>
            <strong>{activeNav}</strong>
          </div>

          <div className="topbar-actions">
            <label className="search-box">
              <Search size={17} />
              <input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search community..."
              />
              <kbd>⌘ K</kbd>
            </label>
            <div className="notification-wrapper">
              <button
                className="icon-button notification-button"
                onClick={() => setShowNotifications(!showNotifications)}
                aria-label="Notifications"
              >
                <Bell size={20} />
                <span className="notification-dot" />
              </button>
              <AnimatePresence>
                {showNotifications && (
                  <motion.div
                    className="notification-popover"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 8 }}
                  >
                    <strong>Notifications</strong>
                    <p>Welcome to your Kibiri community dashboard.</p>
                    <p>You are all caught up!</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            <div className="topbar-user">{initials}</div>
          </div>
        </header>

        {activeNav === 'Marketplace' ? (
          <Marketplace />
        ) : activeNav === 'Messages' ? (
          <Messages />
        ) : activeNav === 'Discover' ? (
          <Discover />
        ) : activeNav === 'Village Office' ? (
          <VillageOffice />
        ) : activeNav === 'Transport' ? (
          <Transport />
        ) : activeNav === 'Profile' ? (
          <Profile />
        ) : (
        <div className="content-layout">
          <section className="feed-column">
            <div className="welcome-section">
              <div>
                <div className="eyebrow"><Sparkles size={14} /> YOUR COMMUNITY, CONNECTED</div>
                <h1>Good morning, <span>{displayName.split(" ")[0]}.</span></h1>
                <p>Here's what's happening around your community today.</p>
              </div>
              <div className="welcome-date">
                <CalendarDays size={16} />
                <span>December 2026</span>
              </div>
            </div>

            <div className="community-banner">
              <div className="banner-content">
                <span className="banner-label"><MapPin size={13} /> YOUR HOME COMMUNITY</span>
                <h2>Welcome to Kibiri.</h2>
                <p>A place where neighbours become a stronger community.</p>
                <div className="banner-members">
                  <div className="member-stack">
                    <span>JM</span><span>SN</span><span>DK</span>
                  </div>
                  <small>Building a connected community together</small>
                </div>
              </div>
              <div className="banner-decoration">
                <div className="banner-circle circle-one" />
                <div className="banner-circle circle-two" />
                <div className="banner-symbol"><Landmark size={55} strokeWidth={1.1} /></div>
              </div>
            </div>

            <div className="feed-heading">
              <div>
                <h2>Community feed</h2>
                <p>Stay connected with what's happening nearby.</p>
              </div>
              <button className="filter-button">
                Latest <ChevronDown size={15} />
              </button>
            </div>

            <div className="composer-card">
              <div className="profile-avatar composer-avatar">{initials}</div>
              <button className="composer-input" onClick={() => setShowComposer(true)}>
                Share something with your community...
              </button>
              <button className="composer-add" onClick={() => setShowComposer(true)}>
                <Plus size={20} />
              </button>
            </div>

            <AnimatePresence>
              {showComposer && (
                <motion.div
                  className="composer-expanded"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                >
                  <textarea
                    autoFocus
                    value={postText}
                    onChange={e => setPostText(e.target.value)}
                    placeholder="What's happening in Kibiri?"
                  />
                  <div className="composer-image-section">
                    <ImageUploader 
                      onUpload={handlePostImageUpload}
                      onRemove={handlePostImageRemove}
                      currentImage={postImage}
                      maxSize={5}
                    />
                  </div>
                  {postError && <p role="alert" className="composer-error">{postError}</p>}
                  <div className="composer-footer">
                    <span><Image size={17} /> Photo uploads now enabled</span>
                    <div>
                      <button className="cancel-button" onClick={() => { setShowComposer(false); handlePostImageRemove() }}>Cancel</button>
                      <button className="primary-button" disabled={(!postText.trim() && !postImage) || isPublishing || uploadingPostImage} onClick={publishPost}>
                        <Send size={15} /> {isPublishing ? 'Publishing...' : uploadingPostImage ? 'Uploading...' : 'Publish post'}
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="posts-list">
              {feedLoading ? (
                <div className="empty-state">Loading community posts...</div>
              ) : feedError ? (
                <div className="empty-state" role="alert">
                  <strong>Community feed unavailable</strong>
                  <p>{feedError}</p>
                </div>
              ) : filteredPosts.length ? filteredPosts.map(post => (
                <motion.article
                  layout
                  key={post.id}
                  className="post-card"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  <div className="post-header">
                    <div className={`post-avatar avatar-${post.color}`}>{post.initials}</div>
                    <div className="post-author">
                      <div className="author-name">
                        <strong>{post.name}</strong>
                        {post.verified && <ShieldCheck size={16} className="verified-icon" />}
                      </div>
                      <span>{post.role} · {post.time}</span>
                    </div>
                    <button className="icon-button post-more"><MoreHorizontal size={21} /></button>
                  </div>
                  <div className="post-content">
                    <span className={`post-category ${post.verified ? 'official-category' : ''}`}>
                      {post.category}
                    </span>
                    <p>{post.text}</p>
                    {post.image && (
                      <div className="post-image-container">
                        <img src={post.image} alt="Post content" className="post-image" />
                      </div>
                    )}
                  </div>
                  <div className="post-actions">
                    <button className={liked.includes(post.id) ? 'liked' : ''} onClick={() => toggleLike(post.id)}>
                      <Heart size={18} fill={liked.includes(post.id) ? 'currentColor' : 'none'} />
                      {post.likes + (liked.includes(post.id) ? 1 : 0)} likes
                    </button>
                    <button onClick={() => alert('Comments will be connected in our next development phase.')}>
                      <MessageSquare size={18} /> {post.comments} comments
                    </button>
                    <button onClick={() => navigator.clipboard?.writeText(post.text)}>
                      <Share2 size={17} /> Share
                    </button>
                  </div>
                </motion.article>
              )) : (
                <div className="empty-state">
                  <Search size={26} />
                  <strong>{posts.length ? 'No posts found' : 'No community posts yet'}</strong>
                  <p>{posts.length ? 'Try another search term.' : 'Be the first to share an update with your village.'}</p>
                </div>
              )}
            </div>
          </section>

          <aside className="right-column">
            <div className="side-card village-card">
              <div className="card-heading">
                <h3>About Kibiri</h3>
                <button aria-label="Explore community" onClick={() => setActiveNav('Discover')}>↗</button>
              </div>
              <div className="village-location"><MapPin size={16} /> Kibiri, Uganda</div>
              <p>A connected community built on unity, opportunity and shared progress.</p>
              <div className="village-stats">
                <div><strong>—</strong><span>Residents</span></div>
                <div><strong>—</strong><span>Businesses</span></div>
                <div><strong>—</strong><span>Services</span></div>
              </div>
              <div className="community-status"><span /> Community platform preview</div>
            </div>

            <div className="side-card events-card">
              <div className="card-heading">
                <h3>Upcoming events</h3>
                <button onClick={() => setActiveNav('Discover')}>View all</button>
              </div>
              {events.map(event => (
                <div className="event-item" key={event.title}>
                  <div className="event-date"><strong>{event.day}</strong><span>{event.month}</span></div>
                  <div className="event-info">
                    <strong>{event.title}</strong>
                    <span>{event.time}</span>
                    <small><MapPin size={12} /> {event.location}</small>
                  </div>
                </div>
              ))}
              <button className="all-events-button" onClick={() => setActiveNav('Discover')}>
                Explore community events <span>→</span>
              </button>
            </div>

            <div className="side-card quick-card">
              <div className="card-heading"><h3>Quick access</h3></div>
              <button onClick={() => setActiveNav('Village Office')}><Landmark size={17} /> Contact village office <span>→</span></button>
              <button onClick={() => setActiveNav('Transport')}><Bike size={17} /> Find a boda rider <span>→</span></button>
              <button onClick={() => setActiveNav('Marketplace')}><Store size={17} /> Browse local market <span>→</span></button>
            </div>

            <div className="platform-footer">
              <strong>Village Connect Uganda</strong>
              <p>Connecting communities. Creating opportunities.</p>
              <span>© 2026 Village Connect Uganda</span>
            </div>
          </aside>
        </div>
        )}
      </main>

      <nav className="mobile-bottom-nav">
        {navigation.slice(0, 5).map(item => {
          const Icon = item.icon
          return (
            <button
              key={item.label}
              className={activeNav === item.label ? 'mobile-active' : ''}
              onClick={() => setActiveNav(item.label)}
            >
              <Icon size={20} />
              <span>{item.label === 'Village Office' ? 'Office' : item.label}</span>
            </button>
          )
        })}
      </nav>
    </div>
  )
}

export default App

