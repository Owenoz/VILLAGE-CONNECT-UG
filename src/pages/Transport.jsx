import { useMemo, useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Bike, MapPin, Search, ShieldCheck, Star, Clock,
  ArrowRight, X, Navigation, CheckCircle2,
  Users, SlidersHorizontal, Crosshair, Loader
} from 'lucide-react'
import { supabase, getCurrentLocation, calculateDistance } from '../lib/supabase'
import { useToast } from '../components/Toast'
import RiderSkeleton from '../components/Skeleton'
import './Transport.css'

function Transport() {
  const [riders, setRiders] = useState([])
  const [loading, setLoading] = useState(true)
  const [villageId, setVillageId] = useState(null)
  const toast = useToast()
  const [search, setSearch] = useState('')
  const [availability, setAvailability] = useState('All riders')
  const [pickup, setPickup] = useState('Kibiri')
  const [destination, setDestination] = useState('')
  const [selectedRider, setSelectedRider] = useState(null)
  const [bookingConfirmed, setBookingConfirmed] = useState(false)
  const [userLocation, setUserLocation] = useState(null)
  const [loadingLocation, setLoadingLocation] = useState(false)
  const [locationError, setLocationError] = useState('')
  const [sortByDistance, setSortByDistance] = useState(false)

  // Load riders from database
  useEffect(() => {
    let mounted = true

    async function loadRiders() {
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

        const { data: ridersData, error } = await supabase
          .from('transport_riders')
          .select(`
            id,
            full_name,
            phone_number,
            vehicle_type,
            rating,
            total_trips,
            status,
            availability,
            current_latitude,
            current_longitude
          `)
          .eq('village_id', profile.village_id)
          .eq('status', 'active')
          .order('rating', { ascending: false })

        if (!mounted) return

        if (error) {
          console.error('Failed to load riders:', error)
          toast?.error('Failed to load riders')
          setRiders([])
        } else {
          const colorOptions = ['rider-green', 'rider-blue', 'rider-amber', 'rider-purple']
          const transformed = (ridersData || []).map((rider, index) => {
            const initials = rider.full_name
              .split(' ')
              .filter(Boolean)
              .slice(0, 2)
              .map(part => part[0].toUpperCase())
              .join('') || 'RD'
            
            return {
              id: rider.id,
              name: rider.full_name,
              initials,
              rating: rider.rating ? rider.rating.toFixed(1) : '5.0',
              trips: rider.total_trips || 0,
              location: 'Kibiri area',
              latitude: rider.current_latitude || 0.3476,
              longitude: rider.current_longitude || 32.5825,
              fare: 'UGX 3,000',
              availability: rider.availability === 'available' ? 'Available' : 'On a trip',
              vehicle: rider.vehicle_type || 'Motorcycle',
              color: colorOptions[index % colorOptions.length],
            }
          })
          setRiders(transformed)
        }
      } catch (err) {
        console.error('Riders loading error:', err)
        if (mounted) toast?.error('An error occurred loading riders')
      } finally {
        if (mounted) setLoading(false)
      }
    }

    loadRiders()

    // Real-time subscription
    const channel = supabase
      .channel('riders-changes')
      .on('postgres_changes',
        { event: '*', schema: 'public', table: 'transport_riders' },
        () => {
          loadRiders()
        }
      )
      .subscribe()

    return () => {
      mounted = false
      channel.unsubscribe()
    }
  }, [])

  async function detectUserLocation() {
    setLoadingLocation(true)
    setLocationError('')
    const result = await getCurrentLocation()
    setLoadingLocation(false)
    
    if (result.error) {
      setLocationError('Could not detect location. Using default area.')
    } else {
      setUserLocation(result)
      setSortByDistance(true)
    }
  }

  async function detectUserLocation() {
    setLoadingLocation(true)
    setLocationError('')
    const result = await getCurrentLocation()
    setLoadingLocation(false)
    
    if (result.error) {
      setLocationError('Could not detect location. Using default area.')
    } else {
      setUserLocation(result)
      setSortByDistance(true)
    }
  }

  const filteredRiders = useMemo(() => {
    let filtered = riders.filter(rider => {
      const matchesSearch =
        `${rider.name} ${rider.location}`
          .toLowerCase()
          .includes(search.toLowerCase())

      const matchesAvailability =
        availability === 'All riders' ||
        rider.availability === availability

      return matchesSearch && matchesAvailability
    })

    // Calculate distances and sort if user location is available
    if (userLocation && sortByDistance) {
      filtered = filtered.map(rider => ({
        ...rider,
        distance: calculateDistance(
          userLocation.latitude,
          userLocation.longitude,
          rider.latitude,
          rider.longitude
        )
      })).sort((a, b) => a.distance - b.distance)
    }

    return filtered
  }, [search, availability, userLocation, sortByDistance])

  function openBooking(rider) {
    setSelectedRider(rider)
    setBookingConfirmed(false)
  }

  function closeBooking() {
    setSelectedRider(null)
    setBookingConfirmed(false)
  }

  return (
    <div className="transport-page">
      <section className="transport-hero">
        <div className="transport-hero-content">
          <span className="transport-eyebrow">
            <Navigation size={14} /> KIBIRI COMMUNITY TRANSPORT
          </span>
          <h1>Your journey.<br /><span>Your trusted rider.</span></h1>
          <p>Find local boda boda riders and move around your community with confidence.</p>
          <div className="transport-hero-points">
            <span><ShieldCheck size={15} /> Rider registration</span>
            <span><MapPin size={15} /> Local pickup</span>
            <span><Clock size={15} /> Convenient booking</span>
          </div>
        </div>
        <div className="transport-hero-art">
          <div className="transport-orbit orbit-one" />
          <div className="transport-orbit orbit-two" />
          <div className="transport-bike-icon"><Bike size={104} strokeWidth={1.15} /></div>
          <span className="transport-art-label">MOVE WITH CONFIDENCE</span>
        </div>
      </section>

      <section className="transport-booking-panel">
        <div className="transport-panel-heading">
          <div>
            <span className="transport-eyebrow">PLAN YOUR RIDE</span>
            <h2>Where are you going?</h2>
          </div>
          <span className="transport-panel-icon"><Bike size={20} /></span>
        </div>

        <div className="transport-route-fields">
          <label>
            <span><span className="route-dot pickup-dot" /> Pickup location</span>
            <input
              value={pickup}
              onChange={event => setPickup(event.target.value)}
              placeholder="Where should the rider pick you up?"
            />
          </label>
          <div className="route-connector"><span /></div>
          <label>
            <span><MapPin size={14} /> Destination</span>
            <input
              value={destination}
              onChange={event => setDestination(event.target.value)}
              id="transport-destination"
              placeholder="Where would you like to go?"
            />
          </label>
          <button
            className="transport-find-button"
            onClick={() => {
              if (!destination.trim()) {
                document.getElementById('transport-destination')?.focus()
                return
              }
              setSearch('')
              setAvailability('Available')
            }}
          >
            Find a rider <ArrowRight size={17} />
          </button>
        </div>
        <p className="transport-demo-note">
          <MapPin size={13} /> Booking preview for Kibiri. Live routes and fare estimates will be connected later.
        </p>
      </section>

      <section className="transport-riders-section">
        <div className="transport-section-heading">
          <div>
            <span className="transport-eyebrow">YOUR LOCAL RIDERS</span>
            <h2>Find a boda rider</h2>
            <p>Explore riders serving your community.</p>
          </div>
          <div className="transport-rider-count">
            <Users size={16} /> {filteredRiders.length} riders
          </div>
        </div>

        <div className="transport-filters">
          <label className="transport-search">
            <Search size={17} />
            <input
              value={search}
              onChange={event => setSearch(event.target.value)}
              placeholder="Search by rider or location..."
            />
          </label>
          <label className="transport-filter-select">
            <SlidersHorizontal size={16} />
            <select value={availability} onChange={event => setAvailability(event.target.value)}>
              <option>All riders</option>
              <option>Available</option>
              <option>On a trip</option>
            </select>
          </label>
          <button 
            className="transport-location-button" 
            onClick={detectUserLocation}
            disabled={loadingLocation}
            title="Detect my location"
          >
            {loadingLocation ? <Loader size={16} className="spinner" /> : <Crosshair size={16} />}
            {userLocation ? 'Location detected' : 'Find nearby riders'}
          </button>
        </div>

        {locationError && (
          <div className="transport-location-notice">
            <MapPin size={15} /> {locationError}
          </div>
        )}

        {userLocation && (
          <div className="transport-location-active">
            <Navigation size={15} /> Showing riders sorted by distance from your location
            <button onClick={() => { setSortByDistance(false); setUserLocation(null) }}>
              <X size={14} /> Clear
            </button>
          </div>
        )}

        <div className="transport-rider-grid">
          {loading ? (
            [1, 2, 3].map(i => <RiderSkeleton key={i} />)
          ) : filteredRiders.map((rider, index) => (
            <motion.article
              key={rider.id}
              className="transport-rider-card"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.06 }}
            >
              <div className="rider-card-top">
                <div className={`rider-avatar ${rider.color}`}>{rider.initials}</div>
                <div className="rider-status">
                  <span className={rider.availability === 'Available' ? 'status-available' : 'status-busy'} />
                  {rider.availability}
                </div>
              </div>

              <div className="rider-name-row">
                <h3>{rider.name}</h3>
                <span className="rider-demo-label">DEMO PROFILE</span>
              </div>

              <div className="rider-rating">
                <Star size={14} fill="currentColor" />
                <strong>{rider.rating}</strong>
                <span>· {rider.trips} sample trips</span>
              </div>

              <div className="rider-details">
                <span><MapPin size={14} /> {rider.location}</span>
                {rider.distance && (
                  <span className="rider-distance">
                    <Navigation size={14} /> {rider.distance.toFixed(1)} km away
                  </span>
                )}
                <span><Bike size={14} /> {rider.vehicle}</span>
              </div>

              <div className="rider-card-footer">
                <div>
                  <span>Example fare from</span>
                  <strong>{rider.fare}</strong>
                </div>
                <button
                  disabled={rider.availability !== 'Available'}
                  onClick={() => openBooking(rider)}
                >
                  {rider.availability === 'Available' ? 'Book ride' : 'Unavailable'}
                  <ArrowRight size={15} />
                </button>
              </div>
            </motion.article>
          ))}
        </div>

        {!loading && filteredRiders.length === 0 && (
          <div className="transport-empty">
            <Search size={26} />
            <strong>No riders found</strong>
            <p>Try a different name, location or availability filter.</p>
            <button onClick={() => { setSearch(''); setAvailability('All riders') }}>
              Clear filters
            </button>
          </div>
        )}
      </section>

      <section className="transport-safety-note">
        <div className="transport-safety-icon"><ShieldCheck size={22} /></div>
        <div>
          <strong>Your safety matters.</strong>
          <p>Village Connect will introduce rider identity checks, registration and community reporting before live bookings are enabled.</p>
        </div>
      </section>

      <AnimatePresence>
        {selectedRider && (
          <motion.div
            className="transport-modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeBooking}
          >
            <motion.div
              className="transport-booking-modal"
              initial={{ opacity: 0, y: 20, scale: .98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20 }}
              onClick={event => event.stopPropagation()}
            >
              <div className="transport-modal-heading">
                <div>
                  <span className="transport-eyebrow">RIDE REQUEST</span>
                  <h2>Book your ride</h2>
                </div>
                <button onClick={closeBooking} aria-label="Close booking">
                  <X size={20} />
                </button>
              </div>

              {bookingConfirmed ? (
                <div className="transport-confirmation">
                  <CheckCircle2 size={42} />
                  <h3>Request preview created</h3>
                  <p>This is a demonstration only. No rider has been contacted and no booking has been made.</p>
                  <button onClick={closeBooking}>Done</button>
                </div>
              ) : (
                <>
                  <div className="transport-selected-rider">
                    <div className={`rider-avatar ${selectedRider.color}`}>{selectedRider.initials}</div>
                    <div>
                      <strong>{selectedRider.name}</strong>
                      <span><Star size={13} fill="currentColor" /> {selectedRider.rating} · Sample rider</span>
                    </div>
                  </div>

                  <div className="transport-modal-fields">
                    <label>
                      Pickup location
                      <input value={pickup} onChange={event => setPickup(event.target.value)} placeholder="Enter pickup location" />
                    </label>
                    <label>
                      Destination
                      <input value={destination} onChange={event => setDestination(event.target.value)} placeholder="Enter your destination" />
                    </label>
                  </div>

                  <div className="transport-fare-preview">
                    <span>Example fare</span>
                    <strong>{selectedRider.fare}</strong>
                  </div>

                  <button
                    className="transport-confirm-button"
                    disabled={!pickup.trim() || !destination.trim()}
                    onClick={() => setBookingConfirmed(true)}
                  >
                    Preview booking request <ArrowRight size={16} />
                  </button>
                </>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default Transport
