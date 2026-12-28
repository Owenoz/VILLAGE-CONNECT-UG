import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Landmark, ShieldCheck, Megaphone, FileText, AlertTriangle,
  MapPin, CalendarDays, ArrowRight, Plus, X, CheckCircle2,
  Users, Droplets, Construction, Trash2, Lightbulb
} from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useToast } from '../components/Toast'
import './VillageOffice.css'

const issueTypes = [
  { name: 'Roads & drainage', icon: Construction },
  { name: 'Water supply', icon: Droplets },
  { name: 'Waste & sanitation', icon: Trash2 },
  { name: 'Street lighting', icon: Lightbulb },
  { name: 'Community safety', icon: ShieldCheck },
  { name: 'Other concern', icon: FileText },
]

function VillageOffice() {
  const [announcements, setAnnouncements] = useState([])
  const [leaders, setLeaders] = useState([])
  const [loading, setLoading] = useState(true)
  const [villageId, setVillageId] = useState(null)
  const toast = useToast()
  const [activeTab, setActiveTab] = useState('Announcements')
  const [showReport, setShowReport] = useState(false)
  const [reportSubmitted, setReportSubmitted] = useState(false)
  const [reportType, setReportType] = useState('Roads & drainage')
  const [reportLocation, setReportLocation] = useState('')
  const [reportDescription, setReportDescription] = useState('')
  const [anonymous, setAnonymous] = useState(false)

  // Load village data
  useEffect(() => {
    let mounted = true

    async function loadVillageData() {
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

        // Load announcements
        const { data: announcementsData, error: announcementsError } = await supabase
          .from('village_announcements')
          .select('*')
          .eq('village_id', profile.village_id)
          .eq('status', 'active')
          .order('created_at', { ascending: false })

        if (announcementsError) {
          console.error('Failed to load announcements:', announcementsError)
        } else {
          setAnnouncements(announcementsData || [])
        }

        // Load leaders
        const { data: leadersData, error: leadersError } = await supabase
          .from('village_leaders')
          .select('*')
          .eq('village_id', profile.village_id)
          .eq('status', 'active')
          .order('created_at', { ascending: true })

        if (leadersError) {
          console.error('Failed to load leaders:', leadersError)
        } else {
          setLeaders(leadersData || [])
        }

      } catch (err) {
        console.error('Village data loading error:', err)
        if (mounted) toast?.error('Failed to load village office data')
      } finally {
        if (mounted) setLoading(false)
      }
    }

    loadVillageData()

    return () => {
      mounted = false
    }
  }, [])

  async function submitReport(event) {
    event.preventDefault()

    if (!villageId) {
      toast?.error('You must be assigned to a village to submit reports')
      return
    }

    const { data: { session } } = await supabase.auth.getSession()
    if (!session?.user) {
      toast?.error('You must be signed in to submit reports')
      return
    }

    try {
      const { error } = await supabase
        .from('village_reports')
        .insert({
          user_id: anonymous ? null : session.user.id,
          village_id: villageId,
          report_type: reportType,
          location: reportLocation.trim(),
          description: reportDescription.trim(),
          is_anonymous: anonymous,
          status: 'submitted',
          priority: 'normal'
        })

      if (error) throw error

      toast?.success('Report submitted successfully!')
      setReportSubmitted(true)
    } catch (error) {
      console.error('Failed to submit report:', error)
      toast?.error('Failed to submit report. Please try again.')
    }
  }

  function closeReport() {
    setShowReport(false)
    setReportSubmitted(false)
    setReportLocation('')
    setReportDescription('')
    setAnonymous(false)
  }

  return (
    <div className="office-page">
      <section className="office-hero">
        <div className="office-hero-content">
          <span className="office-eyebrow">
            <Landmark size={14} /> YOUR COMMUNITY, YOUR VOICE
          </span>
          <h1>Your village.<br /><span>Your office.</span></h1>
          <p>Stay informed, connect with community leadership and help shape the future of Kibiri.</p>
          <div className="office-hero-actions">
            <button onClick={() => { setShowReport(true); setReportSubmitted(false) }}>
              <Plus size={17} /> Report a community issue
            </button>
            <button className="office-secondary-action" onClick={() => setActiveTab('Announcements')}>
              <Megaphone size={17} /> View announcements
            </button>
          </div>
        </div>
        <div className="office-hero-art">
          <div className="office-art-ring office-ring-one" />
          <div className="office-art-ring office-ring-two" />
          <div className="office-art-icon"><Landmark size={85} strokeWidth={1.15} /></div>
          <span>COMMUNITY FIRST</span>
        </div>
      </section>

      <section className="office-stats">
        <div className="office-stat">
          <span className="office-stat-icon"><Megaphone size={19} /></span>
          <div><strong>03</strong><span>Sample notices</span></div>
        </div>
        <div className="office-stat">
          <span className="office-stat-icon"><Users size={19} /></span>
          <div><strong>Community</strong><span>Leadership</span></div>
        </div>
        <div className="office-stat">
          <span className="office-stat-icon"><FileText size={19} /></span>
          <div><strong>Open</strong><span>Issue reporting</span></div>
        </div>
      </section>

      <div className="office-main-grid">
        <section className="office-primary">
          <div className="office-tabs">
            {['Announcements', 'Leadership'].map(tab => (
              <button
                key={tab}
                className={activeTab === tab ? 'office-tab-active' : ''}
                onClick={() => setActiveTab(tab)}
              >
                {tab === 'Announcements' ? <Megaphone size={16} /> : <Users size={16} />}
                {tab}
              </button>
            ))}
          </div>

          {activeTab === 'Announcements' ? (
            <div className="office-announcements">
              <div className="office-section-title">
                <div>
                  <h2>Official announcements</h2>
                  <p>Important updates for the Kibiri community.</p>
                </div>
                <span className="office-live-label"><span /> COMMUNITY NOTICES</span>
              </div>

              {loading ? (
                <div className="office-notice-card">Loading announcements...</div>
              ) : announcements.length > 0 ? announcements.map((notice, index) => (
                <motion.article
                  className="office-notice-card"
                  key={notice.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * .06 }}
                >
                  <div className="notice-icon">
                    {notice.priority === 'Important'
                      ? <CalendarDays size={20} />
                      : <Megaphone size={20} />}
                  </div>
                  <div className="notice-content">
                    <div className="notice-meta">
                      <span>{notice.category}</span>
                      {notice.priority === 'Important' && <strong>IMPORTANT</strong>}
                    </div>
                    <h3>{notice.title}</h3>
                    <p>{notice.description}</p>
                    <div className="notice-footer">
                      <span><CalendarDays size={13} /> {notice.date}</span>
                      <span><MapPin size={13} /> {notice.location}</span>
                    </div>
                  </div>
                  <span className="notice-demo">SAMPLE</span>
                </motion.article>
              )) : (
                <div className="office-notice-card">
                  <p>No announcements at this time.</p>
                </div>
              )}
            </div>
          ) : (
            <div className="office-leadership">
              <div className="office-section-title">
                <div>
                  <h2>Community leadership</h2>
                  <p>Learn about the roles serving your community.</p>
                </div>
              </div>
              {loading ? (
                <div className="office-leader-card">Loading leaders...</div>
              ) : leaders.length > 0 ? (
              <div className="office-leader-list">{leaders.map((leader, index) => (
                  <motion.article
                    className="office-leader-card"
                    key={leader.initials}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * .06 }}
                  >
                    <div className="leader-avatar">{leader.initials}</div>
                    <div className="leader-info">
                      <strong>{leader.name}</strong>
                      <span>{leader.position}</span>
                      <p>{leader.description}</p>
                    </div>
                    <span className="leader-demo">ROLE PREVIEW</span>
                  </motion.article>
                ))}
              </div>
              ) : (
                <div className="office-leader-card">
                  <p>No leaders listed at this time.</p>
                </div>
              )}
              <div className="office-information-note">
                <ShieldCheck size={19} />
                <p>Leadership names and contact details will appear here after they are confirmed and verified.</p>
              </div>
            </div>
          )}
        </section>

        <aside className="office-sidebar">
          <section className="office-side-card">
            <div className="office-side-heading">
              <div>
                <span className="office-eyebrow">COMMUNITY SUPPORT</span>
                <h3>Raise your voice</h3>
              </div>
              <span className="office-side-icon"><FileText size={18} /></span>
            </div>
            <p>Noticed something that needs attention? Send a report to the community office.</p>
            <button className="office-report-button" onClick={() => { setShowReport(true); setReportSubmitted(false) }}>
              Submit a report <ArrowRight size={16} />
            </button>
            <div className="office-side-divider" />
            <div className="office-report-types">
              <span>REPORT CATEGORIES</span>
              {issueTypes.slice(0, 4).map(type => {
                const Icon = type.icon
                return <div key={type.name}><Icon size={15} /> {type.name}</div>
              })}
            </div>
          </section>

          <section className="office-side-card office-emergency-card">
            <div className="office-emergency-heading">
              <AlertTriangle size={19} />
              <h3>Emergency information</h3>
            </div>
            <p>For immediate danger, seek help from the appropriate local emergency services or trusted authorities.</p>
            <div className="office-emergency-warning">
              Contact details for local responders have not yet been confirmed.
            </div>
          </section>

          <section className="office-side-card office-help-card">
            <span className="office-eyebrow">HOW IT WORKS</span>
            <h3>Community action starts here.</h3>
            <div><span>01</span> Residents raise concerns.</div>
            <div><span>02</span> Reports reach authorised leaders.</div>
            <div><span>03</span> Updates keep residents informed.</div>
          </section>
        </aside>
      </div>

      <AnimatePresence>
        {showReport && (
          <motion.div
            className="office-modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeReport}
          >
            <motion.div
              className="office-report-modal"
              initial={{ opacity: 0, y: 18, scale: .98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 18 }}
              onClick={event => event.stopPropagation()}
            >
              <div className="office-modal-heading">
                <div>
                  <span className="office-eyebrow">COMMUNITY FEEDBACK</span>
                  <h2>Report an issue</h2>
                  <p>Help us understand what's happening in your area.</p>
                </div>
                <button onClick={closeReport} aria-label="Close report form"><X size={20} /></button>
              </div>

              {reportSubmitted ? (
                <div className="office-report-success">
                  <CheckCircle2 size={43} />
                  <h3>Report captured</h3>
                  <p>Your report has been captured in this demonstration. It has not been sent to village leadership.</p>
                  <button onClick={closeReport}>Done</button>
                </div>
              ) : (
                <form className="office-report-form" onSubmit={submitReport}>
                  <label>
                    What is the issue about?
                    <select value={reportType} onChange={event => setReportType(event.target.value)}>
                      {issueTypes.map(type => <option key={type.name}>{type.name}</option>)}
                    </select>
                  </label>
                  <label>
                    Where is it happening?
                    <input
                      required
                      value={reportLocation}
                      onChange={event => setReportLocation(event.target.value)}
                      placeholder="e.g. Near Kibiri trading centre"
                    />
                  </label>
                  <label>
                    Describe the issue
                    <textarea
                      required
                      value={reportDescription}
                      onChange={event => setReportDescription(event.target.value)}
                      placeholder="Tell us what happened and how it affects the community..."
                      rows={4}
                    />
                  </label>
                  <label className="office-anonymous-option">
                    <input
                      type="checkbox"
                      checked={anonymous}
                      onChange={event => setAnonymous(event.target.checked)}
                    />
                    Submit anonymously in the future
                  </label>
                  <p className="office-privacy-note">
                    This is a local preview. Anonymous reporting and secure submission will be implemented with the backend.
                  </p>
                  <button className="office-report-button" type="submit">
                    Submit report preview <ArrowRight size={16} />
                  </button>
                </form>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default VillageOffice
