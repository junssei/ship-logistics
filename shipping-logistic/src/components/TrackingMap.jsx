import { useEffect, useRef, useState } from 'react'
import mapboxgl from 'mapbox-gl'
import 'mapbox-gl/dist/mapbox-gl.css'

// Set Mapbox access token
mapboxgl.accessToken = import.meta.env.VITE_MAPBOX_ACCESS_TOKEN

const TrackingMap = ({ trackingData, height = '350px' }) => {
  const mapContainer = useRef(null)
  const map = useRef(null)
  const [mapLoaded, setMapLoaded] = useState(false)

  // City coordinates for route mapping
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

  // Default tracking data for demo
  const defaultTrackingData = {
    trackingNumber: 'TN123456789',
    status: 'in_transit',
    shipment: {
      origin: 'Los Angeles, CA',
      destination: 'New York, NY'
    },
    currentLocation: 'Denver, CO Distribution Center',
    timeline: [
      {
        date: '2024-10-12',
        time: '09:15 AM',
        status: 'Package Picked Up',
        location: 'Los Angeles, CA',
        coordinates: [-118.2437, 34.0522]
      },
      {
        date: '2024-10-13',
        time: '08:45 AM',
        status: 'In Transit',
        location: 'Phoenix, AZ Distribution Center',
        coordinates: [-112.0740, 33.4484]
      },
      {
        date: '2024-10-14',
        time: '07:30 AM',
        status: 'In Transit',
        location: 'Denver, CO Distribution Center',
        coordinates: [-104.9903, 39.7392]
      }
    ]
  }

  const data = trackingData || defaultTrackingData

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'delivered': return '#10b981'
      case 'in_transit': return '#3b82f6'
      case 'out_for_delivery': return '#f59e0b'
      case 'package_picked_up': return '#8b5cf6'
      default: return '#6b7280'
    }
  }

  const extractCityFromLocation = (location) => {
    // Extract city name from location string
    const parts = location.split(',')
    return parts[0].trim()
  }

  const getCoordinatesFromLocation = (location) => {
    const city = extractCityFromLocation(location)
    return cityCoordinates[city] || cityCoordinates['Denver']
  }

  useEffect(() => {
    if (map.current) return

    map.current = new mapboxgl.Map({
      container: mapContainer.current,
      style: import.meta.env.VITE_MAPBOX_STYLE_URL || 'mapbox://styles/mapbox/streets-v11',
      center: [-98.5795, 39.8283], // Center of USA
      zoom: 3
    })

    map.current.on('load', () => {
      setMapLoaded(true)
      
      // Add navigation controls
      map.current.addControl(new mapboxgl.NavigationControl(), 'top-right')
      
      // Add route and markers
      addTrackingRoute()
      addTrackingMarkers()
      
      // Fit map to show entire route
      fitMapToRoute()
    })

    return () => map.current?.remove()
  }, [])

  const addTrackingRoute = () => {
    // Get origin and destination coordinates
    const originCity = extractCityFromLocation(data.shipment.origin)
    const destinationCity = extractCityFromLocation(data.shipment.destination)
    
    const originCoords = cityCoordinates[originCity] || cityCoordinates['Los Angeles']
    const destinationCoords = cityCoordinates[destinationCity] || cityCoordinates['New York']

    // Create route line
    const routeCoordinates = [originCoords, destinationCoords]
    
    // Add intermediate stops from timeline
    if (data.timeline) {
      const timelineCoords = data.timeline
        .map(event => event.coordinates || getCoordinatesFromLocation(event.location))
        .filter(coord => coord)
      
      // Insert timeline coordinates between origin and destination
      routeCoordinates.splice(1, 0, ...timelineCoords)
    }

    map.current.addSource('route', {
      type: 'geojson',
      data: {
        type: 'Feature',
        properties: {},
        geometry: {
          type: 'LineString',
          coordinates: routeCoordinates
        }
      }
    })

    map.current.addLayer({
      id: 'route',
      type: 'line',
      source: 'route',
      layout: {
        'line-join': 'round',
        'line-cap': 'round'
      },
      paint: {
        'line-color': '#3b82f6',
        'line-width': 4,
        'line-opacity': 0.8
      }
    })

    // Add animated route
    map.current.addLayer({
      id: 'route-animation',
      type: 'line',
      source: 'route',
      layout: {
        'line-join': 'round',
        'line-cap': 'round'
      },
      paint: {
        'line-color': '#1d4ed8',
        'line-width': 6,
        'line-opacity': 0.4,
        'line-dasharray': [0, 4, 3]
      }
    })
  }

  const addTrackingMarkers = () => {
    // Add origin marker
    const originCity = extractCityFromLocation(data.shipment.origin)
    const originCoords = cityCoordinates[originCity] || cityCoordinates['Los Angeles']
    
    const originMarker = document.createElement('div')
    originMarker.style.cssText = `
      width: 30px;
      height: 30px;
      border-radius: 50%;
      background-color: #10b981;
      border: 3px solid white;
      box-shadow: 0 2px 4px rgba(0,0,0,0.3);
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      font-weight: bold;
      font-size: 12px;
    `
    originMarker.innerHTML = 'O'

    new mapboxgl.Marker(originMarker)
      .setLngLat(originCoords)
      .setPopup(new mapboxgl.Popup().setHTML(`
        <div style="padding: 10px;">
          <h4 style="margin: 0 0 5px 0;">📍 Origin</h4>
          <p style="margin: 0; font-size: 12px;">${data.shipment.origin}</p>
        </div>
      `))
      .addTo(map.current)

    // Add destination marker
    const destinationCity = extractCityFromLocation(data.shipment.destination)
    const destinationCoords = cityCoordinates[destinationCity] || cityCoordinates['New York']
    
    const destinationMarker = document.createElement('div')
    destinationMarker.style.cssText = `
      width: 30px;
      height: 30px;
      border-radius: 50%;
      background-color: #ef4444;
      border: 3px solid white;
      box-shadow: 0 2px 4px rgba(0,0,0,0.3);
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      font-weight: bold;
      font-size: 12px;
    `
    destinationMarker.innerHTML = 'D'

    new mapboxgl.Marker(destinationMarker)
      .setLngLat(destinationCoords)
      .setPopup(new mapboxgl.Popup().setHTML(`
        <div style="padding: 10px;">
          <h4 style="margin: 0 0 5px 0;">🎯 Destination</h4>
          <p style="margin: 0; font-size: 12px;">${data.shipment.destination}</p>
        </div>
      `))
      .addTo(map.current)

    // Add current location marker (animated)
    if (data.currentLocation) {
      const currentCoords = getCoordinatesFromLocation(data.currentLocation)
      
      const currentMarker = document.createElement('div')
      currentMarker.style.cssText = `
        width: 25px;
        height: 25px;
        border-radius: 50%;
        background-color: ${getStatusColor(data.status)};
        border: 3px solid white;
        box-shadow: 0 2px 4px rgba(0,0,0,0.3);
        animation: pulse 2s infinite;
        display: flex;
        align-items: center;
        justify-content: center;
        color: white;
        font-weight: bold;
        font-size: 10px;
      `
      currentMarker.innerHTML = '📦'

      new mapboxgl.Marker(currentMarker)
        .setLngLat(currentCoords)
        .setPopup(new mapboxgl.Popup().setHTML(`
          <div style="padding: 10px;">
            <h4 style="margin: 0 0 5px 0;">📦 Current Location</h4>
            <p style="margin: 0 0 5px 0; font-size: 12px;">${data.currentLocation}</p>
            <span style="
              background: ${getStatusColor(data.status)};
              color: white;
              padding: 2px 8px;
              border-radius: 12px;
              font-size: 10px;
              font-weight: bold;
            ">
              ${data.status?.toUpperCase()}
            </span>
          </div>
        `))
        .addTo(map.current)
    }

    // Add timeline markers
    if (data.timeline) {
      data.timeline.forEach((event, index) => {
        const coords = event.coordinates || getCoordinatesFromLocation(event.location)
        
        const timelineMarker = document.createElement('div')
        timelineMarker.style.cssText = `
          width: 20px;
          height: 20px;
          border-radius: 50%;
          background-color: ${getStatusColor(event.status)};
          border: 2px solid white;
          box-shadow: 0 1px 2px rgba(0,0,0,0.3);
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          font-weight: bold;
          font-size: 8px;
        `
        timelineMarker.innerHTML = index + 1

        new mapboxgl.Marker(timelineMarker)
          .setLngLat(coords)
          .setPopup(new mapboxgl.Popup().setHTML(`
            <div style="padding: 10px;">
              <h4 style="margin: 0 0 5px 0;">${event.status}</h4>
              <p style="margin: 0 0 3px 0; font-size: 12px;">${event.location}</p>
              <p style="margin: 0; font-size: 11px; color: #666;">${event.date} ${event.time}</p>
            </div>
          `))
          .addTo(map.current)
      })
    }
  }

  const fitMapToRoute = () => {
    const originCity = extractCityFromLocation(data.shipment.origin)
    const destinationCity = extractCityFromLocation(data.shipment.destination)
    
    const coordinates = [
      cityCoordinates[originCity] || cityCoordinates['Los Angeles'],
      cityCoordinates[destinationCity] || cityCoordinates['New York']
    ]

    // Add timeline coordinates
    if (data.timeline) {
      data.timeline.forEach(event => {
        const coords = event.coordinates || getCoordinatesFromLocation(event.location)
        coordinates.push(coords)
      })
    }

    const bounds = new mapboxgl.LngLatBounds()
    coordinates.forEach(coord => bounds.extend(coord))

    map.current.fitBounds(bounds, {
      padding: 50,
      maxZoom: 8
    })
  }

  return (
    <div className="tracking-map-container">
      <div className="map-header">
        <h3>Package Route Tracking</h3>
        <div className="tracking-status">
          <span className="status-badge" style={{ backgroundColor: getStatusColor(data.status) }}>
            {data.status?.toUpperCase()}
          </span>
        </div>
      </div>
      
      <div 
        ref={mapContainer} 
        className="map-container" 
        style={{ height }}
      />
      
      <div className="route-info">
        <div className="route-details">
          <div className="route-point">
            <div className="route-marker origin">O</div>
            <span>{data.shipment.origin}</span>
          </div>
          <div className="route-line"></div>
          <div className="route-point">
            <div className="route-marker current">📦</div>
            <span>{data.currentLocation}</span>
          </div>
          <div className="route-line"></div>
          <div className="route-point">
            <div className="route-marker destination">D</div>
            <span>{data.shipment.destination}</span>
          </div>
        </div>
      </div>
    </div>
  )
}

export default TrackingMap
