# EventHub - Project Architecture & Deployment Guide

## System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     Client Layer                             │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  React.js Frontend (SPA)                             │   │
│  │  - Components: Navigation, EventCard, Modal, etc     │   │
│  │  - Pages: Home, Events, Dashboard, Chat              │   │
│  │  - Services: API client with Axios                   │   │
│  │  - Styling: CSS3 with responsive design              │   │
│  └──────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
                          ↓
                  (REST API calls)
                          ↓
┌─────────────────────────────────────────────────────────────┐
│                   Application Layer                          │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  Flask Backend (Python)                              │   │
│  │  - Routes: Auth, Events, Participants, Messages      │   │
│  │  - Models: User, Event, Participant, Message         │   │
│  │  - Middleware: JWT Authentication, CORS              │   │
│  │  - Services: Database operations, Business logic     │   │
│  └──────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
                          ↓
                   (SQL queries)
                          ↓
┌─────────────────────────────────────────────────────────────┐
│                   Data Layer                                 │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  PostgreSQL Database                                 │   │
│  │  - Tables: users, events, participants, messages     │   │
│  │  - Relationships: ForeignKeys, Constraints           │   │
│  │  - Indexes: Performance optimization                 │   │
│  └──────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
```

## Technology Components

### Frontend Architecture
```
React Application
├── Components/
│   ├── Reusable UI components
│   ├── Form components
│   └── Layout components
├── Pages/
│   ├── Authentication (Login, Register)
│   ├── Event Management (Search, Details, Create, Edit)
│   ├── Dashboards (User, Organizer)
│   └── Communication (Chat)
├── Services/
│   └── API client (axios interceptors)
├── Styles/
│   ├── Global styles
│   └── Component-specific styles
└── State Management
    └── React Hooks (useState, useEffect)
```

### Backend Architecture
```
Flask Application
├── Models/
│   ├── User model with relationships
│   ├── Event model with status tracking
│   ├── Participant model with registration data
│   └── Message model with Q&A support
├── Routes (Blueprints)/
│   ├── Authentication (register, login, profile)
│   ├── Events (CRUD, search, filter)
│   ├── Participants (registration, tracking)
│   ├── Messages (chat, Q&A)
│   └── Users (profiles, organizers)
├── Database Layer/
│   ├── SQLAlchemy ORM
│   ├── Connection pooling
│   └── Query optimization
└── Security/
    ├── JWT authentication
    ├── Password hashing (bcrypt)
    └── Input validation
```

## Data Flow

### Authentication Flow
```
1. User Registration
   ├── Frontend: Collect user data
   ├── Backend: Hash password, validate email
   ├── Database: Store user record
   └── Response: JWT token + user data

2. User Login
   ├── Frontend: Send credentials
   ├── Backend: Verify password
   ├── Database: Retrieve user record
   └── Response: JWT token + user data

3. Protected Requests
   ├── Frontend: Include JWT in headers
   ├── Backend: Verify token, extract user_id
   └── Process: Authorized request handling
```

### Event Management Flow
```
1. Create Event
   ├── Frontend: Submit event form
   ├── Backend: Validate data
   ├── Database: Insert event record
   └── Response: Event created confirmation

2. Browse Events
   ├── Frontend: Request events with filters
   ├── Backend: Query database with filters
   ├── Database: Execute query with pagination
   └── Response: Event list + metadata

3. Register for Event
   ├── Frontend: Send registration request
   ├── Backend: Check capacity, prevent duplicates
   ├── Database: Insert participant record
   └── Response: Registration confirmation
```

## Deployment Architecture

### Development Environment
```
Local Machine
├── Frontend (localhost:3000)
├── Backend (localhost:5000)
└── PostgreSQL (localhost:5432)
```

### Production Environment
```
┌──────────────────────────────────────────────┐
│           CDN / Load Balancer                │
└──────────────────────────────────────────────┘
              ↓
┌──────────────────────────────────────────────┐
│  Frontend (Vercel / Netlify)                │
│  ├── Static assets                          │
│  └── React SPA                              │
└──────────────────────────────────────────────┘
              ↓
┌──────────────────────────────────────────────┐
│  Backend (Heroku / AWS)                     │
│  ├── Flask application                      │
│  ├── Gunicorn WSGI server                   │
│  └── Environment variables                  │
└──────────────────────────────────────────────┘
              ↓
┌──────────────────────────────────────────────┐
│  Database (RDS / AWS / Heroku)              │
│  ├── PostgreSQL instance                    │
│  └── Automated backups                      │
└──────────────────────────────────────────────┘
```

## Installation & Deployment Guide

### Local Development Setup

1. **Clone Repository**
```bash
git clone <repository-url>
cd tw-part3
```

2. **Backend Setup**
```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Create .env file with database credentials
echo "DATABASE_URL=postgresql://user:pass@localhost/event_management" > .env

# Initialize database
python run.py
```

3. **Frontend Setup**
```bash
cd ../frontend

# Install dependencies
npm install

# Create .env file
echo "REACT_APP_API_BASE_URL=http://localhost:5000/api" > .env

