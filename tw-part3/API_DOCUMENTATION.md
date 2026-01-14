# EventHub - API Documentation

## Base URL
```
http://localhost:5000/api
```

## Authentication
All protected endpoints require JWT token in Authorization header:
```
Authorization: Bearer <token>
```

---

## Authentication Endpoints

### Register User
**POST** `/auth/register`

Request body:
```json
{
  "email": "user@example.com",
  "password": "password123",
  "full_name": "John Doe",
  "user_type": "participant",
  "phone": "1234567890",
  "organization": "Tech Corp"
}
```

Response (201):
```json
{
  "message": "User registered successfully",
  "user": {
    "id": 1,
    "email": "user@example.com",
    "full_name": "John Doe",
    "user_type": "participant"
  },
  "access_token": "eyJhbGc..."
}
```

### Login
**POST** `/auth/login`

Request body:
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

Response (200):
```json
{
  "message": "Login successful",
  "user": {...},
  "access_token": "eyJhbGc..."
}
```

### Get Current User Profile
**GET** `/auth/profile` *(Requires authentication)*

Response (200):
```json
{
  "id": 1,
  "email": "user@example.com",
  "full_name": "John Doe",
  "user_type": "participant",
  "bio": "Event enthusiast",
  "phone": "1234567890",
  "organization": "Tech Corp",
  "profile_picture": "https://example.com/pic.jpg"
}
```

### Update Profile
**PUT** `/auth/profile` *(Requires authentication)*

Request body (all fields optional):
```json
{
  "full_name": "Jane Doe",
  "bio": "Updated bio",
  "phone": "9876543210",
  "profile_picture": "https://example.com/newpic.jpg"
}
```

Response (200):
```json
{
  "message": "Profile updated successfully",
  "user": {...}
}
```

---

## Events Endpoints

### Get All Events
**GET** `/events`

Query parameters:
- `page` (integer, default: 1)
- `per_page` (integer, default: 10)
- `category` (string): "conference", "workshop", "seminar", "networking", "competition"
- `event_type` (string): "physical", "online", "hybrid"
- `search` (string): Search in title, description, location

Response (200):
```json
{
  "events": [
    {
      "id": 1,
      "title": "Tech Conference 2024",
      "description": "Annual technology conference",
      "category": "conference",
      "event_type": "hybrid",
      "location": "Convention Center",
      "start_date": "2024-03-15T09:00:00",
      "end_date": "2024-03-15T17:00:00",
      "max_participants": 500,
      "current_participants": 150,
      "is_paid": true,
      "ticket_price": 50.00,
      "status": "upcoming",
      "organizer": {...}
    }
  ],
  "total": 100,
  "pages": 10,
  "current_page": 1
}
```

### Get Event Details
**GET** `/events/<id>`

Response (200):
```json
{
  "id": 1,
  "title": "Tech Conference 2024",
  "description": "...",
  "organizer": {...},
  "participants": [...]
}
```

### Create Event
**POST** `/events` *(Requires authentication - Organizer only)*

Request body:
```json
{
  "title": "Tech Conference 2024",
  "description": "Annual technology conference",
  "short_description": "Join us for a great event",
  "category": "conference",
  "event_type": "hybrid",
  "location": "Convention Center",
  "latitude": 40.7128,
  "longitude": -74.0060,
  "start_date": "2024-03-15T09:00:00",
  "end_date": "2024-03-15T17:00:00",
  "max_participants": 500,
  "is_paid": true,
  "ticket_price": 50.00,
  "currency": "USD",
  "image_url": "https://example.com/image.jpg",
  "cover_image_url": "https://example.com/cover.jpg",
  "tags": ["technology", "networking"],
  "sponsors": ["Company A", "Company B"]
}
```

Response (201):
```json
{
  "message": "Event created successfully",
  "event": {...}
}
```

### Update Event
**PUT** `/events/<id>` *(Requires authentication - Organizer only)*

Request body (all fields optional):
```json
{
  "title": "Updated Title",
  "description": "Updated description",
  "status": "ongoing"
}
```

Response (200):
```json
{
  "message": "Event updated successfully",
  "event": {...}
}
```

### Delete Event
**DELETE** `/events/<id>` *(Requires authentication - Organizer only)*

Response (200):
```json
{
  "message": "Event deleted successfully"
}
```

