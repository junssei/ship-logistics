import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import sqlite3 from "sqlite3";
import { v4 as uuidv4 } from "uuid";
import path from "path";
import { fileURLToPath } from 'url';

// ES module compatibility
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config();
const app = express();
app.use(cors());
app.use(express.json());

// Database setup
const dbPath = path.join(__dirname, 'shipments.db');
const db = new sqlite3.Database(dbPath);

// Initialize database tables
db.serialize(() => {
  // Shipments table
  db.run(`
    CREATE TABLE IF NOT EXISTS shipments (
      id TEXT PRIMARY KEY,
      tracking_number TEXT UNIQUE NOT NULL,
      customer_name TEXT NOT NULL,
      customer_email TEXT,
      customer_phone TEXT,
      origin_address TEXT NOT NULL,
      origin_city TEXT NOT NULL,
      origin_state TEXT,
      origin_country TEXT NOT NULL,
      origin_postal_code TEXT NOT NULL,
      destination_address TEXT NOT NULL,
      destination_city TEXT NOT NULL,
      destination_state TEXT,
      destination_country TEXT NOT NULL,
      destination_postal_code TEXT NOT NULL,
      weight REAL,
      length REAL,
      width REAL,
      height REAL,
      service_type TEXT DEFAULT 'DHL Express',
      status TEXT DEFAULT 'created',
      carrier TEXT DEFAULT 'DHL',
      declared_value REAL DEFAULT 100,
      currency TEXT DEFAULT 'USD',
      description TEXT DEFAULT 'General goods',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      estimated_delivery DATE,
      actual_delivery DATE,
      easypost_response TEXT,
      tracking_url TEXT
    )
  `);

  // Tracking events table
  db.run(`
    CREATE TABLE IF NOT EXISTS tracking_events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      shipment_id TEXT NOT NULL,
      event_datetime DATETIME NOT NULL,
      status TEXT NOT NULL,
      message TEXT NOT NULL,
      location_city TEXT,
      location_state TEXT,
      location_country TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (shipment_id) REFERENCES shipments (id)
    )
  `);

  console.log('📊 Database tables initialized');
});

// Shipment API Routes
// Get all shipments
app.get('/api/shipments', (req, res) => {
  const query = `
    SELECT 
      id,
      tracking_number,
      customer_name,
      customer_email,
      origin_city,
      origin_state,
      origin_country,
      destination_city,
      destination_state,
      destination_country,
      weight,
      service_type,
      status,
      carrier,
      created_at,
      estimated_delivery,
      tracking_url
    FROM shipments 
    ORDER BY created_at DESC
  `;
  
  db.all(query, [], (err, rows) => {
    if (err) {
      console.error('Error fetching shipments:', err);
      return res.status(500).json({ error: 'Failed to fetch shipments' });
    }
    
    const formattedShipments = rows.map(row => ({
      id: row.id,
      tracking_code: row.tracking_number,
      trackingNumber: row.tracking_number,
      customer: row.customer_name,
      origin: `${row.origin_city}, ${row.origin_state || row.origin_country}`,
      destination: `${row.destination_city}, ${row.destination_state || row.destination_country}`,
      weight: row.weight ? `${row.weight} kg` : 'N/A',
      service: row.service_type,
      status: row.status,
      carrier: row.carrier,
      created_at: row.created_at,
      estimatedDelivery: row.estimated_delivery,
      trackingUrl: row.tracking_url
    }));
    
    res.json({ shipments: formattedShipments });
  });
});

