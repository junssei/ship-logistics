import { config } from '../config/env.js'

export class MapboxService {
  static baseUrl = 'https://api.mapbox.com'
  static accessToken = config.mapbox.accessToken

  // Geocoding - Convert address to coordinates
  static async geocodeAddress(address) {
    try {
      const encodedAddress = encodeURIComponent(address)
      const response = await fetch(
        `${this.baseUrl}/geocoding/v5/mapbox.places/${encodedAddress}.json?access_token=${this.accessToken}`
      )
      const data = await response.json()
      
      if (data.features && data.features.length > 0) {
        const [lng, lat] = data.features[0].center
        return {
          latitude: lat,
          longitude: lng,
          address: data.features[0].place_name
        }
      }
      throw new Error('Address not found')
    } catch (error) {
      console.error('Geocoding error:', error)
      throw new Error('Failed to geocode address')
    }
  }

  // Reverse geocoding - Convert coordinates to address
  static async reverseGeocode(latitude, longitude) {
    try {
      const response = await fetch(
        `${this.baseUrl}/geocoding/v5/mapbox.places/${longitude},${latitude}.json?access_token=${this.accessToken}`
      )
      const data = await response.json()
      
      if (data.features && data.features.length > 0) {
        return {
          address: data.features[0].place_name,
          latitude,
          longitude
        }
      }
      throw new Error('Location not found')
    } catch (error) {
      console.error('Reverse geocoding error:', error)
      throw new Error('Failed to reverse geocode coordinates')
    }
  }

  // Get directions between two points
  static async getDirections(origin, destination, profile = 'driving') {
    try {
      const originCoords = `${origin.longitude},${origin.latitude}`
      const destCoords = `${destination.longitude},${destination.latitude}`
      
      const response = await fetch(
        `${this.baseUrl}/directions/v5/mapbox/${profile}/${originCoords};${destCoords}?geometries=geojson&access_token=${this.accessToken}`
      )
      const data = await response.json()
      
      if (data.routes && data.routes.length > 0) {
        return {
          route: data.routes[0],
          distance: data.routes[0].distance,
          duration: data.routes[0].duration,
          geometry: data.routes[0].geometry
        }
      }
      throw new Error('No route found')
    } catch (error) {
      console.error('Directions error:', error)
      throw new Error('Failed to get directions')
    }
  }

  // Get route optimization for multiple stops
  static async optimizeRoute(coordinates, profile = 'driving') {
    try {
      const coordString = coordinates
        .map(coord => `${coord.longitude},${coord.latitude}`)
        .join(';')
      
      const response = await fetch(
        `${this.baseUrl}/optimized-trips/v1/mapbox/${profile}/${coordString}?source=first&destination=last&roundtrip=false&access_token=${this.accessToken}`
      )
      const data = await response.json()
      
      if (data.trips && data.trips.length > 0) {
        return {
          optimizedRoute: data.trips[0],
          waypoints: data.waypoints,
          distance: data.trips[0].distance,
          duration: data.trips[0].duration
        }
      }
      throw new Error('Route optimization failed')
    } catch (error) {
      console.error('Route optimization error:', error)
      throw new Error('Failed to optimize route')
    }
  }

  // Get static map image URL
  static getStaticMapUrl(coordinates, options = {}) {
    const {
      width = 600,
      height = 400,
      zoom = 10,
      style = 'streets-v11',
      markers = []
    } = options

    let url = `${this.baseUrl}/styles/v1/mapbox/${style}/static`
    
    // Add markers
    if (markers.length > 0) {
      const markerString = markers
        .map(marker => `pin-s-${marker.color || 'blue'}(${marker.longitude},${marker.latitude})`)
        .join(',')
      url += `/${markerString}`
    }
    
    // Add center coordinates and zoom
    url += `/${coordinates.longitude},${coordinates.latitude},${zoom}`
    
    // Add dimensions and access token
    url += `/${width}x${height}?access_token=${this.accessToken}`
    
    return url
  }

  // Create map configuration for interactive maps
  static createMapConfig(center, zoom = 10) {
    return {
      accessToken: this.accessToken,
      style: config.mapbox.styleUrl,
      center: [center.longitude, center.latitude],
      zoom: zoom,
      interactive: true
    }
  }
}

// Mock service for development when Mapbox token is not available
export class MockMapboxService {
  static async geocodeAddress(address) {
    await new Promise(resolve => setTimeout(resolve, 500))
    // Return mock coordinates for common cities
    const mockCoordinates = {
      'New York': { latitude: 40.7128, longitude: -74.0060 },
      'Los Angeles': { latitude: 34.0522, longitude: -118.2437 },
      'Chicago': { latitude: 41.8781, longitude: -87.6298 },
      'Houston': { latitude: 29.7604, longitude: -95.3698 }
    }
    
    const city = Object.keys(mockCoordinates).find(city => 
      address.toLowerCase().includes(city.toLowerCase())
    )
    
    if (city) {
      return {
        ...mockCoordinates[city],
        address: `${city}, USA`
      }
    }
    
    return {
      latitude: 40.7128,
      longitude: -74.0060,
      address: address
    }
  }

  static async getDirections(origin, destination) {
    await new Promise(resolve => setTimeout(resolve, 800))
    return {
      distance: 450000, // 450km
      duration: 16200, // 4.5 hours
      geometry: {
        type: 'LineString',
        coordinates: [
          [origin.longitude, origin.latitude],
          [destination.longitude, destination.latitude]
        ]
      }
    }
  }

  static getStaticMapUrl(coordinates, options = {}) {
    const { width = 600, height = 400 } = options
    return `https://via.placeholder.com/${width}x${height}/4A90E2/FFFFFF?text=Map+Preview`
  }

  static createMapConfig(center, zoom = 10) {
    return {
      center: [center.longitude, center.latitude],
      zoom: zoom,
      mockMap: true
    }
  }
}

// Export the appropriate service based on environment
export default config.mapbox.accessToken && config.mapbox.accessToken !== 'pk.your_mapbox_token_here'
  ? MapboxService 
  : MockMapboxService
