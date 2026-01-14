# EventHub - Conference Management System

A comprehensive Event Management Platform designed to centralize event organization, allowing users to create, manage, and participate in events with hybrid support, real-time communication, and seamless participant management.

## Project Overview

EventHub addresses the need for a unified platform to manage events. Traditional event organization requires multiple tools (Google Drive, Trello, Zoom, Teams), leading to information fragmentation. Our platform consolidates everything into one place.

### Key Features

- **Event Creation & Management**: Organize events with customizable details, media, and capacity
- **Participant Registration**: Easy registration with custom forms and payment handling
- **Paid Event Tickets**: Complete ticket system with simulated payment processing for events requiring payment
- **Live Communication**: Real-time chat, Q&A sessions, and announcements
- **Message Reactions**: Users can react to messages with emojis (max 1 per user per message)
- **Improved Q&A**: Organized Q&A section with organizer responses and question management
- **Hybrid Event Support**: Support for physical, online, and hybrid formats
- **Dashboard Analytics**: Event statistics and participant tracking
- **Role-Based Access**: Separate interfaces for organizers and participants
- **Responsive Design**: Works seamlessly on desktop, tablet, and mobile

## Technology Stack

### Backend
- **Framework**: Flask (Python)
- **Database**: PostgreSQL
- **Authentication**: JWT (JSON Web Tokens)
- **ORM**: SQLAlchemy
- **API**: RESTful API

### Frontend
- **Library**: React.js
- **Routing**: React Router v6
- **HTTP Client**: Axios
- **Styling**: CSS3 with mobile-first responsive design
- **State Management**: React Hooks

### Security
- Password hashing with bcrypt
- JWT for secure authentication
- CORS support for cross-origin requests
- Input validation and sanitization

## Project Structure

```
tw-part3/
├── backend/
│   ├── app/
│   │   ├── models/
│   │   │   ├── user.py
│   │   │   ├── event.py
│   │   │   ├── participant.py
│   │   │   ├── message.py
│   │   │   └── __init__.py
│   │   ├── routes/
│   │   │   ├── auth.py
│   │   │   ├── events.py
│   │   │   ├── participants.py
│   │   │   ├── messages.py
│   │   │   ├── users.py
│   │   │   └── __init__.py
│   │   └── __init__.py
│   ├── config.py
│   ├── run.py
│   ├── requirements.txt
│   └── .env
│
└── frontend/
    ├── public/
    │   └── index.html
    ├── src/
    │   ├── components/
    │   │   ├── Navigation.js
    │   │   ├── EventCard.js
    │   │   ├── Modal.js
    │   │   └── ...
    │   ├── pages/
    │   │   ├── Home.js
    │   │   ├── Login.js
    │   │   ├── Register.js
    │   │   ├── EventSearch.js
    │   │   ├── EventDetails.js
    │   │   ├── UserDashboard.js
    │   │   ├── OrganizerDashboard.js
    │   │   ├── CreateEvent.js
    │   │   ├── EditEvent.js
    │   │   ├── EventChat.js
    │   │   └── ...
    │   ├── services/
    │   │   └── api.js
    │   ├── styles/
    │   │   ├── index.css
    │   │   ├── Navigation.css
    │   │   ├── Home.css
    │   │   ├── EventCard.css
    │   │   ├── Auth.css
    │   │   ├── EventSearch.css
    │   │   ├── EventDetails.css
    │   │   ├── Dashboard.css
    │   │   ├── CreateEvent.css
    │   │   ├── EventChat.css
    │   │   ├── Modal.css
    │   │   └── App.css
    │   ├── App.js
    │   └── index.js
    ├── package.json
    └── .env
```

## Database Schema

### Users Table
- id, email (unique), password_hash, full_name, user_type, bio, phone, organization, profile_picture
- timestamps: created_at, updated_at

### Events Table
- id, title, description, category, event_type (physical/online/hybrid)
- location, start_date, end_date, max_participants, current_participants
- is_paid, ticket_price, image_url, cover_image_url
- status, organizer_id (FK), agenda, sponsors, tags
- timestamps: created_at, updated_at

### Participants Table
- id, user_id (FK), event_id (FK)
- registration_date, status, attendance_type
- ticket_number, payment_status, payment_date
- custom_form_data, notes
- timestamps: created_at, updated_at

