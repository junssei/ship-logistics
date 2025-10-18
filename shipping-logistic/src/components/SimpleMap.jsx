import { useEffect, useRef, useState } from 'react'

const SimpleMap = ({ shipments = [], height = '400px' }) => {
  const [mapError, setMapError] = useState(null)
  const [mapboxLoaded, setMapboxLoaded] = useState(false)
  const mapContainer = useRef(null)
  const map = useRef(null)

  // Check if Mapbox token is available
  const mapboxToken = import.meta.env.VITE_MAPBOX_ACCESS_TOKEN
  
  useEffect(() => {
    // Check if Mapbox token exists
    if (!mapboxToken) {
      setMapError('Mapbox token not found. Please check your .env file.')
      return
    }

    // Try to load Mapbox
    const loadMapbox = async () => {
      try {
        const mapboxgl = await import('mapbox-gl')
        mapboxgl.default.accessToken = mapboxToken
        
        if (map.current) return // Initialize map only once

        map.current = new mapboxgl.default.Map({
          container: mapContainer.current,
          style: 'mapbox://styles/mapbox/streets-v11',
          center: [-98.5795, 39.8283], // Center of USA
          zoom: 3.5
        })

        map.current.on('load', () => {
          setMapboxLoaded(true)
          addSampleMarkers()
        })

        map.current.on('error', (e) => {
          console.error('Mapbox error:', e)
          setMapError('Failed to load map. Please check your Mapbox token.')
        })

        // Add navigation controls
        map.current.addControl(new mapboxgl.default.NavigationControl(), 'top-right')

      } catch (error) {
        console.error('Error loading Mapbox:', error)
        setMapError('Failed to load Mapbox library.')
      }
    }

    loadMapbox()

    return () => {
      if (map.current) {
        map.current.remove()
      }
    }
  }, [mapboxToken])

  const addSampleMarkers = async () => {
    const sampleLocations = [
      {
        id: 1,
        name: 'Los Angeles Hub',
        coordinates: [-118.2437, 34.0522],
        status: 'in_transit',
        count: 3
      },
      {
        id: 2,
        name: 'Chicago Hub',
        coordinates: [-87.6298, 41.8781],
        status: 'delivered',
        count: 2
      },
      {
        id: 3,
        name: 'New York Hub',
        coordinates: [-74.0059, 40.7128],
        status: 'processing',
        count: 5
      },
      {
        id: 4,
        name: 'Miami Hub',
        coordinates: [-80.1918, 25.7617],
        status: 'out_for_delivery',
        count: 1
      }
    ]

    const getStatusColor = (status) => {
      switch (status) {
        case 'delivered': return '#10b981'
        case 'in_transit': return '#3b82f6'
        case 'out_for_delivery': return '#f59e0b'
        case 'processing': return '#8b5cf6'
        default: return '#6b7280'
      }
    }

    sampleLocations.forEach(location => {
      // Create marker element
      const markerEl = document.createElement('div')
      markerEl.style.cssText = `
        width: 20px;
        height: 20px;
        border-radius: 50%;
        background-color: ${getStatusColor(location.status)};
        border: 3px solid white;
        box-shadow: 0 2px 4px rgba(0,0,0,0.3);
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        color: white;
        font-weight: bold;
        font-size: 10px;
      `
      markerEl.textContent = location.count

      // Add click event for marker info
      markerEl.addEventListener('click', () => {
        alert(`${location.name}\nShipments: ${location.count}\nStatus: ${location.status.replace('_', ' ').toUpperCase()}`)
      })

      // Add marker to map (simplified without popup for now)
      import('mapbox-gl').then(mapboxgl => {
        new mapboxgl.default.Marker(markerEl)
          .setLngLat(location.coordinates)
          .addTo(map.current)
      })
    })
  }

  // Fallback SVG map if Mapbox fails
  const renderFallbackMap = () => (
    <div className="fallback-map" style={{ height, background: '#f8fafc', display: 'flex', flexDirection: 'column' }}>
      <div style={{ padding: '16px', borderBottom: '1px solid #e5e7eb' }}>
        <h3 style={{ margin: 0, color: '#1f2937' }}>Shipment Locations</h3>
        {mapError && (
          <p style={{ margin: '8px 0 0 0', color: '#ef4444', fontSize: '12px' }}>
            {mapError}
          </p>
        )}
      </div>
      <div style={{ flex: 1, position: 'relative', overflow: 'hidden' }}>
        <svg width="100%" height="100%" viewBox="0 0 800 300" style={{ background: '#e5f3ff' }}>
          {/* Simple US outline */}
          <path 
            d="M150 150 Q200 100 300 120 Q400 110 500 130 Q600 140 650 160 Q700 180 750 200" 
            stroke="#94a3b8" 
            strokeWidth="2" 
            fill="none"
          />
          
          {/* Sample locations */}
          <circle cx="200" cy="120" r="8" fill="#3b82f6" className="location-marker">
            <title>Los Angeles - 3 shipments</title>
          </circle>
          <circle cx="350" cy="140" r="6" fill="#10b981" className="location-marker">
            <title>Chicago - 2 shipments</title>
          </circle>
          <circle cx="500" cy="130" r="10" fill="#f59e0b" className="location-marker">
            <title>New York - 5 shipments</title>
          </circle>
          <circle cx="600" cy="160" r="4" fill="#ef4444" className="location-marker">
            <title>Miami - 1 shipment</title>
          </circle>
          
          {/* Route lines */}
          <line x1="200" y1="120" x2="350" y2="140" stroke="#3b82f6" strokeWidth="2" strokeDasharray="5,5" opacity="0.6"/>
          <line x1="350" y1="140" x2="500" y2="130" stroke="#3b82f6" strokeWidth="2" strokeDasharray="5,5" opacity="0.6"/>
        </svg>
        
        <div style={{ 
          position: 'absolute', 
          bottom: '10px', 
          left: '10px', 
          background: 'rgba(255,255,255,0.9)', 
          padding: '8px', 
          borderRadius: '4px',
          fontSize: '12px'
        }}>
          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#3b82f6' }}></div>
              <span>In Transit</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#10b981' }}></div>
              <span>Delivered</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#f59e0b' }}></div>
              <span>Processing</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#ef4444' }}></div>
              <span>Exception</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )

  return (
    <div className="simple-map-container" style={{ background: 'white', borderRadius: '12px', overflow: 'hidden', boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)' }}>
      {mapError || !mapboxToken ? (
        renderFallbackMap()
      ) : (
        <>
          <div style={{ padding: '16px 20px', background: '#f8fafc', borderBottom: '1px solid #e5e7eb' }}>
            <h3 style={{ margin: 0, color: '#1f2937', fontSize: '18px', fontWeight: 600 }}>
              Live Shipment Tracking
            </h3>
            {mapboxLoaded && (
              <p style={{ margin: '4px 0 0 0', color: '#6b7280', fontSize: '12px' }}>
                Interactive map powered by Mapbox
              </p>
            )}
          </div>
          <div 
            ref={mapContainer} 
            style={{ height: height === '400px' ? '350px' : height }}
          />
        </>
      )}
    </div>
  )
}

export default SimpleMap
