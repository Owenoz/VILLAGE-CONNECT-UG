import { useMemo, useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import {
  Search, SlidersHorizontal, MapPin, Plus, Heart, ArrowUpRight,
  ShoppingBag, X, Tag, MessageCircle, Store
} from 'lucide-react'
import { supabase, uploadImage } from '../lib/supabase'
import ImageUploader from '../components/ImageUploader'
import { useToast } from '../components/Toast'
import ProductSkeleton from '../components/Skeleton'
import './Marketplace.css'

const categories = ['All items', 'Food & Produce', 'Agriculture', 'Electronics', 'Fashion', 'Home & Living']

const money = value => `UGX ${Number(value).toLocaleString('en-UG')}`

const colorPalette = ['rose', 'blue', 'purple', 'green', 'gold']
const emojiPalette = ['🛍️', '🥑', '🌽', '🍅', '🥚', '🍌', '🧺', '📱', '👕', '🪑']

export default function Marketplace() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [villageId, setVillageId] = useState(null)
  const toast = useToast()
  const [activeCategory, setActiveCategory] = useState('All items')
  const [search, setSearch] = useState('')
  const [favorites, setFavorites] = useState([])
  const [selectedProduct, setSelectedProduct] = useState(null)
  const [showListingForm, setShowListingForm] = useState(false)
  const [form, setForm] = useState({ name: '', category: 'Food & Produce', price: '', unit: 'each', description: '', image: null, imagePath: null })
  const [uploadingImage, setUploadingImage] = useState(false)

  // Load user's village and marketplace listings
  useEffect(() => {
    let mounted = true

    async function loadMarketplace() {
      try {
        // Get current user's village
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

        // Load marketplace listings
        const { data: listings, error } = await supabase
          .from('marketplace_listings')
          .select(`
            id,
            title,
            description,
            category,
            price,
            price_unit,
            image_url,
            image_path,
            created_at,
            seller:profiles!marketplace_listings_user_id_fkey (
              full_name,
              username
            )
          `)
          .eq('village_id', profile.village_id)
          .eq('status', 'active')
          .order('created_at', { ascending: false })

        if (!mounted) return

        if (error) {
          console.error('Failed to load marketplace:', error)
          toast?.error('Failed to load marketplace listings')
          setProducts([])
        } else {
          // Transform listings to match component format
          const transformed = (listings || []).map((listing, index) => {
            const sellerName = listing.seller?.full_name || listing.seller?.username || 'Community member'
            const initials = sellerName
              .split(' ')
              .filter(Boolean)
              .slice(0, 2)
              .map(part => part[0].toUpperCase())
              .join('') || 'CM'
            
            return {
              id: listing.id,
              name: listing.title,
              category: listing.category,
              price: Number(listing.price),
              unit: listing.price_unit || 'each',
              seller: sellerName,
              location: 'Kibiri',
              initials,
              color: colorPalette[index % colorPalette.length],
              emoji: emojiPalette[index % emojiPalette.length],
              image: listing.image_url,
              imagePath: listing.image_path,
              description: listing.description || 'Contact the seller for more information.'
            }
          })
          setProducts(transformed)
        }
      } catch (err) {
        console.error('Marketplace loading error:', err)
        if (mounted) toast?.error('An error occurred loading the marketplace')
      } finally {
        if (mounted) setLoading(false)
      }
    }

    loadMarketplace()

    // Real-time subscription for new listings
    const channel = supabase
      .channel('marketplace-changes')
      .on('postgres_changes', 
        { event: '*', schema: 'public', table: 'marketplace_listings' },
        () => {
          loadMarketplace()
        }
      )
      .subscribe()

    return () => {
      mounted = false
      channel.unsubscribe()
    }
  }, [])

  const filteredProducts = useMemo(() => {
    const term = search.toLowerCase().trim()
    return products.filter(product => {
      const matchesCategory = activeCategory === 'All items' || product.category === activeCategory
      const matchesSearch = !term || [product.name, product.category, product.seller, product.location]
        .some(value => value.toLowerCase().includes(term))
      return matchesCategory && matchesSearch
    })
  }, [products, activeCategory, search])

  function toggleFavorite(id) {
    setFavorites(current => current.includes(id)
      ? current.filter(item => item !== id)
      : [...current, id])
  }

  async function handleImageUpload(file) {
    setUploadingImage(true)
    const result = await uploadImage(file, 'marketplace', 'products')
    setUploadingImage(false)
    
    if (result.error) {
      alert(result.error.message || 'Failed to upload image')
      throw result.error
    }
    
    setForm(prev => ({ ...prev, image: result.url, imagePath: result.path }))
  }

  function handleImageRemove() {
    setForm(prev => ({ ...prev, image: null, imagePath: null }))
  }

  async function publishListing(event) {
    event.preventDefault()
    if (!form.name.trim() || !form.price || Number(form.price) <= 0) return

    if (!villageId) {
      toast?.error('You must be assigned to a village to create listings')
      return
    }

    const { data: { session } } = await supabase.auth.getSession()
    if (!session?.user) {
      toast?.error('You must be signed in to create listings')
      return
    }

    try {
      const { data, error } = await supabase
        .from('marketplace_listings')
        .insert({
          user_id: session.user.id,
          village_id: villageId,
          title: form.name.trim(),
          description: form.description.trim() || 'Contact the seller for more information.',
          category: form.category,
          price: Number(form.price),
          price_unit: form.unit.trim() || 'each',
          image_url: form.image,
          image_path: form.imagePath,
          status: 'active'
        })
        .select(`
          id,
          title,
          description,
          category,
          price,
          price_unit,
          image_url,
          image_path,
          created_at,
          seller:profiles!marketplace_listings_user_id_fkey (
            full_name,
            username
          )
        `)
        .single()

      if (error) throw error

      toast?.success('Listing published successfully!')
      setShowListingForm(false)
      setForm({ name: '', category: 'Food & Produce', price: '', unit: 'each', description: '', image: null, imagePath: null })
    } catch (error) {
      console.error('Failed to publish listing:', error)
      toast?.error('Failed to publish listing. Please try again.')
    }
  }

  return (
    <motion.section
      className="marketplace-page"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <div className="market-hero">
        <div className="market-hero-copy">
          <span className="market-eyebrow">THE LOCAL MARKETPLACE</span>
          <h1>Buy local. <span>Grow together.</span></h1>
          <p>Discover products, support local businesses and trade with people in your community.</p>
          <button type="button" className="market-primary-button" onClick={() => setShowListingForm(true)}>
            <Plus size={18} /> Sell something
          </button>
        </div>
        <div className="market-hero-art" aria-hidden="true">
          <div className="market-art-circle">🛍️</div>
          <span className="market-art-float one">🥑</span>
          <span className="market-art-float two">🌽</span>
          <span className="market-art-float three">🍅</span>
        </div>
      </div>

      <div className="market-section-heading">
        <div>
          <span className="market-eyebrow">COMMUNITY COMMERCE</span>
          <h2>Explore the marketplace</h2>
          <p>Find something useful from a seller near you.</p>
        </div>
        <div className="market-location"><MapPin size={15} /> Kibiri community</div>
      </div>

      <div className="market-search-row">
        <label className="market-search">
          <Search size={18} />
          <input
            value={search}
            onChange={event => setSearch(event.target.value)}
            placeholder="Search products, sellers or categories..."
          />
          {search && <button type="button" onClick={() => setSearch('')} aria-label="Clear search"><X size={16} /></button>}
        </label>
        <span className="market-filter-label"><SlidersHorizontal size={16} /> Filter by category</span>
      </div>

      <div className="market-categories">
        {categories.map(category => (
          <button
            type="button"
            key={category}
            className={activeCategory === category ? 'active' : ''}
            onClick={() => setActiveCategory(category)}
          >
            {category}
          </button>
        ))}
      </div>

      <div className="market-results-heading">
        <h3>{activeCategory === 'All items' ? 'Recent listings' : activeCategory}</h3>
        <span>{filteredProducts.length} {filteredProducts.length === 1 ? 'item' : 'items'}</span>
      </div>

      {loading ? (
        <div className="market-product-grid">
          {[1, 2, 3, 4].map(i => <ProductSkeleton key={i} />)}
        </div>
      ) : filteredProducts.length > 0 ? (
        <div className="market-product-grid">
          {filteredProducts.map(product => (
            <article className="market-product-card" key={product.id}>
              <button
                type="button"
                className={`market-favorite ${favorites.includes(product.id) ? 'favorited' : ''}`}
                onClick={() => toggleFavorite(product.id)}
                aria-label={favorites.includes(product.id) ? 'Remove from saved items' : 'Save item'}
              >
                <Heart size={17} fill={favorites.includes(product.id) ? 'currentColor' : 'none'} />
              </button>
              <button type="button" className="market-product-visual" onClick={() => setSelectedProduct(product)}>
                {product.image ? (
                  <img src={product.image} alt={product.name} className="product-image" />
                ) : (
                  <span>{product.emoji}</span>
                )}
                <small>{product.category}</small>
              </button>
              <div className="market-product-details">
                <h4>{product.name}</h4>
                <div className="market-price">{money(product.price)} <span>{product.unit}</span></div>
                <div className="market-seller">
                  <span className={`market-seller-avatar ${product.color}`}>{product.initials}</span>
                  <span><strong>{product.seller}</strong><small><MapPin size={11} /> {product.location}</small></span>
                </div>
                <button type="button" className="market-view-button" onClick={() => setSelectedProduct(product)}>
                  View details <ArrowUpRight size={15} />
                </button>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="market-empty">
          <ShoppingBag size={30} />
          <h3>No listings found</h3>
          <p>Try another search or category, or be the first to list this kind of product.</p>
          <button type="button" onClick={() => setShowListingForm(true)}>Create a listing</button>
        </div>
      )}

      <div className="market-seller-banner">
        <div className="market-seller-icon"><Store size={23} /></div>
        <div>
          <h3>Have something to sell?</h3>
          <p>Reach people in your community by creating a local listing.</p>
        </div>
        <button type="button" onClick={() => setShowListingForm(true)}>Create a listing <ArrowUpRight size={15} /></button>
      </div>

      {selectedProduct && (
        <div className="market-modal-backdrop" onMouseDown={event => {
          if (event.target === event.currentTarget) setSelectedProduct(null)
        }}>
          <section className="market-modal" role="dialog" aria-modal="true" aria-labelledby="market-detail-title">
            <button type="button" className="market-modal-close" onClick={() => setSelectedProduct(null)} aria-label="Close"><X size={20} /></button>
            <div className="market-detail-art">
              {selectedProduct.image ? (
                <img src={selectedProduct.image} alt={selectedProduct.name} className="product-detail-image" />
              ) : (
                selectedProduct.emoji
              )}
            </div>
            <span className="market-eyebrow">{selectedProduct.category}</span>
            <h2 id="market-detail-title">{selectedProduct.name}</h2>
            <div className="market-detail-price">{money(selectedProduct.price)} <span>{selectedProduct.unit}</span></div>
            <p className="market-detail-description">{selectedProduct.description}</p>
            <div className="market-detail-seller">
              <span className={`market-seller-avatar ${selectedProduct.color}`}>{selectedProduct.initials}</span>
              <span><strong>{selectedProduct.seller}</strong><small><MapPin size={12} /> {selectedProduct.location}</small></span>
            </div>
            <p className="market-demo-note">Preview listing: seller contact and in-app transactions will be enabled when accounts and messaging are connected.</p>
            <button type="button" className="market-primary-button market-contact-button" onClick={() => setSelectedProduct(null)}>
              <MessageCircle size={17} /> Close listing
            </button>
          </section>
        </div>
      )}

      {showListingForm && (
        <div className="market-modal-backdrop" onMouseDown={event => {
          if (event.target === event.currentTarget) setShowListingForm(false)
        }}>
          <form className="market-modal market-listing-form" onSubmit={publishListing}>
            <button type="button" className="market-modal-close" onClick={() => setShowListingForm(false)} aria-label="Close"><X size={20} /></button>
            <span className="market-eyebrow">SELL IN YOUR COMMUNITY</span>
            <h2>Create a listing</h2>
            <p className="market-form-intro">Add the basic details of the product you want to sell.</p>
            
            <label>Product photo (optional)
              <ImageUploader 
                onUpload={handleImageUpload}
                onRemove={handleImageRemove}
                currentImage={form.image}
                maxSize={5}
              />
            </label>

            <label>Product name
              <input required value={form.name} onChange={event => setForm({ ...form, name: event.target.value })} placeholder="e.g. Fresh avocados" />
            </label>
            <label>Category
              <select value={form.category} onChange={event => setForm({ ...form, category: event.target.value })}>
                {categories.slice(1).map(category => <option key={category}>{category}</option>)}
              </select>
            </label>
            <div className="market-form-two">
              <label>Price (UGX)
                <input required type="number" min="1" value={form.price} onChange={event => setForm({ ...form, price: event.target.value })} placeholder="15000" />
              </label>
              <label>Price unit
                <input value={form.unit} onChange={event => setForm({ ...form, unit: event.target.value })} placeholder="each, tray, sack..." />
              </label>
            </div>
            <label>Description
              <textarea rows="3" value={form.description} onChange={event => setForm({ ...form, description: event.target.value })} placeholder="Describe your product..." />
            </label>
            <button type="submit" className="market-primary-button market-publish-button" disabled={uploadingImage}>
              <Tag size={17} /> {uploadingImage ? 'Uploading...' : 'Publish listing'}
            </button>
          </form>
        </div>
      )}
    </motion.section>
  )
}