### Messages Table
- id, event_id (FK), user_id (FK)
- message_type (chat/qa/announcement), content
- is_pinned, question_answered, answer_content, answered_by
- like_count
- timestamps: created_at, updated_at

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/profile` - Get current user profile
- `PUT /api/auth/profile` - Update user profile

### Events
- `GET /api/events` - List all events (with filtering and pagination)
- `GET /api/events/<id>` - Get event details
- `POST /api/events` - Create event (organizer only)
- `PUT /api/events/<id>` - Update event (organizer only)
- `DELETE /api/events/<id>` - Delete event (organizer only)
- `GET /api/events/organizer/my-events` - Get organizer's events

### Participants
- `POST /api/participants` - Register for event
- `DELETE /api/participants/<id>` - Cancel registration
- `GET /api/participants/event/<event_id>` - List event participants
- `GET /api/participants/user/my-registrations` - Get user's registrations
- `PUT /api/participants/<id>` - Update participant status

### Messages
- `POST /api/messages` - Send message
- `GET /api/messages/event/<event_id>` - Get event messages
- `PUT /api/messages/<id>` - Update message (pin, like, answer)
- `DELETE /api/messages/<id>` - Delete message

### Users
- `GET /api/users/<id>` - Get user public profile
- `GET /api/users/organizers` - List all organizers

## Setup Instructions

### Backend Setup

1. **Install Python dependencies**
   ```bash
   cd backend
   pip install -r requirements.txt
   ```

2. **Configure environment variables**
   Create `.env` file:
   ```
   FLASK_APP=run.py
   FLASK_ENV=development
   DATABASE_URL=postgresql://postgres:password@localhost:5432/event_management
   SECRET_KEY=your-secret-key
   JWT_SECRET_KEY=your-jwt-secret-key
   ```

3. **Set up PostgreSQL database**
   ```bash
   createdb event_management
   psql event_management < schema.sql
   ```

4. **Run Flask application**
   ```bash
   python run.py
   ```
   Server runs on `http://localhost:5000`

### Frontend Setup

1. **Install Node.js dependencies**
   ```bash
   cd frontend
   npm install
   ```

2. **Create `.env` file**
   ```
   REACT_APP_API_BASE_URL=http://localhost:5000/api
   ```

3. **Start development server**
   ```bash
   npm start
   ```
   App runs on `http://localhost:3000`

## Usage Guide

### For Participants
1. **Register**: Sign up as a participant
2. **Browse Events**: Search and filter events by category, date, or location
3. **Register for Events**: Click "Register" to join
4. **View Dashboard**: See all registered events and attendance status
5. **Join Live Chat**: Participate in event Q&A and chat during the event

### For Organizers
1. **Register**: Sign up as an event organizer
2. **Create Events**: Fill in event details, media, capacity, and pricing
3. **Manage Participants**: View registered users and their payment status
4. **Monitor Event**: Track registration metrics and event status
5. **Facilitate Communication**: Moderate chat and answer Q&A questions

## Features Breakdown

### 1. Event Creation
- Customizable event forms with title, description, date/time
- Support for physical, online, and hybrid formats
- Capacity management and ticket pricing
- Media uploads (images, cover photos)
- Tag and sponsor management

### 2. Participant Management
- Real-time registration tracking
- Payment status monitoring
- Custom form responses
- Attendance tracking (registered, attended, no-show, cancelled)
- Participant list export

### 3. Live Communication
- **Chat**: Real-time messaging between participants
- **Q&A**: Questions submitted by participants, answered by organizers
- **Announcements**: Organizer broadcasts
- **Pinned Messages**: Important messages highlighted
- **Like Reactions**: Engagement metrics

### 4. Dashboard Analytics
- Registration statistics
- Attendance metrics
- Payment tracking
- Upcoming and past events
- Participant demographics

### 5. User Profiles
- Customizable user profiles
- Organization information
- Profile pictures
- Biography and contact info

## Security Features

1. **Password Security**: bcrypt hashing with salt
2. **JWT Authentication**: Secure token-based sessions
3. **Authorization**: Role-based access control (participant vs organizer)
4. **CORS Protection**: Cross-origin request validation
5. **Input Validation**: Server-side validation of all inputs
6. **Database Security**: SQL injection prevention via ORM

## Performance Optimizations

- Pagination for event lists and participant tables
- Efficient database queries with indexing
- Responsive images and lazy loading
- Caching of frequently accessed data
- Optimized CSS with minimal specificity conflicts

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)
- Mobile browsers (iOS Safari, Chrome Mobile)

## Future Enhancements

1. **WebSocket Integration**: Real-time chat updates
2. **Video Streaming**: Integrated video conferencing for hybrid events
3. **Payment Gateway Integration**: Stripe or PayPal
4. **Email Notifications**: Automated email alerts
5. **Analytics Dashboard**: Advanced event metrics and reports
6. **Event Export**: PDF and CSV export functionality
7. **Mobile App**: Native iOS/Android applications
8. **AI Recommendations**: Personalized event suggestions
9. **Calendar Integration**: Google Calendar, Outlook sync
10. **Social Features**: Event sharing and networking profiles

## Deployment

### Backend Deployment (Heroku)
```bash
heroku create eventhub-api
git push heroku main
```

### Frontend Deployment (Vercel/Netlify)
```bash
npm run build
# Deploy the build folder to Vercel or Netlify
```

## Troubleshooting

### Common Issues

**CORS Errors**
- Ensure backend CORS is configured correctly
- Check that API_BASE_URL in frontend matches backend URL

**Database Connection**
- Verify PostgreSQL is running
- Check DATABASE_URL in .env file
- Ensure database exists and credentials are correct

**JWT Errors**
- Verify token is stored in localStorage
- Check JWT_SECRET_KEY is set correctly
- Ensure token hasn't expired

## Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

## License

This project is licensed under the MIT License - see LICENSE file for details.

## Team

- **Andrei Vitan** - Full Stack Development
- **Alina Rosoga** - Frontend Development & UX Design
- **Albu Matei** - Backend Development & Database Design

## Support

For questions or issues, please open an issue on GitHub or contact the team.

## Acknowledgments

- Built for the robotics team's event management needs
- Inspired by platforms like Indico and CMT3
- Uses open-source libraries and frameworks
