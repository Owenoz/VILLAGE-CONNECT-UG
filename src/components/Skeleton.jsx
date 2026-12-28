import './Skeleton.css'

// Generic skeleton component
export function Skeleton({ width, height, className = '', variant = 'rectangular' }) {
  const style = {
    width: width || '100%',
    height: height || '20px',
  }

  return (
    <div 
      className={`skeleton skeleton-${variant} ${className}`}
      style={style}
      aria-busy="true"
      aria-live="polite"
    />
  )
}

// Post card skeleton
export function PostSkeleton() {
  return (
    <div className="post-card skeleton-wrapper">
      <div className="post-header">
        <Skeleton variant="circular" width="39px" height="39px" />
        <div style={{ flex: 1 }}>
          <Skeleton width="140px" height="12px" className="mb-1" />
          <Skeleton width="100px" height="10px" />
        </div>
      </div>
      <div className="post-content">
        <Skeleton width="80px" height="18px" className="mb-2" />
        <Skeleton width="100%" height="12px" className="mb-1" />
        <Skeleton width="90%" height="12px" className="mb-1" />
        <Skeleton width="75%" height="12px" />
      </div>
      <div className="post-actions">
        <Skeleton width="70px" height="10px" />
        <Skeleton width="90px" height="10px" />
        <Skeleton width="60px" height="10px" />
      </div>
    </div>
  )
}

// Marketplace product skeleton
export function ProductSkeleton() {
  return (
    <div className="market-product-card skeleton-wrapper">
      <Skeleton variant="rectangular" width="100%" height="145px" className="mb-2" />
      <div style={{ padding: '13px' }}>
        <Skeleton width="100%" height="14px" className="mb-2" />
        <Skeleton width="80%" height="14px" className="mb-2" />
        <Skeleton width="90px" height="16px" className="mb-2" />
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '14px' }}>
          <Skeleton variant="circular" width="29px" height="29px" />
          <div style={{ flex: 1 }}>
            <Skeleton width="100px" height="10px" className="mb-1" />
            <Skeleton width="80px" height="9px" />
          </div>
        </div>
        <Skeleton width="100%" height="34px" style={{ marginTop: '12px' }} />
      </div>
    </div>
  )
}

// Rider card skeleton
export function RiderSkeleton() {
  return (
    <div className="transport-rider-card skeleton-wrapper">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
        <Skeleton variant="circular" width="47px" height="47px" />
        <Skeleton width="80px" height="10px" />
      </div>
      <Skeleton width="140px" height="15px" className="mb-2" />
      <Skeleton width="100px" height="12px" className="mb-3" />
      <div style={{ padding: '13px 0', borderTop: '1px solid #eff1ee', borderBottom: '1px solid #eff1ee' }}>
        <Skeleton width="100%" height="10px" className="mb-2" />
        <Skeleton width="90%" height="10px" />
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '14px' }}>
        <div>
          <Skeleton width="60px" height="9px" className="mb-1" />
          <Skeleton width="80px" height="13px" />
        </div>
        <Skeleton width="90px" height="36px" />
      </div>
    </div>
  )
}

// Message conversation skeleton
export function ConversationSkeleton() {
  return (
    <div className="conversation-item skeleton-wrapper">
      <Skeleton variant="circular" width="42px" height="42px" />
      <div style={{ flex: 1 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
          <Skeleton width="120px" height="11px" />
          <Skeleton width="50px" height="9px" />
        </div>
        <Skeleton width="180px" height="10px" />
      </div>
    </div>
  )
}

// Event card skeleton
export function EventSkeleton() {
  return (
    <div className="discover-event-card skeleton-wrapper">
      <Skeleton variant="rectangular" width="49px" height="55px" style={{ borderRadius: '9px' }} />
      <div style={{ flex: 1 }}>
        <Skeleton width="100px" height="9px" className="mb-2" />
        <Skeleton width="100%" height="13px" className="mb-2" />
        <Skeleton width="90%" height="10px" className="mb-1" />
        <Skeleton width="80%" height="10px" />
      </div>
    </div>
  )
}

// Generic list skeleton
export function ListSkeleton({ count = 3, ItemComponent = PostSkeleton }) {
  return (
    <>
      {Array.from({ length: count }).map((_, index) => (
        <ItemComponent key={index} />
      ))}
    </>
  )
}

export default Skeleton