# Start development server
npm start
```

### Deployment to Production

#### Backend Deployment (Heroku)

1. **Create Heroku App**
```bash
heroku create eventhub-api
heroku addons:create heroku-postgresql:hobby-dev
```

2. **Configure Environment**
```bash
heroku config:set FLASK_ENV=production
heroku config:set SECRET_KEY=$(python -c 'import secrets; print(secrets.token_hex(32))')
heroku config:set JWT_SECRET_KEY=$(python -c 'import secrets; print(secrets.token_hex(32))')
```

3. **Create Procfile**
```
web: gunicorn run:app
```

4. **Deploy**
```bash
git push heroku main
heroku run python -c "from app import create_app, db; app = create_app('production'); app.app_context().push(); db.create_all()"
```

#### Frontend Deployment (Vercel)

1. **Install Vercel CLI**
```bash
npm install -g vercel
```

2. **Deploy**
```bash
cd frontend
vercel --prod
```

3. **Configure Environment**
```
REACT_APP_API_BASE_URL=https://eventhub-api.herokuapp.com/api
```

#### Database Deployment (RDS)

1. **Create AWS RDS Instance**
```bash
# Using AWS CLI
aws rds create-db-instance \
  --db-instance-identifier event-management-db \
  --db-instance-class db.t2.micro \
  --engine postgres \
  --master-username admin \
  --master-user-password <strong-password>
```

2. **Update Connection String**
```
DATABASE_URL=postgresql://admin:password@endpoint:5432/event_management
```

## Scalability Considerations

### Horizontal Scaling
- **Load Balancing**: Route requests across multiple backend instances
- **Database Replication**: Read replicas for query distribution
- **CDN**: Cache static frontend assets globally

### Vertical Scaling
- **Backend**: Upgrade server resources (CPU, RAM)
- **Database**: Increase instance size and storage
- **Frontend**: Implement code splitting and lazy loading

### Performance Optimization
- **Database Indexes**: Index frequently queried columns
- **Query Optimization**: Minimize N+1 queries
- **Caching Layer**: Redis for session and data caching
- **API Rate Limiting**: Prevent abuse
- **Image Optimization**: Compress and serve optimized images

## Security Best Practices

### Application Security
```
1. Input Validation
   - Validate all user inputs
   - Sanitize data before storage
   - Use parameterized queries

2. Authentication & Authorization
   - JWT tokens with expiration
   - Refresh tokens for extended sessions
   - Role-based access control

3. HTTPS/TLS
   - Enforce HTTPS in production
   - Use valid SSL certificates
   - Implement HSTS headers

4. Environment Variables
   - Store secrets in .env files
   - Never commit secrets to repository
   - Use production secret management
```

### Database Security
```
1. Access Control
   - Use strong passwords
   - Limit database access
   - Use connection pooling

2. Encryption
   - Encrypt sensitive data (passwords)
   - Use SSL for connections
   - Encrypt backups

3. Backups
   - Daily automated backups
   - Test backup restoration
   - Store backups securely
```

## Monitoring & Logging

### Application Monitoring
```
Backend Metrics:
- Response times
- Error rates
- Request volume
- Database query performance

Frontend Metrics:
- Page load times
- Error tracking
- User interactions
- Performance metrics
```

### Logging Strategy
```
Backend Logs:
- Authentication events
- API requests/responses
- Database errors
- Application errors

Frontend Logs:
- Console errors
- Network failures
- User actions
```

## Continuous Integration / Deployment

### CI/CD Pipeline
```
1. Code Push to Repository
   ↓
2. Automated Tests Run
   ├── Unit tests
   ├── Integration tests
   └── Linting checks
   ↓
3. Build Process
   ├── Backend: Python dependencies
   └── Frontend: React build
   ↓
4. Deploy to Staging
   ├── Run smoke tests
   └── Verify functionality
   ↓
5. Deploy to Production
   └── Monitor health checks
```

### GitHub Actions Example
```yaml
name: Deploy
on:
  push:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - name: Run tests
        run: pytest

  deploy:
    needs: test
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - name: Deploy to Heroku
        run: git push heroku main
```

## Troubleshooting Deployment

### Common Issues

**Database Connection Fails**
```
Solution:
- Verify DATABASE_URL is correct
- Check PostgreSQL service is running
- Ensure credentials are accurate
```

**CORS Errors**
```
Solution:
- Verify CORS is enabled on backend
- Check frontend URL in CORS configuration
- Clear browser cache
```

**Static Files Not Loading**
```
Solution:
- Run npm build for frontend
- Configure static file serving
- Verify CDN paths
```

**Performance Issues**
```
Solution:
- Enable database query caching
- Implement API response caching
- Optimize database indexes
- Use pagination for large datasets
```

## Maintenance Tasks

### Regular Maintenance
```
Weekly:
- Monitor error logs
- Check database size
- Verify backups

Monthly:
- Update dependencies
- Review security logs
- Performance analysis

Quarterly:
- Security audit
- Disaster recovery test
- Capacity planning
```

### Backup Strategy
```
Frequency: Daily automated backups
Retention: 30 days minimum
Testing: Monthly restoration test
Location: Secure cloud storage
```

## Rollback Procedures

### Frontend Rollback
```bash
vercel rollback
# or
npm run build && vercel --prod
```

### Backend Rollback
```bash
heroku releases
heroku rollback v<n>
```

### Database Rollback
```bash
# Restore from backup
pg_restore -d event_management backup.dump
```

## Future Enhancements

### Performance
- Implement WebSocket for real-time updates
- Add Redis caching layer
- Implement GraphQL for efficient queries
- Service worker for offline support

### Features
- Video conferencing integration
- Email notifications
- Advanced analytics
- Mobile app
- Calendar integration
- Payment gateway integration

### Infrastructure
- Docker containerization
- Kubernetes orchestration
- Multi-region deployment
- Auto-scaling based on metrics
- Advanced monitoring and alerting
