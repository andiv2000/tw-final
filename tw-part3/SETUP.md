# Event Management System - Setup & Run Instructions

## Quick Start Guide

### Prerequisites
- Python 3.8+
- Node.js 14+
- PostgreSQL 12+
- Git

## Backend Setup

### Step 1: Install Python Dependencies
```bash
cd backend
pip install -r requirements.txt
```

### Step 2: Configure Database
1. Create PostgreSQL database:
```bash
createdb event_management
```

2. Update `.env` with your database credentials:
```
DATABASE_URL=postgresql://username:password@localhost:5432/event_management
SECRET_KEY=your-secret-key-here
JWT_SECRET_KEY=your-jwt-secret-here
```

### Step 3: Initialize Database
```bash
python run.py
```
The application will automatically create all tables on first run.

### Step 4: Start Backend Server
```bash
python run.py
```
Backend server runs on `http://localhost:5000`

## Frontend Setup

### Step 1: Install Node Dependencies
```bash
cd frontend
npm install
```

### Step 2: Create Environment File
Create `.env` file in frontend directory:
```
REACT_APP_API_BASE_URL=http://localhost:5000/api
```

### Step 3: Start Development Server
```bash
npm start
```
Frontend server runs on `http://localhost:3000`

## Testing the Application

### Register a New Account
1. Go to `http://localhost:3000/register`
2. Choose "Event Organizer" or "Participant"
3. Fill in the form and click "Create Account"

### Create an Event (as Organizer)
1. Login with organizer account
2. Click "Create Event" button
3. Fill in event details:
   - Title
   - Description
   - Category
   - Date & Time
   - Location
   - Capacity
4. Click "Create Event"

### Register for Event (as Participant)
1. Login with participant account
2. Go to "Browse Events"
3. Click "Register" on any event
4. View registered events in dashboard

### Join Event Chat
1. From dashboard, click "Chat" on an event
2. Type messages or ask questions
3. Chat is live and updates in real-time

## API Testing with cURL

### Register User
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "password123",
    "full_name": "John Doe",
    "user_type": "participant"
  }'
```

### Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "password123"
  }'
```

### Create Event
```bash
curl -X POST http://localhost:5000/api/events \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{
    "title": "Tech Conference 2024",
    "description": "Annual technology conference",
    "category": "conference",
    "event_type": "hybrid",
    "location": "Convention Center",
    "start_date": "2024-03-15T09:00:00",
    "end_date": "2024-03-15T17:00:00",
    "max_participants": 500
  }'
```

### Get All Events
```bash
curl http://localhost:5000/api/events
```

### Register for Event
```bash
curl -X POST http://localhost:5000/api/participants \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{
    "event_id": 1
  }'
```

## Database Backup & Restore

### Backup
```bash
pg_dump event_management > backup.sql
```

### Restore
```bash
psql event_management < backup.sql
```

## Troubleshooting

### Port Already in Use
If port 5000 or 3000 is already in use:

For Flask:
```bash
python -m flask run --port 5001
```

For React:
```bash
PORT=3001 npm start
```

### Database Connection Error
1. Verify PostgreSQL is running
2. Check DATABASE_URL in .env
3. Ensure database exists: `psql -l`
4. Recreate database: `dropdb event_management && createdb event_management`

### Module Not Found
```bash
# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install
```

## Environment Variables Reference

### Backend (.env)
```
FLASK_APP=run.py
FLASK_ENV=development
DATABASE_URL=postgresql://postgres:password@localhost:5432/event_management
SECRET_KEY=your-secret-key-change-in-production
JWT_SECRET_KEY=your-jwt-secret-key-change-in-production
```

### Frontend (.env)
```
REACT_APP_API_BASE_URL=http://localhost:5000/api
```

## Production Deployment

### Backend (Heroku)
```bash
heroku create your-app-name
git push heroku main
heroku config:set FLASK_ENV=production
heroku config:set SECRET_KEY=your-production-secret
```

### Frontend (Vercel)
```bash
npm run build
vercel --prod
```

## Additional Resources

- Flask Documentation: https://flask.palletsprojects.com
- React Documentation: https://react.dev
- PostgreSQL Documentation: https://www.postgresql.org/docs
- JWT Guide: https://jwt.io

## Support

For issues or questions:
1. Check the README.md for detailed documentation
2. Review API endpoints in documentation
3. Check browser console for frontend errors
4. Check Flask logs for backend errors
