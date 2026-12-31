import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import {
  User, Camera, Mail, MapPin, Calendar, Edit3, Save, X,
  Shield, CheckCircle2, Upload
} from 'lucide-react'
import { supabase, uploadImage } from '../lib/supabase'
import ImageUploader from '../components/ImageUploader'
import './Profile.css'

export default function Profile() {
  const [profile, setProfile] = useState(null)
  const [village, setVillage] = useState(null)
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [uploadingAvatar, setUploadingAvatar] = useState(false)
  
  // Form fields
  const [fullName, setFullName] = useState('')
  const [username, setUsername] = useState('')
  const [bio, setBio] = useState('')
  const [phoneNumber, setPhoneNumber] = useState('')
  const [avatarUrl, setAvatarUrl] = useState(null)
  const [avatarPath, setAvatarPath] = useState(null)
  
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    loadProfile()
  }, [])

  async function loadProfile() {
    try {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session?.user) {
        setLoading(false)
        return
      }

      const { data: profileData, error: profileError } = await supabase
        .from('profiles')
        .select(`
          *,
          village:villages(name, district)
        `)
        .eq('id', session.user.id)
        .single()

      if (profileError) throw profileError

      setProfile(profileData)
      setVillage(profileData.village)
      setFullName(profileData.full_name || '')
      setUsername(profileData.username || '')
      setBio(profileData.bio || '')
      setPhoneNumber(profileData.phone_number || '')
      setAvatarUrl(profileData.avatar_url)
      setAvatarPath(profileData.avatar_path)
    } catch (err) {
      console.error('Failed to load profile:', err)
      setError('Failed to load profile')
    } finally {
      setLoading(false)
    }
  }

  async function handleAvatarUpload(file) {
    setUploadingAvatar(true)
    setError('')
    
    try {
      const result = await uploadImage(file, 'profiles', 'avatars')
      
      if (result.error) {
        throw result.error
      }

      setAvatarUrl(result.url)
      setAvatarPath(result.path)

      // Save immediately to database
      const { data: { session } } = await supabase.auth.getSession()
      if (!session?.user) throw new Error('Not authenticated')

      const { error: updateError } = await supabase
        .from('profiles')
        .update({
          avatar_url: result.url,
          avatar_path: result.path,
          updated_at: new Date().toISOString()
        })
        .eq('id', session.user.id)

      if (updateError) throw updateError

      setSuccess('Profile picture updated!')
      setTimeout(() => setSuccess(''), 3000)
    } catch (err) {
      console.error('Avatar upload failed:', err)
      setError(err.message || 'Failed to upload profile picture')
    } finally {
      setUploadingAvatar(false)
    }
  }

  function handleAvatarRemove() {
    setAvatarUrl(null)
    setAvatarPath(null)
  }

  async function saveProfile() {
    setSaving(true)
    setError('')
    setSuccess('')

    try {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session?.user) throw new Error('Not authenticated')

      const updates = {
        full_name: fullName.trim(),
        username: username.trim().toLowerCase(),
        bio: bio.trim(),
        phone_number: phoneNumber.trim(),
        avatar_url: avatarUrl,
        avatar_path: avatarPath,
        updated_at: new Date().toISOString()
      }

      const { error: updateError } = await supabase
        .from('profiles')
        .update(updates)
        .eq('id', session.user.id)

      if (updateError) throw updateError

      setProfile(prev => ({ ...prev, ...updates }))
      setSuccess('Profile updated successfully!')
      setEditing(false)
      setTimeout(() => setSuccess(''), 3000)
    } catch (err) {
      console.error('Failed to save profile:', err)
      setError(err.message || 'Failed to save profile')
    } finally {
      setSaving(false)
    }
  }

  function cancelEdit() {
    setEditing(false)
    setFullName(profile?.full_name || '')
    setUsername(profile?.username || '')
    setBio(profile?.bio || '')
    setPhoneNumber(profile?.phone_number || '')
    setAvatarUrl(profile?.avatar_url)
    setAvatarPath(profile?.avatar_path)
    setError('')
  }

  if (loading) {
    return (
      <div className="profile-page">
        <div className="profile-loading">Loading profile...</div>
      </div>
    )
  }

  if (!profile) {
    return (
      <div className="profile-page">
        <div className="profile-error">Please sign in to view your profile</div>
      </div>
    )
  }

  return (
    <div className="profile-page">
      <div className="profile-header">
        <div>
          <span className="profile-eyebrow">
            <User size={14} /> MY PROFILE
          </span>
          <h1>Your profile</h1>
          <p>Manage your personal information and community presence</p>
        </div>
        {!editing && (
          <button className="profile-edit-button" onClick={() => setEditing(true)}>
            <Edit3 size={16} /> Edit profile
          </button>
        )}
      </div>

      {error && (
        <motion.div 
          className="profile-alert profile-alert-error"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          {error}
        </motion.div>
      )}

      {success && (
        <motion.div 
          className="profile-alert profile-alert-success"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <CheckCircle2 size={16} /> {success}
        </motion.div>
      )}

      <div className="profile-content">
        <section className="profile-card profile-avatar-card">
          <div className="profile-avatar-section">
            {avatarUrl ? (
              <div className="profile-avatar-preview">
                <img src={avatarUrl} alt={fullName} />
                {editing && (
                  <button 
                    className="profile-avatar-remove"
                    onClick={handleAvatarRemove}
                    aria-label="Remove photo"
                  >
                    <X size={16} />
                  </button>
                )}
              </div>
            ) : (
              <div className="profile-avatar-placeholder">
                <User size={48} />
              </div>
            )}
            
            {editing && (
              <div className="profile-avatar-upload">
                <ImageUploader
                  onUpload={handleAvatarUpload}
                  onRemove={handleAvatarRemove}
                  currentImage={avatarUrl}
                  maxSize={2}
                  compact
                />
                <p>
                  <Camera size={14} />
                  {uploadingAvatar ? 'Uploading...' : 'Upload profile picture'}
                </p>
              </div>
            )}
          </div>

          <div className="profile-badges">
            {profile.verified && (
              <div className="profile-badge profile-badge-verified">
                <Shield size={14} /> Verified
              </div>
            )}
            <div className="profile-badge profile-badge-role">
              {profile.role || 'Member'}
            </div>
          </div>
        </section>

        <section className="profile-card profile-info-card">
          <h2>Personal Information</h2>
          
          {editing ? (
            <div className="profile-form">
              <div className="profile-field">
                <label>Full Name</label>
                <input
                  type="text"
                  value={fullName}
                  onChange={e => setFullName(e.target.value)}
                  placeholder="Your full name"
                  required
                />
              </div>

              <div className="profile-field">
                <label>Username</label>
                <div className="profile-username-input">
                  <span>@</span>
                  <input
                    type="text"
                    value={username}
                    onChange={e => setUsername(e.target.value)}
                    placeholder="username"
                    required
                  />
                </div>
              </div>

              <div className="profile-field">
                <label>Bio</label>
                <textarea
                  value={bio}
                  onChange={e => setBio(e.target.value)}
                  placeholder="Tell the community about yourself..."
                  rows={3}
                />
              </div>

              <div className="profile-field">
                <label>Phone Number</label>
                <input
                  type="tel"
                  value={phoneNumber}
                  onChange={e => setPhoneNumber(e.target.value)}
                  placeholder="+256 xxx xxx xxx"
                />
              </div>

              <div className="profile-actions">
                <button
                  className="profile-cancel-button"
                  onClick={cancelEdit}
                  disabled={saving}
                >
                  Cancel
                </button>
                <button
                  className="profile-save-button"
                  onClick={saveProfile}
                  disabled={saving || !fullName.trim() || !username.trim()}
                >
                  <Save size={16} />
                  {saving ? 'Saving...' : 'Save changes'}
                </button>
              </div>
            </div>
          ) : (
            <div className="profile-view">
              <div className="profile-info-row">
                <User size={16} />
                <div>
                  <span>Full Name</span>
                  <strong>{profile.full_name || 'Not set'}</strong>
                </div>
              </div>

              <div className="profile-info-row">
                <span className="profile-at">@</span>
                <div>
                  <span>Username</span>
                  <strong>@{profile.username || 'Not set'}</strong>
                </div>
              </div>

              {profile.bio && (
                <div className="profile-info-row">
                  <Edit3 size={16} />
                  <div>
                    <span>Bio</span>
                    <strong>{profile.bio}</strong>
                  </div>
                </div>
              )}

              {profile.phone_number && (
                <div className="profile-info-row">
                  <Mail size={16} />
                  <div>
                    <span>Phone Number</span>
                    <strong>{profile.phone_number}</strong>
                  </div>
                </div>
              )}

              <div className="profile-info-row">
                <MapPin size={16} />
                <div>
                  <span>Village</span>
                  <strong>{village?.name || 'Not assigned'}, {village?.district || ''}</strong>
                </div>
              </div>

              <div className="profile-info-row">
                <Calendar size={16} />
                <div>
                  <span>Member since</span>
                  <strong>{new Date(profile.created_at).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  })}</strong>
                </div>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