// Create new shipment
app.post('/api/shipments', async (req, res) => {
  const {
    customer_name,
    customer_email,
    customer_phone,
    origin_address,
    origin_city,
    origin_state,
    origin_country,
    origin_postal_code,
    destination_address,
    destination_city,
    destination_state,
    destination_country,
    destination_postal_code,
    weight,
    length,
    width,
    height,
    service_type,
    declared_value,
    currency,
    description
  } = req.body;

  // Validate required fields
  if (!customer_name || !origin_address || !origin_city || !origin_country || 
      !origin_postal_code || !destination_address || !destination_city || 
      !destination_country || !destination_postal_code) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  const shipmentId = uuidv4();
  const trackingNumber = 'DHL' + Math.random().toString(36).substr(2, 9).toUpperCase();
  const trackingUrl = `https://www.dhl.com/track?AWB=${trackingNumber}`;

  const insertQuery = `
    INSERT INTO shipments (
      id, tracking_number, customer_name, customer_email, customer_phone,
      origin_address, origin_city, origin_state, origin_country, origin_postal_code,
      destination_address, destination_city, destination_state, destination_country, destination_postal_code,
      weight, length, width, height, service_type, declared_value, currency, description, tracking_url
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `;

  const values = [
    shipmentId, trackingNumber, customer_name, customer_email, customer_phone,
    origin_address, origin_city, origin_state, origin_country, origin_postal_code,
    destination_address, destination_city, destination_state, destination_country, destination_postal_code,
    weight, length, width, height, service_type || 'DHL Express', 
    declared_value || 100, currency || 'USD', description || 'General goods', trackingUrl
  ];

  db.run(insertQuery, values, function(err) {
    if (err) {
      console.error('Error creating shipment:', err);
      return res.status(500).json({ error: 'Failed to create shipment' });
    }

    // Add initial tracking event
    const eventQuery = `
      INSERT INTO tracking_events (shipment_id, event_datetime, status, message, location_city, location_country)
      VALUES (?, datetime('now'), 'created', 'Shipment created', ?, ?)
    `;
    
    db.run(eventQuery, [shipmentId, origin_city, origin_country], (eventErr) => {
      if (eventErr) {
        console.warn('Warning: Could not create initial tracking event:', eventErr);
      }
    });

    const newShipment = {
      id: shipmentId,
      trackingNumber: trackingNumber,
      status: 'created',
      carrier: 'DHL',
      service: service_type || 'DHL Express',
      created_at: new Date().toISOString(),
      trackingUrl: trackingUrl
    };

    res.status(201).json(newShipment);
  });
});

// Get tracking information
app.get('/api/tracking/:trackingNumber', (req, res) => {
  const { trackingNumber } = req.params;
  
  // Get shipment details
  db.get(
    'SELECT * FROM shipments WHERE tracking_number = ?',
    [trackingNumber],
    (err, shipment) => {
      if (err) {
        console.error('Error fetching tracking info:', err);
        return res.status(500).json({ error: 'Failed to fetch tracking information' });
      }
      
      if (!shipment) {
        return res.status(404).json({ error: 'Tracking number not found' });
      }
      
      // Get tracking events
      db.all(
        'SELECT * FROM tracking_events WHERE shipment_id = ? ORDER BY event_datetime DESC',
        [shipment.id],
        (eventsErr, events) => {
          if (eventsErr) {
            console.error('Error fetching tracking events:', eventsErr);
            return res.status(500).json({ error: 'Failed to fetch tracking events' });
          }
          
          const trackingData = {
            id: shipment.id,
            tracking_code: shipment.tracking_number,
            status: shipment.status,
            carrier: shipment.carrier,
            service: shipment.service_type,
            est_delivery_date: shipment.estimated_delivery,
            tracking_details: events.map(event => ({
              datetime: event.event_datetime,
              status: event.status,
              message: event.message,
              tracking_location: {
                city: event.location_city,
                state: event.location_state,
                country: event.location_country
              }
            }))
          };
          
          res.json(trackingData);
        }
      );
    }
  );
});

// Update shipment
app.put('/api/shipments/:id', (req, res) => {
  const { id } = req.params;
  const {
    customer_name,
    customer_email,
    customer_phone,
    origin_address,
    origin_city,
    origin_state,
    origin_country,
    origin_postal_code,
    destination_address,
    destination_city,
    destination_state,
    destination_country,
    destination_postal_code,
    weight,
    length,
    width,
    height,
    service_type,
    declared_value,
    currency,
    description
  } = req.body;

  const updateQuery = `
    UPDATE shipments SET
      customer_name = ?,
      customer_email = ?,
      customer_phone = ?,
      origin_address = ?,
      origin_city = ?,
      origin_state = ?,
      origin_country = ?,
      origin_postal_code = ?,
      destination_address = ?,
      destination_city = ?,
      destination_state = ?,
      destination_country = ?,
      destination_postal_code = ?,
      weight = ?,
      length = ?,
      width = ?,
      height = ?,
      service_type = ?,
      declared_value = ?,
      currency = ?,
      description = ?,
      updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `;

  db.run(updateQuery, [
    customer_name,
    customer_email,
    customer_phone,
    origin_address,
    origin_city,
    origin_state,
    origin_country,
    origin_postal_code,
    destination_address,
    destination_city,
    destination_state,
    destination_country,
    destination_postal_code,
    weight,
    length,
    width,
    height,
    service_type,
    declared_value,
    currency,
    description,
    id
  ], function(err) {
    if (err) {
      console.error('Error updating shipment:', err);
      return res.status(500).json({ error: 'Failed to update shipment' });
    }

    if (this.changes === 0) {
      return res.status(404).json({ error: 'Shipment not found' });
    }

    // Get the updated shipment
    db.get('SELECT * FROM shipments WHERE id = ?', [id], (selectErr, shipment) => {
      if (selectErr) {
        console.error('Error fetching updated shipment:', selectErr);
        return res.status(500).json({ error: 'Failed to fetch updated shipment' });
      }

      res.json({
        message: 'Shipment updated successfully',
        shipment: shipment
      });
    });
  });
});

