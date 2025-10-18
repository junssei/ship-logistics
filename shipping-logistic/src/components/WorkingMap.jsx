import { useEffect, useRef, useState } from 'react'

const WorkingMap = ({ shipments = [], height = '400px' }) => {
  const mapContainer = useRef(null)
  const map = useRef(null)
  const [mapLoaded, setMapLoaded] = useState(false)
  const [mapError, setMapError] = useState(null)

  useEffect(() => {
    const initializeMap = async () => {
      try {
        // Check if Mapbox token exists
        const mapboxToken = import.meta.env.VITE_MAPBOX_ACCESS_TOKEN
        if (!mapboxToken) {
          setMapError('Mapbox token not found')
          return
        }

        // Dynamically import Mapbox GL
        const mapboxgl = (await import('mapbox-gl')).default
        
        // Set access token
        mapboxgl.accessToken = mapboxToken

        // Initialize map
        if (!map.current) {
          map.current = new mapboxgl.Map({
            container: mapContainer.current,
            style: 'mapbox://styles/mapbox/streets-v11',
            center: [-98.5795, 39.8283],
            zoom: 3.5
          })

          // Add controls
          map.current.addControl(new mapboxgl.NavigationControl(), 'top-right')

          // Handle map load
          map.current.on('load', () => {
            setMapLoaded(true)
            addMarkers(mapboxgl)
          })

          // Handle errors
          map.current.on('error', (e) => {
            console.error('Map error:', e)
            setMapError('Map failed to load')
          })
        }
      } catch (error) {
        console.error('Failed to initialize map:', error)
        setMapError('Failed to load Mapbox')
      }
    }

    initializeMap()

    return () => {
      if (map.current) {
        map.current.remove()
        map.current = null
      }
    }
  }, [])

  const addMarkers = (mapboxgl) => {
    const locations = [
      { name: 'Los Angeles', coords: [-118.2437, 34.0522], color: '#3b82f6', count: 3 },
      { name: 'Chicago', coords: [-87.6298, 41.8781], color: '#10b981', count: 2 },
      { name: 'New York', coords: [-74.0059, 40.7128], color: '#f59e0b', count: 5 },
      { name: 'Miami', coords: [-80.1918, 25.7617], color: '#ef4444', count: 1 }
    ]

    locations.forEach(location => {
      // Create marker element
      const el = document.createElement('div')
      el.style.cssText = `
        width: 20px;
        height: 20px;
        background-color: ${location.color};
        border: 2px solid white;
        border-radius: 50%;
        box-shadow: 0 2px 4px rgba(0,0,0,0.3);
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        color: white;
        font-size: 10px;
        font-weight: bold;
      `
      el.textContent = location.count

      // Create popup
      const popup = new mapboxgl.Popup({ offset: 25 })
        .setHTML(`
          <div style="padding: 8px;">
            <strong>${location.name}</strong><br>
            Shipments: ${location.count}
          </div>
        `)

      // Add marker
      new mapboxgl.Marker(el)
        .setLngLat(location.coords)
        .setPopup(popup)
        .addTo(map.current)
    })
  }

  // Fallback SVG map
  if (mapError) {
    return (
      <div className="map-fallback" style={{ height, background: 'white', borderRadius: '12px', overflow: 'hidden', boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)' }}>
        <div style={{ padding: '16px 20px', background: '#f8fafc', borderBottom: '1px solid #e5e7eb' }}>
          <h3 style={{ margin: 0, color: '#1f2937', fontSize: '18px' }}>Shipment Locations</h3>
          <p style={{ margin: '4px 0 0 0', color: '#ef4444', fontSize: '12px' }}>{mapError}</p>
        </div>
        <div style={{ height: 'calc(100% - 60px)', position: 'relative', background: '#f0f9ff' }}>
          <svg width="100%" height="100%" viewBox="0 0 800 300">
            <defs>
              <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#dbeafe" />
                <stop offset="100%" stopColor="#bfdbfe" />
              </linearGradient>
            </defs>
            <rect width="100%" height="100%" fill="url(#bg)" />
            
            {/* US Map Outline */}
            <path d="M150 150 Q200 100 300 120 Q400 110 500 130 Q600 140 650 160 Q700 180 750 200" 
                  stroke="#64748b" strokeWidth="2" fill="none" opacity="0.6"/>
            
            {/* Location Markers */}
            <circle cx="200" cy="120" r="8" fill="#3b82f6">
              <title>Los Angeles - 3 shipments</title>
            </circle>
            <text x="200" y="125" textAnchor="middle" fill="white" fontSize="10" fontWeight="bold">3</text>
            
            <circle cx="350" cy="140" r="6" fill="#10b981">
              <title>Chicago - 2 shipments</title>
            </circle>
            <text x="350" y="144" textAnchor="middle" fill="white" fontSize="9" fontWeight="bold">2</text>
            
            <circle cx="500" cy="130" r="10" fill="#f59e0b">
              <title>New York - 5 shipments</title>
            </circle>
            <text x="500" y="135" textAnchor="middle" fill="white" fontSize="10" fontWeight="bold">5</text>
            
            <circle cx="600" cy="160" r="5" fill="#ef4444">
              <title>Miami - 1 shipment</title>
            </circle>
            <text x="600" y="164" textAnchor="middle" fill="white" fontSize="9" fontWeight="bold">1</text>
            
            {/* Routes */}
            <line x1="200" y1="120" x2="350" y2="140" stroke="#3b82f6" strokeWidth="2" strokeDasharray="4,4" opacity="0.5"/>
            <line x1="350" y1="140" x2="500" y2="130" stroke="#3b82f6" strokeWidth="2" strokeDasharray="4,4" opacity="0.5"/>
          </svg>
          
          {/* Legend */}
          <div style={{ 
            position: 'absolute', 
            bottom: '10px', 
            left: '10px', 
            background: 'rgba(255,255,255,0.95)', 
            padding: '8px 12px', 
            borderRadius: '6px',
            fontSize: '12px',
            boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
          }}>
            <div style={{ fontWeight: 'bold', marginBottom: '4px' }}>Shipment Status</div>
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
  }

  return (
    <div className="working-map" style={{ background: 'white', borderRadius: '12px', overflow: 'hidden', boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)' }}>
      <div style={{ padding: '16px 20px', background: '#f8fafc', borderBottom: '1px solid #e5e7eb' }}>
        <h3 style={{ margin: 0, color: '#1f2937', fontSize: '18px', fontWeight: 600 }}>
          Live Shipment Tracking
        </h3>
        <p style={{ margin: '4px 0 0 0', color: '#6b7280', fontSize: '12px' }}>
          {mapLoaded ? 'Interactive map powered by Mapbox' : 'Loading map...'}
        </p>
      </div>
      <div 
        ref={mapContainer} 
        style={{ 
          height: height === '400px' ? '350px' : `calc(${height} - 60px)`,
          background: '#f0f9ff'
        }}
      />
    </div>
  )
}

export default WorkingMap
