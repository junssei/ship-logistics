import { useEffect, useRef, useState } from 'react'
import mapboxgl from 'mapbox-gl'
import MapboxService from '../services/mapboxService.js'
import { config } from '../config/env.js'

// Import Mapbox CSS
import 'mapbox-gl/dist/mapbox-gl.css'

const MapboxMap = ({ 
  origin, 
  destination, 
  currentLocation, 
  height = '300px',
  showRoute = true,
  markers = []
}) => {
  const mapContainer = useRef(null)
  const map = useRef(null)
  const [mapLoaded, setMapLoaded] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    // Check if Mapbox token is available
    if (!config.mapbox.accessToken || config.mapbox.accessToken === 'pk.your_mapbox_token_here') {
      setError('Mapbox access token not configured')
      return
    }

    if (map.current) return // Initialize map only once

    try {
      mapboxgl.accessToken = config.mapbox.accessToken

      map.current = new mapboxgl.Map({
        container: mapContainer.current,
        style: config.mapbox.styleUrl,
        center: [-98.5795, 39.8283], // Center of US
        zoom: 4
      })

      map.current.on('load', () => {
        setMapLoaded(true)
        addMarkersAndRoute()
      })

      map.current.on('error', (e) => {
        console.error('Mapbox error:', e)
        setError('Failed to load map')
      })

    } catch (err) {
      console.error('Error initializing Mapbox:', err)
      setError('Failed to initialize map')
    }

    return () => {
      if (map.current) {
        map.current.remove()
      }
    }
  }, [])

  useEffect(() => {
    if (mapLoaded && map.current) {
      addMarkersAndRoute()
    }
  }, [origin, destination, currentLocation, markers, mapLoaded])

  const addMarkersAndRoute = async () => {
    if (!map.current || !mapLoaded) return

    try {
      // Clear existing markers and sources
      clearMapData()

      const bounds = new mapboxgl.LngLatBounds()

      // Add origin marker
      if (origin) {
        const originCoords = await getCoordinates(origin)
        if (originCoords) {
          addMarker(originCoords, 'Origin', '#3b82f6')
          bounds.extend([originCoords.longitude, originCoords.latitude])
        }
      }

      // Add destination marker
      if (destination) {
        const destCoords = await getCoordinates(destination)
        if (destCoords) {
          addMarker(destCoords, 'Destination', '#10b981')
          bounds.extend([destCoords.longitude, destCoords.latitude])
        }
      }

      // Add current location marker
      if (currentLocation) {
        const currentCoords = await getCoordinates(currentLocation)
        if (currentCoords) {
          addMarker(currentCoords, 'Current Location', '#f59e0b')
          bounds.extend([currentCoords.longitude, currentCoords.latitude])
        }
      }

      // Add custom markers
      for (const marker of markers) {
        if (marker.coordinates) {
          addMarker(marker.coordinates, marker.title, marker.color)
          bounds.extend([marker.coordinates.longitude, marker.coordinates.latitude])
        }
      }

      // Add route if both origin and destination exist
      if (origin && destination && showRoute) {
        await addRoute(origin, destination)
      }

      // Fit map to bounds if we have markers
      if (!bounds.isEmpty()) {
        map.current.fitBounds(bounds, {
          padding: 50,
          maxZoom: 12
        })
      }

    } catch (err) {
      console.error('Error adding markers and route:', err)
    }
  }

  const getCoordinates = async (location) => {
    try {
      if (typeof location === 'string') {
        return await MapboxService.geocodeAddress(location)
      } else if (location.latitude && location.longitude) {
        return location
      }
      return null
    } catch (err) {
      console.error('Error geocoding location:', location, err)
      return null
    }
  }

  const addMarker = (coordinates, title, color = '#3b82f6') => {
    const el = document.createElement('div')
    el.className = 'custom-marker'
    el.style.backgroundColor = color
    el.style.width = '12px'
    el.style.height = '12px'
    el.style.borderRadius = '50%'
    el.style.border = '2px solid white'
    el.style.boxShadow = '0 2px 4px rgba(0,0,0,0.3)'

    new mapboxgl.Marker(el)
      .setLngLat([coordinates.longitude, coordinates.latitude])
      .setPopup(new mapboxgl.Popup().setHTML(`<strong>${title}</strong>`))
      .addTo(map.current)
  }

  const addRoute = async (origin, destination) => {
    try {
      const originCoords = await getCoordinates(origin)
      const destCoords = await getCoordinates(destination)

      if (!originCoords || !destCoords) return

      const routeData = await MapboxService.getDirections(originCoords, destCoords)
      
      if (routeData && routeData.geometry) {
        map.current.addSource('route', {
          type: 'geojson',
          data: {
            type: 'Feature',
            properties: {},
            geometry: routeData.geometry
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
            'line-width': 3,
            'line-opacity': 0.8
          }
        })
      }
    } catch (err) {
      console.error('Error adding route:', err)
    }
  }

  const clearMapData = () => {
    if (!map.current) return

    // Remove route layer and source
    if (map.current.getLayer('route')) {
      map.current.removeLayer('route')
    }
    if (map.current.getSource('route')) {
      map.current.removeSource('route')
    }

    // Clear existing markers (this is a simplified approach)
    const markers = document.querySelectorAll('.custom-marker')
    markers.forEach(marker => marker.remove())
  }

  if (error) {
    return (
      <div 
        className="map-error" 
        style={{ 
          height, 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center',
          background: '#f1f5f9',
          border: '1px solid #e2e8f0',
          borderRadius: '12px',
          color: '#64748b',
          fontSize: '14px'
        }}
      >
        <div style={{ textAlign: 'center' }}>
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1">
            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
            <circle cx="12" cy="10" r="3"></circle>
          </svg>
          <p>Map unavailable</p>
          <small>{error}</small>
        </div>
      </div>
    )
  }

  return (
    <div 
      ref={mapContainer} 
      className="mapbox-container"
      style={{ 
        height, 
        width: '100%',
        borderRadius: '12px',
        overflow: 'hidden',
        border: '1px solid #e2e8f0'
      }} 
    />
  )
}

export default MapboxMap