### Get Organizer's Events
**GET** `/events/organizer/my-events` *(Requires authentication - Organizer only)*

Response (200):
```json
{
  "events": [...]
}
```

---

## Participants Endpoints

### Register for Event
**POST** `/participants` *(Requires authentication)*

Request body:
```json
{
  "event_id": 1,
  "attendance_type": "physical",
  "custom_form_data": {}
}
```

Response (201):
```json
{
  "message": "Registered successfully",
  "participant": {
    "id": 1,
    "user_id": 5,
    "event_id": 1,
    "registration_date": "2024-01-15T10:00:00",
    "status": "registered",
    "attendance_type": "physical",
    "payment_status": "pending"
  }
}
```

### Cancel Registration
**DELETE** `/participants/<id>` *(Requires authentication)*

Response (200):
```json
{
  "message": "Registration cancelled successfully"
}
```

### Get Event Participants
**GET** `/participants/event/<event_id>`

Response (200):
```json
{
  "participants": [...],
  "count": 150
}
```

### Get User's Registrations
**GET** `/participants/user/my-registrations` *(Requires authentication)*

Response (200):
```json
{
  "registrations": [...]
}
```

### Update Participant Status
**PUT** `/participants/<id>` *(Requires authentication - Organizer only)*

Request body:
```json
{
  "status": "attended",
  "attendance_type": "physical",
  "payment_status": "completed",
  "notes": "Great participant"
}
```

Response (200):
```json
{
  "message": "Participant status updated",
  "participant": {...}
}
```

---

## Messages Endpoints

### Send Message
**POST** `/messages` *(Requires authentication)*

Request body:
```json
{
  "event_id": 1,
  "content": "This is a great event!",
  "message_type": "chat"
}
```

Message types: `chat`, `qa`, `announcement`

Response (201):
```json
{
  "message": "Message sent successfully",
  "data": {
    "id": 1,
    "event_id": 1,
    "user_id": 5,
    "content": "This is a great event!",
    "message_type": "chat",
    "created_at": "2024-01-15T10:00:00"
  }
}
```

### Get Event Messages
**GET** `/messages/event/<event_id>`

Query parameters:
- `message_type` (string): "chat" or "qa" (default: "chat")

Response (200):
```json
{
  "messages": [...],
  "count": 25
}
```

### Update Message
**PUT** `/messages/<id>` *(Requires authentication)*

Request body (for Q&A - organizer only):
```json
{
  "is_pinned": true,
  "answer_content": "Here's the answer to your question"
}
```

Response (200):
```json
{
  "message": "Message updated",
  "data": {...}
}
```

### Delete Message
**DELETE** `/messages/<id>` *(Requires authentication - Sender or Event Organizer)*

Response (200):
```json
{
  "message": "Message deleted successfully"
}
```

---

## Users Endpoints

### Get User Profile
**GET** `/users/<id>`

Response (200):
```json
{
  "id": 1,
  "email": "user@example.com",
  "full_name": "John Doe",
  "user_type": "organizer",
  "bio": "Professional event organizer",
  "organization": "Event Management Co.",
  "phone": "1234567890"
}
```

### Get All Organizers
**GET** `/users/organizers`

Response (200):
```json
{
  "organizers": [...],
  "count": 10
}
```

---

## Reactions Endpoints

### Add/Update/Remove Reaction
**POST** `/reactions` *(Requires authentication)*

Request body:
```json
{
  "message_id": 1,
  "emoji": "❤️"
}
```

**Note**: Each user can have only ONE reaction per message. Posting the same emoji again will remove it. Posting a different emoji will update the reaction.

Response (201 for new, 200 for update):
```json
{
  "message": "Reaction added successfully",
  "data": {
    "id": 1,
    "message_id": 1,
    "user_id": 5,
    "emoji": "❤️",
    "created_at": "2024-01-15T10:00:00"
  }
}
```

### Delete Reaction
**DELETE** `/reactions/<id>` *(Requires authentication)*

Response (200):
```json
{
  "message": "Reaction deleted successfully"
}
```

### Get Message Reactions
**GET** `/reactions/message/<message_id>`

Response (200):
```json
{
  "reactions": [
    {
      "emoji": "❤️",
      "count": 3,
      "users": [
        {
          "id": 1,
          "full_name": "John Doe",
          "email": "john@example.com"
        },
        ...
      ]
    },
    {
      "emoji": "😂",
      "count": 2,
      "users": [...]
    }
  ],
  "total_reactions": 5
}
```

