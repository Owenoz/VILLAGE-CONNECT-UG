import { useMemo, useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import {
  Search, MapPin, CalendarDays, ArrowUpRight, Store,
  Bike, Landmark, HeartPulse, GraduationCap, BriefcaseBusiness,
  Users, Sprout, Filter, Clock, ChevronRight, Sparkles
} from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useToast } from '../components/Toast'
import './Discover.css'

const categories = [
  'All', 'Places', 'Events', 'Services', 'Opportunities'
]

// Icon mapping
const iconMap = {
  Store, Bike, Landmark, HeartPulse, GraduationCap, BriefcaseBusiness, Users, Sprout
}

function Discover() {
  const [places, setPlaces] = useState([])
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [villageId, setVillageId] = useState(null)
  const toast = useToast()
  const [activeCategory, setActiveCategory] = useState('All')
  const [search, setSearch] = useState('')
  const [selectedItem, setSelectedItem] = useState(null)

  // Load discover data
  useEffect(() => {
    let mounted = true

    async function loadDiscoverData() {
      try {
        const { data: { session } } = await supabase.auth.getSession()
        if (!session?.user) {
          setLoading(false)
          return
        }

        const { data: profile } = await supabase
          .from('profiles')
          .select('village_id')
          .eq('id', session.user.id)
          .single()

        if (!mounted || !profile?.village_id) {
          setLoading(false)
          return
        }

        setVillageId(profile.village_id)

        // Load places
        const { data: placesData, error: placesError } = await supabase
          .from('community_places')
          .select('*')
          .eq('village_id', profile.village_id)
          .eq('status', 'active')
          .order('created_at', { ascending: true })

        if (placesError) {
          console.error('Failed to load places:', placesError)
        } else {
          const transformed = (placesData || []).map(place => ({
            id: place.id,
            name: place.name,
            type: place.place_type,
            category: place.category,
            description: place.description,
            icon: iconMap[place.icon_name] || Store,
            color: place.color,
            tag: place.tag
          }))
          setPlaces(transformed)
        }

        // Load events
        const { data: eventsData, error: eventsError } = await supabase
          .from('community_events')
          .select('*')
          .eq('village_id', profile.village_id)
          .in('status', ['upcoming', 'ongoing'])
          .order('event_date', { ascending: true })

        if (eventsError) {
          console.error('Failed to load events:', eventsError)
        } else {
          const transformed = (eventsData || []).map(event => {
            const eventDate = new Date(event.event_date)
            const day = eventDate.getDate().toString().padStart(2, '0')
            const month = eventDate.toLocaleString('en-US', { month: 'short' }).toUpperCase()
            const fullDate = eventDate.toLocaleDateString('en-US', { 
              year: 'numeric', 
              month: 'long', 
              day: 'numeric' 
            })
            
            return {
              id: event.id,
              day,
              month,
              title: event.title,
              date: fullDate,
              time: event.event_time,
              location: event.location,
              type: event.event_type,
              description: event.description
            }
          })
          setEvents(transformed)
        }

      } catch (err) {
        console.error('Discover data loading error:', err)
        if (mounted) toast?.error('Failed to load discover data')
      } finally {
        if (mounted) setLoading(false)
      }
    }

    loadDiscoverData()

    return () => {
      mounted = false
    }
  }, [])

  const filteredPlaces = useMemo(() => {
    return places.filter(item => {
      const matchesCategory =
        activeCategory === 'All' ||
        (activeCategory === 'Events' ? false : item.type === activeCategory)

      const matchesSearch =
        `${item.name} ${item.category} ${item.description}`
          .toLowerCase()
          .includes(search.toLowerCase())

      return matchesCategory && matchesSearch
    })
  }, [activeCategory, search])

  const showEvents = activeCategory === 'All' || activeCategory === 'Events'

  return (
    <div className="discover-page">
      <section className="discover-hero">
        <div className="discover-hero-copy">
          <span className="discover-eyebrow">
            <Sparkles size={14} /> DISCOVER YOUR COMMUNITY
          </span>
          <h1>There's more to<br /><span>your community.</span></h1>
          <p>Find useful places, discover local opportunities and stay in touch with what's happening around Kibiri.</p>
          <div className="discover-search">
            <Search size={19} />
            <input
              value={search}
              onChange={event => setSearch(event.target.value)}
              placeholder="Search places, services and opportunities..."
              aria-label="Search Discover"
            />
            <span>SEARCH</span>
          </div>
        </div>
        <div className="discover-hero-art" aria-hidden="true">
          <div className="discover-orbit orbit-one" />
          <div className="discover-orbit orbit-two" />
          <div className="discover-hero-icon"><MapPin size={76} strokeWidth={1.2} /></div>
          <div className="discover-floating floating-one"><Store size={19} /></div>
          <div className="discover-floating floating-two"><Users size={19} /></div>
          <div className="discover-floating floating-three"><Sprout size={19} /></div>
        </div>
      </section>

      <section className="discover-intro">
        <div>
          <span className="discover-section-kicker">KIBIRI • UGANDA</span>
          <h2>Explore what's around you</h2>
          <p>One place to discover the people, places and opportunities that make a community.</p>
        </div>
        <div className="discover-location-pill"><MapPin size={15} /> Kibiri, Uganda</div>
      </section>

      <div className="discover-filter-row">
        <div className="discover-filters">
          {categories.map(category => (
            <button
              key={category}
              className={activeCategory === category ? 'discover-filter-active' : ''}
              onClick={() => setActiveCategory(category)}
            >
              {category}
            </button>
          ))}
        </div>
        <span className="discover-result-count">
          <Filter size={14} /> {filteredPlaces.length} listings
        </span>
      </div>

      {showEvents && !search && (
        <section className="discover-events-section">
          <div className="discover-heading">
            <div>
              <span className="discover-section-kicker">DON'T MISS OUT</span>
              <h2>Coming up in the community</h2>
            </div>
            <span className="discover-preview-label">UPCOMING EVENTS</span>
          </div>
          {loading ? (
            <div className="discover-event-card">Loading events...</div>
          ) : events.length > 0 ? (
          <div className="discover-event-grid">{events.map((event, index) => (
              <motion.article
                className="discover-event-card"
                key={event.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * .07 }}
              >
                <div className="discover-event-date">
                  <strong>{event.day}</strong>
                  <span>{event.month}</span>
                </div>
                <div className="discover-event-info">
                  <span>{event.type}</span>
                  <h3>{event.title}</h3>
                  <p><CalendarDays size={13} /> {event.date}</p>
                  <p><Clock size={13} /> {event.time}</p>
                  <p><MapPin size={13} /> {event.location}</p>
                </div>
                <button
                  className="discover-event-arrow"
                  aria-label={`View ${event.title}`}
                  onClick={() => setSelectedItem(event)}
                >
                  <ArrowUpRight size={18} />
                </button>
              </motion.article>
            ))}
          </div>
          ) : (
            <div className="discover-event-card">
              <p>No upcoming events at this time.</p>
            </div>
          )}
        </section>
      )}

      <section className="discover-listings-section">
        <div className="discover-heading">
          <div>
            <span className="discover-section-kicker">MADE FOR LOCAL LIFE</span>
            <h2>{activeCategory === 'All' ? 'Explore community listings' : `Explore ${activeCategory.toLowerCase()}`}</h2>
            <p>Useful information and services, all in one place.</p>
          </div>
        </div>

        {loading ? (
          <div className="discover-card-grid">
            <div className="discover-listing-card">Loading places...</div>
          </div>
        ) : filteredPlaces.length ? (
          <div className="discover-card-grid">{filteredPlaces.map((item, index) => {
              const Icon = item.icon
              return (
                <motion.article
                  className="discover-listing-card"
                  key={item.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * .045 }}
                >
                  <div className={`discover-card-icon icon-${item.color}`}>
                    <Icon size={23} strokeWidth={1.8} />
                  </div>
                  <span className="discover-card-tag">{item.tag}</span>
                  <h3>{item.name}</h3>
                  <p>{item.description}</p>
                  <div className="discover-card-bottom">
                    <span>{item.category}</span>
                    <button onClick={() => setSelectedItem(item)}>
                      Explore <ChevronRight size={15} />
                    </button>
                  </div>
                  <span className="discover-demo-mark">PREVIEW</span>
                </motion.article>
              )
            })}
          </div>
        ) : (
          <div className="discover-empty">
            <Search size={27} />
            <h3>No listings found</h3>
            <p>Try another search or choose a different category.</p>
            <button onClick={() => { setSearch(''); setActiveCategory('All') }}>Clear filters</button>
          </div>
        )}
      </section>

      <section className="discover-community-cta">
        <div className="discover-cta-icon"><Users size={25} /></div>
        <div>
          <span>GROW YOUR COMMUNITY DIRECTORY</span>
          <h2>Know a useful local service?</h2>
          <p>Help residents discover trusted businesses, services and opportunities.</p>
        </div>
        <button onClick={() => setSelectedItem({
          name: 'Suggest a community listing',
          description: 'Community listing suggestions will be submitted to the platform team after backend integration.',
          category: 'Community contribution',
        })}>
          Suggest a listing <ArrowUpRight size={16} />
        </button>
      </section>

      {selectedItem && (
        <div className="discover-detail-backdrop" onClick={() => setSelectedItem(null)}>
          <motion.div
            className="discover-detail-modal"
            initial={{ opacity: 0, y: 15, scale: .98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            onClick={event => event.stopPropagation()}
          >
            <button className="discover-detail-close" onClick={() => setSelectedItem(null)}>×</button>
            <span className="discover-section-kicker">VILLAGE CONNECT DIRECTORY</span>
            <h2>{selectedItem.name || selectedItem.title}</h2>
            <p>{selectedItem.description || `${selectedItem.date} • ${selectedItem.time} • ${selectedItem.location}`}</p>
            <div className="discover-detail-notice">
              <MapPin size={17} />
              This is a demonstration listing. Its details and availability have not yet been independently verified.
            </div>
            <button className="discover-detail-done" onClick={() => setSelectedItem(null)}>Close</button>
          </motion.div>
        </div>
      )}
    </div>
  )
}

export default Discover
