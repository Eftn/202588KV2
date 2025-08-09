# ClaimIQ Backend API

A comprehensive backend API server for the ClaimIQ AI-powered claims optimization platform.

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- Docker Desktop
- Git

### Setup Instructions

1. **Clone and navigate to backend:**
   ```bash
   cd backend
   ```

2. **Run the setup script:**
   ```bash
   # Windows
   setup.bat
   
   # Mac/Linux
   chmod +x setup.sh
   ./setup.sh
   ```

   This will:
   - Install all dependencies
   - Start PostgreSQL and Redis via Docker
   - Create the database schema
   - Generate Prisma client
   - Seed demo data

3. **Start the development server:**
   ```bash
   npm run dev
   ```

   The API will be available at `http://localhost:3001`

## 📁 Project Structure

```
backend/
├── src/
│   ├── controllers/     # Route controllers
│   ├── middleware/      # Express middleware
│   ├── routes/          # API routes
│   ├── services/        # Business logic
│   ├── utils/           # Helper functions
│   ├── websocket/       # WebSocket handlers
│   └── server.ts        # Main server file
├── prisma/
│   ├── schema.prisma    # Database schema
│   ├── migrations/      # Database migrations
│   └── seed.ts          # Seed data script
├── docker-compose.yml   # Docker services
└── package.json         # Dependencies
```

## 🔌 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/logout` - Logout user
- `GET /api/auth/me` - Get current user
- `POST /api/auth/refresh` - Refresh token

### Claims Management
- `GET /api/claims` - List claims with filters
- `GET /api/claims/:id` - Get claim details
- `POST /api/claims` - Create new claim
- `PUT /api/claims/:id` - Update claim
- `DELETE /api/claims/:id` - Delete claim
- `POST /api/claims/:id/notes` - Add note to claim
- `GET /api/claims/analytics/summary` - Get claims analytics

### Appeals Management
- `GET /api/appeals` - List appeals
- `GET /api/appeals/:id` - Get appeal details
- `POST /api/appeals` - Create appeal
- `PUT /api/appeals/:id` - Update appeal
- `DELETE /api/appeals/:id` - Delete appeal

### Analytics
- `GET /api/analytics/dashboard` - Dashboard metrics
- `GET /api/analytics/heatmap/:type` - Heatmap data
- `GET /api/analytics/trends` - Trend analysis

### AI Agents
- `GET /api/agents` - List agents
- `GET /api/agents/:id` - Get agent details
- `POST /api/agents/:id/execute` - Execute agent
- `PUT /api/agents/:id/status` - Update agent status

### Dashboard
- `GET /api/dashboard/executive/metrics` - Executive metrics
- `GET /api/dashboard/alerts` - System alerts
- `GET /api/dashboard/insights` - AI insights

## 🔐 Authentication

The API uses JWT tokens for authentication. Include the token in the Authorization header:

```
Authorization: Bearer <your-jwt-token>
```

## 🔄 Real-time Updates

Connect to the WebSocket server for real-time updates:

```javascript
const socket = io('http://localhost:3001', {
  auth: {
    token: 'your-jwt-token'
  }
});

// Subscribe to claim updates
socket.emit('claim:subscribe', claimId);
socket.on('claim:updated', (data) => {
  console.log('Claim updated:', data);
});
```

## 🗄️ Database

### Schema Overview
- **Users** - System users with roles
- **Claims** - Insurance claims
- **Appeals** - Claim appeals
- **Agents** - AI agents
- **Patients** - Patient records
- **Providers** - Healthcare providers
- **Payers** - Insurance companies
- **Documents** - Uploaded documents
- **AuditLogs** - Activity tracking

### Migrations
```bash
# Create new migration
npx prisma migrate dev --name your_migration_name

# Apply migrations
npx prisma migrate deploy

# Reset database
npx prisma migrate reset
```

## 🧪 Testing

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run specific test file
npm test auth.test.ts
```

## 🚀 Deployment

### Environment Variables
Create a `.env` file with:
```env
DATABASE_URL=postgresql://user:password@localhost:5432/claimiq
REDIS_URL=redis://localhost:6379
JWT_SECRET=your-secret-key
JWT_EXPIRES_IN=7d
PORT=3001
NODE_ENV=production
```

### Production Build
```bash
npm run build
npm start
```

### Docker Deployment
```bash
docker-compose -f docker-compose.prod.yml up -d
```

## 📊 API Documentation

Interactive API documentation is available at:
- Swagger UI: `http://localhost:3001/api-docs`
- Postman Collection: `docs/ClaimIQ.postman_collection.json`

## 🛠️ Development

### Adding New Endpoints
1. Create route file in `src/routes/`
2. Add validation schemas
3. Implement controller logic
4. Add to server.ts
5. Update tests

### Database Changes
1. Update `prisma/schema.prisma`
2. Run `npx prisma migrate dev`
3. Update seed data if needed

### WebSocket Events
- `claim:created` - New claim created
- `claim:updated` - Claim updated
- `appeal:created` - New appeal
- `agent:status` - Agent status change
- `dashboard:update` - Dashboard metrics update

## 🐛 Troubleshooting

### Common Issues

1. **Port already in use**
   ```bash
   # Find process using port
   netstat -ano | findstr :3001
   # Kill process
   taskkill /PID <process-id> /F
   ```

2. **Database connection failed**
   - Ensure Docker is running
   - Check PostgreSQL container: `docker ps`
   - Verify DATABASE_URL in .env

3. **Redis connection failed**
   - Check Redis container: `docker ps`
   - Verify REDIS_URL in .env

## 📝 License

Copyright © 2025 ClaimIQ. All rights reserved.