### Get User's Reaction on Message
**GET** `/reactions/message/<message_id>/user/<user_id>`

Response (200):
```json
{
  "reaction": {
    "id": 1,
    "message_id": 1,
    "user_id": 5,
    "emoji": "❤️",
    "created_at": "2024-01-15T10:00:00"
  }
}
```

---

## Tickets Endpoints

### Create Ticket
**POST** `/tickets` *(Requires authentication)*

Request body:
```json
{
  "event_id": 1,
  "quantity": 2
}
```

**Note**: Event must have `is_paid: true` to create tickets.

Response (201):
```json
{
  "message": "Ticket created successfully",
  "data": {
    "id": 1,
    "ticket_number": "TKT-abc123def456",
    "event_id": 1,
    "user_id": 5,
    "quantity": 2,
    "price_per_ticket": 50.00,
    "total_price": 100.00,
    "status": "pending",
    "created_at": "2024-01-15T10:00:00"
  }
}
```

### Get Ticket Details
**GET** `/tickets/<id>` *(Requires authentication)*

Response (200):
```json
{
  "data": {
    "id": 1,
    "ticket_number": "TKT-abc123def456",
    "quantity": 2,
    "price_per_ticket": 50.00,
    "total_price": 100.00,
    "status": "paid"
  }
}
```

### Get User Tickets
**GET** `/tickets/user/<user_id>`

Response (200):
```json
{
  "tickets": [...],
  "count": 5
}
```

### Get Event Tickets (Organizer only)
**GET** `/tickets/event/<event_id>`

Response (200):
```json
{
  "tickets": [...],
  "stats": {
    "total_tickets": 25,
    "total_revenue": 2500.00,
    "paid_count": 20,
    "pending_count": 4,
    "cancelled_count": 1
  }
}
```

### Update Ticket Status (Organizer only)
**PUT** `/tickets/<id>/status` *(Requires authentication)*

Request body:
```json
{
  "status": "used"
}
```

Valid statuses: `pending`, `paid`, `used`, `cancelled`

Response (200):
```json
{
  "message": "Ticket status updated",
  "data": {...}
}
```

### Cancel Ticket
**PUT** `/tickets/<id>/cancel` *(Requires authentication)*

Response (200):
```json
{
  "message": "Ticket cancelled successfully",
  "data": {...}
}
```

---

## Payments Endpoints

### Process Payment (Simulated)
**POST** `/payments/process` *(Requires authentication)*

Request body:
```json
{
  "ticket_id": 1,
  "payment_method": "card",
  "card_holder": "John Doe",
  "card_number": "4532123456789010",
  "currency": "USD"
}
```

Payment methods: `card`, `paypal`

Response (200 for success, 400 for failure):
```json
{
  "message": "Payment processed",
  "success": true,
  "data": {
    "payment": {
      "id": 1,
      "payment_id": "PAY-abc123def456",
      "ticket_id": 1,
      "user_id": 5,
      "amount": 100.00,
      "currency": "USD",
      "payment_method": "card",
      "card_last_four": "9010",
      "status": "completed",
      "transaction_id": "TXN123ABC456",
      "transaction_reference": "TXN-20240115100000-TXN123ABC456",
      "created_at": "2024-01-15T10:00:00",
      "completed_at": "2024-01-15T10:00:15"
    },
    "ticket": {
      "id": 1,
      "status": "paid",
      ...
    }
  }
}
```

### Get Payment Details
**GET** `/payments/<id>` *(Requires authentication)*

Response (200):
```json
{
  "data": {
    "id": 1,
    "payment_id": "PAY-abc123def456",
    "amount": 100.00,
    "status": "completed",
    ...
  }
}
```

### Get Ticket Payment
**GET** `/payments/ticket/<ticket_id>` *(Requires authentication)*

Response (200):
```json
{
  "data": {
    "id": 1,
    "payment_id": "PAY-abc123def456",
    ...
  }
}
```

### Get User Payments
**GET** `/payments/user/<user_id>`

Response (200):
```json
{
  "payments": [...],
  "stats": {
    "total_payments": 5,
    "completed": 4,
    "failed": 1,
    "refunded": 0,
    "total_spent": 450.00
  }
}
```

### Refund Payment
**POST** `/payments/<id>/refund` *(Requires authentication)*

