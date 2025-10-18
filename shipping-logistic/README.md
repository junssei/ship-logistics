# ShipLogistics - Admin Dashboard

A modern, responsive shipping logistics admin interface built with React, Vite, EasyPost API, and Mapbox integration.

## 🚀 Features

- **📊 Dashboard Overview** - Real-time statistics and performance metrics
- **📦 Shipment Management** - Create, track, and manage shipments
- **🔍 Package Tracking** - Real-time tracking with interactive maps
- **📈 Analytics & Reports** - Comprehensive business insights
- **👥 Customer Management** - Customer relationship management
- **⚙️ Settings Panel** - Configurable application settings
- **🗺️ Interactive Maps** - Mapbox integration for route visualization
- **📱 Responsive Design** - Mobile-first, works on all devices

## 🛠️ Tech Stack

- **Frontend**: React 19, Vite
- **Styling**: Modern CSS with responsive design
- **APIs**: DHL Shipping API (primary), EasyPost (fallback), Mapbox (maps & geocoding)
- **HTTP Client**: Axios
- **Maps**: Mapbox GL JS

## 📋 Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- DHL Developer account (for shipping functionality)
- Mapbox account (for map features)
- EasyPost API account (optional fallback)

## 🚀 Quick Start

### 1. Clone and Install

```bash
git clone <repository-url>
cd shipping-logistic
npm install
```

### 2. Set Up Backend (SQLite Database)

The application includes a built-in SQLite backend for data persistence. To set it up:

#### Option A: Automatic Setup
```bash
# Install backend dependencies
npm install express cors sqlite3 uuid concurrently

# Run both frontend and backend together
npm run dev:full
```

#### Option B: Manual Setup
```bash
# Terminal 1: Start the backend server
npm run server

# Terminal 2: Start the frontend
npm run dev
```

The backend will:
- Create a SQLite database (`shipments.db`) automatically
- Set up tables for shipments and tracking events
- Provide REST API endpoints for data management
- Run on `http://localhost:3001`

### 2. Environment Setup

Copy the example environment file:

```bash
cp .env.example .env
```

Update `.env` with your API keys:

```env
# DHL API Configuration
VITE_DHL_API_KEY=your_dhl_api_key_here
VITE_DHL_API_SECRET=your_dhl_api_secret_here
VITE_DHL_ACCOUNT_NUMBER=your_dhl_account_number

# Mapbox Configuration
VITE_MAPBOX_ACCESS_TOKEN=your_mapbox_access_token_here

# EasyPost API Configuration (optional fallback)
VITE_EASYPOST_API_KEY=your_easypost_api_key_here

# Backend API Configuration (optional)
VITE_API_BASE_URL=http://localhost:3001/api
```

### 3. Get API Keys

#### DHL Developer Setup:
1. Sign up at [DHL Developer Portal](https://developer.dhl.com/)
2. Create a new shipping application
3. Get your API Key and API Secret from the app dashboard
4. Add your DHL account number (if available)

#### Mapbox Setup:
1. Sign up at [Mapbox](https://www.mapbox.com/)
2. Create a new access token
3. Add your token to the `.env` file

#### EasyPost Setup (Optional):
1. Sign up at [EasyPost](https://www.easypost.com/)
2. Get your API keys from the dashboard
3. Use test keys for development

### 4. Run the Application

```bash
npm run dev
```

The application will be available at `http://localhost:5173`

## 🏗️ Project Structure

```
src/
├── components/          # React components
│   ├── Dashboard.jsx    # Main dashboard router
│   ├── DashboardOverview.jsx
│   ├── ShipmentsList.jsx
│   ├── TrackingView.jsx
│   ├── AnalyticsView.jsx
│   ├── CustomersView.jsx
│   ├── SettingsView.jsx
│   ├── MapboxMap.jsx    # Interactive map component
│   └── DashboardMap.jsx # Dashboard map widget
├── services/           # API service layers
│   ├── api.js         # Base API client
│   ├── easypostService.js
│   ├── mapboxService.js
│   └── index.js
├── hooks/             # Custom React hooks
│   ├── useShipments.js
│   └── useTracking.js
├── config/           # Configuration
│   └── env.js        # Environment config
├── App.jsx          # Main app component
├── App.css         # Main styles
└── main.jsx        # Entry point
```

## 🔧 Configuration

### Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `VITE_EASYPOST_API_KEY` | EasyPost production API key | Yes |
| `VITE_EASYPOST_TEST_API_KEY` | EasyPost test API key | Yes |
| `VITE_MAPBOX_ACCESS_TOKEN` | Mapbox access token | Yes |
| `VITE_API_BASE_URL` | Backend API URL | No |
| `VITE_APP_ENV` | Environment (development/production) | No |

### Feature Flags

Enable/disable features using environment variables:

```env
VITE_ENABLE_REAL_TIME_TRACKING=true
VITE_ENABLE_ANALYTICS=true
VITE_ENABLE_NOTIFICATIONS=true
```

## 🚚 API Integration

### EasyPost Integration

The application integrates with EasyPost for:
- Creating shipping labels
- Tracking packages
- Rate shopping
- Address validation
- Batch operations

### Mapbox Integration

Mapbox provides:
- Interactive maps
- Geocoding services
- Route optimization
- Static map images

## 📱 Responsive Design

The interface is fully responsive with breakpoints:
- **Desktop**: 1024px and above
- **Tablet**: 768px - 1023px
- **Mobile**: Below 768px

## 🎨 Customization

### Styling

The application uses modern CSS with:
- CSS Grid and Flexbox layouts
- CSS custom properties for theming
- Responsive design patterns
- Smooth animations and transitions

### Theme Colors

Primary colors can be customized in `App.css`:
- Primary: `#3b82f6` (Blue)
- Success: `#10b981` (Green)
- Warning: `#f59e0b` (Orange)
- Error: `#ef4444` (Red)

## 🚀 Deployment

### Build for Production

```bash
npm run build
```

### Environment Setup for Production

1. Set `VITE_APP_ENV=production` in your production environment
2. Use production API keys
3. Configure your backend API URL

### Deployment Options

- **Netlify**: Drag and drop the `dist` folder
- **Vercel**: Connect your Git repository
- **AWS S3**: Upload the `dist` folder to S3 bucket
- **Traditional hosting**: Upload `dist` folder contents

## 🔍 Development

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

### Mock Data

The application includes mock data services that activate when API keys are not configured, allowing you to:
- Test the interface without API keys
- Develop offline
- Demo the application

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For support and questions:
1. Check the documentation
2. Review the `.env.example` file
3. Ensure all API keys are properly configured
4. Check the browser console for errors

## 🔮 Future Enhancements

- Real-time notifications
- Advanced analytics dashboard
- Multi-carrier support
- Automated reporting
- Mobile app integration
- Webhook management
- Custom branding options
