import { useEffect, useRef, useState } from 'react'
import mapboxgl from 'mapbox-gl'
import 'mapbox-gl/dist/mapbox-gl.css'

// Set Mapbox access token
mapboxgl.accessToken = import.meta.env.VITE_MAPBOX_ACCESS_TOKEN

const ShipmentMap = ({ shipments = [], height = '400px', showRoutes = true }) => {
  const mapContainer = useRef(null)
  const map = useRef(null)
  const [lng, setLng] = useState(-98.5795) // Center of USA
  const [lat, setLat] = useState(39.8283)
  const [zoom, setZoom] = useState(3.5)
  const [mapLoaded, setMapLoaded] = useState(false)

  // City coordinates mapping for real shipment data
  const cityCoordinates = {
    'Los Angeles': [-118.2437, 34.0522],
    'New York': [-74.0059, 40.7128],
    'Chicago': [-87.6298, 41.8781],
    'Miami': [-80.1918, 25.7617],
    'Denver': [-104.9903, 39.7392],
    'Seattle': [-122.3321, 47.6062],
    'San Francisco': [-122.4194, 37.7749],
    'Boston': [-71.0588, 42.3601],
    'Atlanta': [-84.3880, 33.7490],
    'Dallas': [-96.7970, 32.7767],
    'Phoenix': [-112.0740, 33.4484],
    'Philadelphia': [-75.1652, 39.9526],
    'Houston': [-95.3698, 29.7604],
    'Detroit': [-83.0458, 42.3314],
    'Portland': [-122.6784, 45.5152]
  }

  // Sample shipment locations for demo when no real data
  const sampleLocations = [
    {
      id: 1,
      tracking_number: 'DHL123456789',
      customer_name: 'John Doe',
      status: 'in_transit',
      coordinates: [-118.2437, 34.0522], // Los Angeles
      origin_city: 'Los Angeles',
      destination_city: 'New York'
    },
    {
      id: 2,
      tracking_number: 'DHL987654321',
      customer_name: 'Jane Smith',
      status: 'delivered',
      coordinates: [-74.0059, 40.7128], // New York
      origin_city: 'New York',
      destination_city: 'Miami'
    },
    {
      id: 3,
      tracking_number: 'DHL456789123',
      customer_name: 'Bob Johnson',
      status: 'out_for_delivery',
      coordinates: [-87.6298, 41.8781], // Chicago
      origin_city: 'Chicago',
      destination_city: 'Seattle'
    },
    {
      id: 4,
      tracking_number: 'DHL789123456',
      customer_name: 'Alice Brown',
      status: 'processing',
      coordinates: [-80.1918, 25.7617], // Miami
      origin_city: 'Miami',
      destination_city: 'Denver'
    },
    {
      id: 5,
      tracking_number: 'DHL321654987',
      customer_name: 'Charlie Wilson',
      status: 'in_transit',
      coordinates: [-104.9903, 39.7392], // Denver
      origin_city: 'Denver',
      destination_city: 'Portland'
    }
  ]

  // Transform real shipment data to include coordinates
  const transformShipmentsWithCoordinates = (shipments) => {
    return shipments.map(shipment => {
      // Try to get coordinates from origin city first, then destination
      const originCity = shipment.origin_city || shipment.city || 'Los Angeles'
      const destinationCity = shipment.destination_city || shipment.destination || 'New York'
      
      // Use origin coordinates as current location
      const coordinates = cityCoordinates[originCity] || cityCoordinates['Los Angeles']
      
      return {
        ...shipment,
        coordinates,
        city: originCity,
        destination: destinationCity
      }
    })
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'delivered': return '#10b981' // Green
      case 'in_transit': return '#3b82f6' // Blue
      case 'out_for_delivery': return '#f59e0b' // Orange
      case 'processing': return '#8b5cf6' // Purple
      case 'created': return '#6b7280' // Gray
      default: return '#ef4444' // Red
    }
  }

  const getStatusText = (status) => {
    return status.replace('_', ' ').toUpperCase()
  }

  useEffect(() => {
    if (map.current) return // Initialize map only once

    map.current = new mapboxgl.Map({
      container: mapContainer.current,
      style: import.meta.env.VITE_MAPBOX_STYLE_URL || 'mapbox://styles/mapbox/streets-v11',
      center: [lng, lat],
      zoom: zoom
    })

    map.current.on('load', () => {
      setMapLoaded(true)
      
      // Add navigation controls
      map.current.addControl(new mapboxgl.NavigationControl(), 'top-right')
      
      // Add fullscreen control
      map.current.addControl(new mapboxgl.FullscreenControl(), 'top-right')

      // Add shipment markers
      addShipmentMarkers()
      
      // Add routes if enabled
      if (showRoutes) {
        addShipmentRoutes()
      }
    })

    map.current.on('move', () => {
      setLng(map.current.getCenter().lng.toFixed(4))
      setLat(map.current.getCenter().lat.toFixed(4))
      setZoom(map.current.getZoom().toFixed(2))
    })

    return () => map.current?.remove()
  }, [])

  const addShipmentMarkers = () => {
    // Use real shipment data if available, otherwise use sample data
    const locationsToShow = shipments.length > 0 
      ? transformShipmentsWithCoordinates(shipments) 
      : sampleLocations

    locationsToShow.forEach((shipment) => {
      if (!shipment.coordinates) return

      // Create custom marker element
      const markerElement = document.createElement('div')
      markerElement.className = 'shipment-marker'
      markerElement.style.cssText = `
        width: 20px;
        height: 20px;
        border-radius: 50%;
        background-color: ${getStatusColor(shipment.status)};
        border: 3px solid white;
        box-shadow: 0 2px 4px rgba(0,0,0,0.3);
        cursor: pointer;
        transition: transform 0.2s ease;
      `

      // Add hover effect
      markerElement.addEventListener('mouseenter', () => {
        markerElement.style.transform = 'scale(1.2)'
      })
      markerElement.addEventListener('mouseleave', () => {
        markerElement.style.transform = 'scale(1)'
      })

      // Create popup content
      const popupContent = `
        <div style="padding: 10px; min-width: 200px;">
          <h4 style="margin: 0 0 8px 0; color: #1f2937; font-size: 14px;">
            📦 ${shipment.trackingNumber || shipment.tracking_number}
          </h4>
          <p style="margin: 4px 0; color: #4b5563; font-size: 12px;">
            <strong>Customer:</strong> ${shipment.customer || shipment.customer_name}
          </p>
          <p style="margin: 4px 0; color: #4b5563; font-size: 12px;">
            <strong>Location:</strong> ${shipment.city}, ${shipment.state}
          </p>
          <p style="margin: 4px 0; color: #4b5563; font-size: 12px;">
            <strong>Destination:</strong> ${shipment.destination || shipment.destination_city}
          </p>
          <div style="margin-top: 8px;">
            <span style="
              background: ${getStatusColor(shipment.status)};
              color: white;
              padding: 2px 8px;
              border-radius: 12px;
              font-size: 10px;
              font-weight: bold;
            ">
              ${getStatusText(shipment.status)}
            </span>
          </div>
        </div>
      `

      // Create popup
      const popup = new mapboxgl.Popup({
        offset: 25,
        closeButton: true,
        closeOnClick: false
      }).setHTML(popupContent)

      // Create marker and add to map
      new mapboxgl.Marker(markerElement)
        .setLngLat(shipment.coordinates)
        .setPopup(popup)
        .addTo(map.current)
    })
  }

  const addShipmentRoutes = () => {
    // Add route lines between major shipping hubs
    const routes = [
      {
        id: 'route-1',
        coordinates: [
          [-118.2437, 34.0522], // Los Angeles
          [-87.6298, 41.8781],  // Chicago
          [-74.0059, 40.7128]   // New York
        ]
      },
      {
        id: 'route-2',
        coordinates: [
          [-80.1918, 25.7617],  // Miami
          [-104.9903, 39.7392], // Denver
          [-122.4194, 37.7749]  // San Francisco
        ]
      }
    ]

    routes.forEach((route, index) => {
      map.current.addSource(`route-${index}`, {
        type: 'geojson',
        data: {
          type: 'Feature',
          properties: {},
          geometry: {
            type: 'LineString',
            coordinates: route.coordinates
          }
        }
      })

      map.current.addLayer({
        id: `route-${index}`,
        type: 'line',
        source: `route-${index}`,
        layout: {
          'line-join': 'round',
          'line-cap': 'round'
        },
        paint: {
          'line-color': '#3b82f6',
          'line-width': 3,
          'line-opacity': 0.6,
          'line-dasharray': [2, 2]
        }
      })
    })
  }

  const fitMapToMarkers = () => {
    const locationsToShow = shipments.length > 0 
      ? transformShipmentsWithCoordinates(shipments) 
      : sampleLocations
    const coordinates = locationsToShow
      .filter(shipment => shipment.coordinates)
      .map(shipment => shipment.coordinates)

    if (coordinates.length === 0) return

    const bounds = new mapboxgl.LngLatBounds()
    coordinates.forEach(coord => bounds.extend(coord))

    map.current.fitBounds(bounds, {
      padding: 50,
      maxZoom: 10
    })
  }

  return (
    <div className="shipment-map-container">
      <div className="map-header">
        <h3>Live Shipment Tracking</h3>
        <div className="map-controls">
          <button 
            onClick={fitMapToMarkers}
            className="map-control-btn"
            title="Fit to all shipments"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/>
            </svg>
            Fit View
          </button>
          <div className="map-info">
            Lng: {lng} | Lat: {lat} | Zoom: {zoom}
          </div>
        </div>
      </div>
      
      <div 
        ref={mapContainer} 
        className="map-container" 
        style={{ height }}
      />
      
      <div className="map-legend">
        <h4>Status Legend</h4>
        <div className="legend-items">
          <div className="legend-item">
            <div className="legend-dot" style={{ backgroundColor: '#10b981' }}></div>
            <span>Delivered</span>
          </div>
          <div className="legend-item">
            <div className="legend-dot" style={{ backgroundColor: '#3b82f6' }}></div>
            <span>In Transit</span>
          </div>
          <div className="legend-item">
            <div className="legend-dot" style={{ backgroundColor: '#f59e0b' }}></div>
            <span>Out for Delivery</span>
          </div>
          <div className="legend-item">
            <div className="legend-dot" style={{ backgroundColor: '#8b5cf6' }}></div>
            <span>Processing</span>
          </div>
          <div className="legend-item">
            <div className="legend-dot" style={{ backgroundColor: '#6b7280' }}></div>
            <span>Created</span>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ShipmentMap