Response (200):
```json
{
  "message": "Payment refunded successfully",
  "data": {
    "id": 1,
    "status": "refunded",
    ...
  }
}
```

### Validate Card Details
**POST** `/payments/validate-card` *(No authentication required)*

Request body:
```json
{
  "card_number": "4532123456789010",
  "expiry": "12/25",
  "cvv": "123"
}
```

Response (200):
```json
{
  "valid": true,
  "message": "Card details are valid",
  "card_type": "VISA"
}
```

---

## Error Responses

### 400 Bad Request
```json
{
  "error": "Missing required fields"
}
```

### 401 Unauthorized
```json
{
  "error": "Invalid email or password"
}
```

### 403 Forbidden
```json
{
  "error": "Unauthorized"
}
```

### 404 Not Found
```json
{
  "error": "Event not found"
}
```

### 409 Conflict
```json
{
  "error": "Email already registered"
}
```

### 500 Internal Server Error
```json
{
  "error": "Internal server error"
}
```

---

## Status Codes

- `200 OK`: Successful GET request
- `201 Created`: Resource created successfully
- `204 No Content`: Successful DELETE request
- `400 Bad Request`: Invalid request parameters
- `401 Unauthorized`: Authentication required
- `403 Forbidden`: Access denied
- `404 Not Found`: Resource not found
- `409 Conflict`: Resource already exists
- `500 Internal Server Error`: Server error

---

## Rate Limiting

Not implemented in current version. Will be added in future releases.

---

## Pagination

For endpoints returning lists, use pagination parameters:
- `page`: Page number (default: 1)
- `per_page`: Items per page (default: 10, max: 100)

Example:
```
GET /events?page=2&per_page=20
```

---

## Filtering

### Events Filtering
- `category`: Filter by event category
- `event_type`: Filter by physical/online/hybrid
- `search`: Search in title, description, location

### Messages Filtering
- `message_type`: Filter by chat/qa/announcement

---

## Sorting

Default sorting:
- Events: By start_date (ascending)
- Messages: By created_at (ascending)
- Participants: By registration_date

---

## Date Format

All dates use ISO 8601 format:
```
2024-03-15T09:00:00
```

---

## Examples

### Complete Event Registration Flow

1. **Register User**
```bash
POST /auth/register
```

2. **Login**
```bash
POST /auth/login
```

3. **Browse Events**
```bash
GET /events?category=conference&per_page=10
```

4. **Get Event Details**
```bash
GET /events/1
```

5. **Register for Event**
```bash
POST /participants
```

6. **Get Registration Confirmation**
```bash
GET /participants/user/my-registrations
```

7. **Join Event Chat**
```bash
GET /messages/event/1?message_type=chat
POST /messages
```

### Paid Event Ticket Purchase Flow

1. **Get Event Details (with ticket info)**
```bash
GET /events/1
```

2. **Create Ticket**
```bash
POST /tickets
Content-Type: application/json
Authorization: Bearer <token>

{
  "event_id": 1,
  "quantity": 2
}
```

3. **Validate Card (optional)**
```bash
POST /payments/validate-card
Content-Type: application/json

{
  "card_number": "4532123456789010",
  "expiry": "12/25",
  "cvv": "123"
}
```

4. **Process Payment**
```bash
POST /payments/process
Content-Type: application/json
Authorization: Bearer <token>

{
  "ticket_id": 1,
  "payment_method": "card",
  "card_holder": "John Doe",
  "card_number": "4532123456789010",
  "currency": "USD"
}
```

5. **Get Payment Confirmation**
```bash
GET /payments/ticket/1
Authorization: Bearer <token>
```

### Event Chat with Reactions and Q&A

1. **Post Message**
```bash
POST /messages
Authorization: Bearer <token>

{
  "event_id": 1,
  "content": "What time is lunch break?",
  "message_type": "qa"
}
```

2. **Add Reaction to Message**
```bash
POST /reactions
Authorization: Bearer <token>

{
  "message_id": 1,
  "emoji": "❤️"
}
```

3. **View Message Reactions**
```bash
GET /reactions/message/1
```

4. **Organizer Answers Question**
```bash
PUT /messages/1
Authorization: Bearer <token>

{
  "answer_content": "Lunch break is from 12:00 PM to 1:00 PM"
}
```

5. **View Q&A Section**
```bash
GET /messages/event/1?message_type=qa
```