// Analytics endpoints
app.get('/api/analytics/dashboard', (req, res) => {
  // Get dashboard statistics
  const queries = {
    totalShipments: 'SELECT COUNT(*) as count FROM shipments',
    activeShipments: "SELECT COUNT(*) as count FROM shipments WHERE status IN ('created', 'in_transit', 'out_for_delivery')",
    deliveredShipments: "SELECT COUNT(*) as count FROM shipments WHERE status = 'delivered'",
    recentShipments: 'SELECT COUNT(*) as count FROM shipments WHERE created_at >= datetime("now", "-7 days")',
    statusBreakdown: 'SELECT status, COUNT(*) as count FROM shipments GROUP BY status',
    monthlyTrend: `
      SELECT 
        strftime('%Y-%m', created_at) as month,
        COUNT(*) as count 
      FROM shipments 
      WHERE created_at >= datetime('now', '-12 months')
      GROUP BY strftime('%Y-%m', created_at)
      ORDER BY month
    `
  };

  const results = {};
  let completedQueries = 0;
  const totalQueries = Object.keys(queries).length;

  Object.entries(queries).forEach(([key, query]) => {
    if (key === 'statusBreakdown' || key === 'monthlyTrend') {
      db.all(query, [], (err, rows) => {
        if (err) {
          console.error(`Error in ${key} query:`, err);
          results[key] = [];
        } else {
          results[key] = rows;
        }
        completedQueries++;
        if (completedQueries === totalQueries) {
          sendDashboardResponse();
        }
      });
    } else {
      db.get(query, [], (err, row) => {
        if (err) {
          console.error(`Error in ${key} query:`, err);
          results[key] = 0;
        } else {
          results[key] = row?.count || 0;
        }
        completedQueries++;
        if (completedQueries === totalQueries) {
          sendDashboardResponse();
        }
      });
    }
  });

  function sendDashboardResponse() {
    res.json({
      totalShipments: results.totalShipments,
      activeShipments: results.activeShipments,
      deliveredShipments: results.deliveredShipments,
      recentShipments: results.recentShipments,
      statusBreakdown: results.statusBreakdown,
      monthlyTrend: results.monthlyTrend,
      timestamp: new Date().toISOString()
    });
  }
});

// Geocoding endpoint
app.post('/api/geocode', async (req, res) => {
  const { address } = req.body;
  
  if (!address) {
    return res.status(400).json({ error: 'Address is required' });
  }

  try {
    // Using a free geocoding service (you can replace with your preferred service)
    const axios = await import('axios');
    const response = await axios.default.get(`https://nominatim.openstreetmap.org/search`, {
      params: {
        q: address,
        format: 'json',
        limit: 1
      },
      headers: {
        'User-Agent': 'ShippingLogistics/1.0'
      }
    });

    if (response.data && response.data.length > 0) {
      const location = response.data[0];
      res.json({
        latitude: parseFloat(location.lat),
        longitude: parseFloat(location.lon),
        formatted_address: location.display_name,
        address: address
      });
    } else {
      res.status(404).json({ error: 'Address not found' });
    }
  } catch (error) {
    console.error('Geocoding error:', error);
    res.status(500).json({ error: 'Geocoding service unavailable' });
  }
});

