// Environment configuration
export const config = {
  // DHL API Configuration
  dhl: {
    apiKey: import.meta.env.VITE_DHL_API_KEY,
    apiSecret: import.meta.env.VITE_DHL_API_SECRET,
    baseUrl: import.meta.env.VITE_DHL_BASE_URL || 'https://api-eu.dhl.com',
    accountNumber: import.meta.env.VITE_DHL_ACCOUNT_NUMBER,
    isProduction: import.meta.env.VITE_APP_ENV === 'production'
  },

  // EasyPost Configuration (Backup)
  easypost: {
    apiKey: import.meta.env.VITE_EASYPOST_API_KEY,
    testApiKey: import.meta.env.VITE_EASYPOST_TEST_API_KEY,
    baseUrl: import.meta.env.VITE_EASYPOST_BASE_URL || 'https://api.easypost.com/v2',
    isProduction: import.meta.env.VITE_APP_ENV === 'production'
  },

  // Mapbox Configuration
  mapbox: {
    accessToken: import.meta.env.VITE_MAPBOX_ACCESS_TOKEN,
    styleUrl: import.meta.env.VITE_MAPBOX_STYLE_URL || 'mapbox://styles/mapbox/streets-v11'
  },

  // API Configuration
  api: {
    baseUrl: import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001/api',
    timeout: parseInt(import.meta.env.VITE_API_TIMEOUT) || 10000
  },

  // Application Configuration
  app: {
    name: import.meta.env.VITE_APP_NAME || 'ShipLogistics Admin',
    version: import.meta.env.VITE_APP_VERSION || '1.0.0',
    env: import.meta.env.VITE_APP_ENV || 'development'
  },

  // Feature Flags
  features: {
    realTimeTracking: import.meta.env.VITE_ENABLE_REAL_TIME_TRACKING === 'true',
    analytics: import.meta.env.VITE_ENABLE_ANALYTICS === 'true',
    notifications: import.meta.env.VITE_ENABLE_NOTIFICATIONS === 'true'
  }
}

// Validation function to check required environment variables
export const validateConfig = () => {
  const requiredVars = [
    'VITE_DHL_API_KEY',
    'VITE_MAPBOX_ACCESS_TOKEN'
  ]

  const optionalVars = [
    'VITE_EASYPOST_API_KEY',
    'VITE_DHL_ACCOUNT_NUMBER'
  ]

  const missing = requiredVars.filter(varName => !import.meta.env[varName])
  const missingOptional = optionalVars.filter(varName => !import.meta.env[varName])

  if (missing.length > 0) {
    console.warn('Missing required environment variables:', missing)
    console.warn('Please check your .env file and ensure all required variables are set')
  }

  if (missingOptional.length > 0) {
    console.info('Missing optional environment variables:', missingOptional)
  }

  return missing.length === 0
}

export default config