// Get shipment route with coordinates
app.get('/api/shipments/:id/route', (req, res) => {
  const { id } = req.params;
  
  db.get('SELECT * FROM shipments WHERE id = ?', [id], async (err, shipment) => {
    if (err) {
      console.error('Error fetching shipment:', err);
      return res.status(500).json({ error: 'Failed to fetch shipment' });
    }
    
    if (!shipment) {
      return res.status(404).json({ error: 'Shipment not found' });
    }

    try {
      // Geocode origin and destination
      const axios = await import('axios');
      
      const originAddress = `${shipment.origin_address}, ${shipment.origin_city}, ${shipment.origin_country}`;
      const destAddress = `${shipment.destination_address}, ${shipment.destination_city}, ${shipment.destination_country}`;
      
      const [originResponse, destResponse] = await Promise.all([
        axios.default.get(`https://nominatim.openstreetmap.org/search`, {
          params: { q: originAddress, format: 'json', limit: 1 },
          headers: { 'User-Agent': 'ShippingLogistics/1.0' }
        }),
        axios.default.get(`https://nominatim.openstreetmap.org/search`, {
          params: { q: destAddress, format: 'json', limit: 1 },
          headers: { 'User-Agent': 'ShippingLogistics/1.0' }
        })
      ]);

      const origin = originResponse.data[0];
      const destination = destResponse.data[0];

      if (!origin || !destination) {
        return res.status(404).json({ error: 'Could not geocode addresses' });
      }

      res.json({
        shipment_id: shipment.id,
        tracking_number: shipment.tracking_number,
        origin: {
          latitude: parseFloat(origin.lat),
          longitude: parseFloat(origin.lon),
          address: originAddress,
          city: shipment.origin_city,
          country: shipment.origin_country
        },
        destination: {
          latitude: parseFloat(destination.lat),
          longitude: parseFloat(destination.lon),
          address: destAddress,
          city: shipment.destination_city,
          country: shipment.destination_country
        },
        status: shipment.status
      });
    } catch (error) {
      console.error('Route geocoding error:', error);
      res.status(500).json({ error: 'Failed to get route coordinates' });
    }
  });
});

// Update shipment status
app.put('/api/shipments/:id/status', (req, res) => {
  const { id } = req.params;
  const { status, message, location } = req.body;

  if (!status) {
    return res.status(400).json({ error: 'Status is required' });
  }

  // Update shipment status
  db.run(
    'UPDATE shipments SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
    [status, id],
    function(err) {
      if (err) {
        console.error('Error updating shipment status:', err);
        return res.status(500).json({ error: 'Failed to update shipment status' });
      }

      if (this.changes === 0) {
        return res.status(404).json({ error: 'Shipment not found' });
      }

      // Add tracking event
      const eventQuery = `
        INSERT INTO tracking_events (shipment_id, event_datetime, status, message, location_city, location_country)
        VALUES (?, datetime('now'), ?, ?, ?, ?)
      `;
      
      db.run(eventQuery, [
        id, 
        status, 
        message || `Status updated to ${status}`,
        location?.city || null,
        location?.country || null
      ], (eventErr) => {
        if (eventErr) {
          console.warn('Warning: Could not create tracking event:', eventErr);
        }
      });

      res.json({ message: 'Shipment status updated successfully' });
    }
  );
});

// Delete shipment
app.delete('/api/shipments/:id', (req, res) => {
  const { id } = req.params;
  
  // Delete tracking events first
  db.run('DELETE FROM tracking_events WHERE shipment_id = ?', [id], (err) => {
    if (err) {
      console.error('Error deleting tracking events:', err);
      return res.status(500).json({ error: 'Failed to delete shipment' });
    }
    
    // Delete shipment
    db.run('DELETE FROM shipments WHERE id = ?', [id], function(deleteErr) {
      if (deleteErr) {
        console.error('Error deleting shipment:', deleteErr);
        return res.status(500).json({ error: 'Failed to delete shipment' });
      }
      
      if (this.changes === 0) {
        return res.status(404).json({ error: 'Shipment not found' });
      }
      
      res.json({ message: 'Shipment deleted successfully' });
    });
  });
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    database: 'SQLite',
    port: process.env.PORT 
  });
});

// Keep your existing routes if they exist
// app.use("/api/shipping", shippingRoutes);
// app.use("/api/location", locationRoutes);
// app.use("/api/referral", referralRoutes);

app.listen(process.env.PORT, () => {
  console.log(`🚀 Server running at http://localhost:${process.env.PORT}`);
  console.log(`📊 Database: ${dbPath}`);
});

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\n🛑 Shutting down server...');
  db.close((err) => {
    if (err) {
      console.error('Error closing database:', err);
    } else {
      console.log('📦 Database connection closed');
    }
    process.exit(0);
  });
});
