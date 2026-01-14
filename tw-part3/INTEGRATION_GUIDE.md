# Integration Guide - New Features (v2.1.0)

## How to Integrate New Features into Your App

### 1. Message Reactions

#### In EventChat.js or similar chat component:

```jsx
import ReactionsDisplay from '../components/ReactionsDisplay';

// Inside your message render:
<ReactionsDisplay 
  messageId={message.id}
  user={user}
  onReactionChange={fetchMessages}  // Refresh messages after reaction
/>
```

#### Backend integration:
- Reactions are automatically included in message.to_dict() 
- Pass `reactions` array from backend to frontend
- Each reaction includes emoji, count, and user details

---

### 2. Paid Event Tickets

#### In EventDetails.js:

```jsx
import TicketBuying from '../components/TicketBuying';

// Check if event is paid
{event.is_paid && (
  <TicketBuying 
    event={event}
    user={user}
    onTicketPurchased={(ticket) => {
      console.log('Ticket purchased:', ticket);
      // Refresh event or navigate to confirmation
    }}
  />
)}
```

#### Backend requirements:
- Event must have: `is_paid=true`, `ticket_price` set, `currency` (optional)
- User must be authenticated to create tickets
- Payment processing happens in frontend, updates ticket status in backend

---

### 3. Q&A Section

#### In EventChat.js:

```jsx
import QandA from '../components/QandA';

// In your chat container:
<QandA 
  messages={qaMessages}
  event={event}
  user={user}
  onAnswerQuestion={(messageId, answerText) => {
    // Call API to update message with answer
    messagesAPI.update(messageId, {
      answer_content: answerText
    }).then(() => {
      fetchMessages();  // Refresh
    });
  }}
/>
```

#### Backend requirements:
- Messages with `message_type='qa'` are Q&A messages
- Organizers can answer via `PUT /messages/<id>` with `answer_content`
- Backend automatically sets `question_answered=true`

---

## Database Schema - New Tables

### Reactions Table
```sql
CREATE TABLE reactions (
  id INTEGER PRIMARY KEY,
  message_id INTEGER NOT NULL FOREIGN KEY REFERENCES messages(id),
  user_id INTEGER NOT NULL FOREIGN KEY REFERENCES users(id),
  emoji VARCHAR(10) NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(message_id, user_id)  -- One reaction per user per message
);
```

### Tickets Table
```sql
CREATE TABLE tickets (
  id INTEGER PRIMARY KEY,
  ticket_number VARCHAR(50) UNIQUE NOT NULL,
  event_id INTEGER NOT NULL FOREIGN KEY REFERENCES events(id),
  user_id INTEGER NOT NULL FOREIGN KEY REFERENCES users(id),
  quantity INTEGER DEFAULT 1,
  price_per_ticket FLOAT NOT NULL,
  total_price FLOAT NOT NULL,
  status VARCHAR(20) DEFAULT 'pending',  -- pending, paid, used, cancelled
  qr_code VARCHAR(255),
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

### Payments Table
```sql
CREATE TABLE payments (
  id INTEGER PRIMARY KEY,
  payment_id VARCHAR(50) UNIQUE NOT NULL,
  ticket_id INTEGER NOT NULL FOREIGN KEY REFERENCES tickets(id),
  user_id INTEGER NOT NULL FOREIGN KEY REFERENCES users(id),
  amount FLOAT NOT NULL,
  currency VARCHAR(10) DEFAULT 'USD',
  payment_method VARCHAR(50) NOT NULL,  -- card, paypal, etc.
  card_last_four VARCHAR(4),
  card_holder VARCHAR(120),
  status VARCHAR(20) DEFAULT 'pending',  -- pending, completed, failed, refunded
  transaction_id VARCHAR(100),
  transaction_reference VARCHAR(100),
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  completed_at DATETIME,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

---

## API Workflow Examples

### Complete Ticket Purchase Workflow

```javascript
// 1. Create ticket
const ticketResponse = await ticketsAPI.create({
  event_id: 1,
  quantity: 2
});
const ticketId = ticketResponse.data.data.id;

// 2. Process payment
const paymentResponse = await paymentsAPI.processPayment({
  ticket_id: ticketId,
  payment_method: 'card',
  card_holder: 'John Doe',
  card_number: '4532123456789010',
  currency: 'USD'
});

if (paymentResponse.data.success) {
  // Payment successful - ticket is now 'paid'
  const ticket = paymentResponse.data.data.ticket;
  console.log('Ticket status:', ticket.status);  // 'paid'
}
```

### Reaction Workflow

```javascript
// 1. Add reaction
await reactionsAPI.addReaction({
  message_id: 123,
  emoji: '❤️'
});

// 2. View reactions
const reactions = await reactionsAPI.getMessageReactions(123);
// Returns: [
//   {
//     emoji: '❤️',
//     count: 3,
//     users: [user1, user2, user3]
//   },
//   ...
// ]

// 3. Check user's reaction
const userReaction = await reactionsAPI.getUserReaction(123, userId);
// Returns reaction object or null

// 4. Remove reaction (POST same emoji again)
await reactionsAPI.addReaction({
  message_id: 123,
  emoji: '❤️'  // Same emoji removes it
});
```

### Q&A Workflow

```javascript
// 1. Post Q&A message
await messagesAPI.send({
  event_id: 1,
  content: 'What time is the break?',
  message_type: 'qa'
});

// 2. (As organizer) Answer question
await messagesAPI.update(messageId, {
  answer_content: 'The break is from 3-3:30 PM'
  // message_type and question_answered are auto-set
});

// 3. View answered questions
const responses = await messagesAPI.getEventMessages(eventId, {
  message_type: 'qa'
});
// Messages will have: question_answered=true, answer_content='...'
```

---

## Environment Variables

No new environment variables required. All features work with existing setup:
- JWT authentication (already configured)
- Database (new tables auto-created on migration)
- API base URL (shared with existing endpoints)

---

## Testing the Features

### Test Reactions
1. Login as 2+ different users
2. Send a message in event chat
3. Click reaction button on the message
4. Select emoji - reaction appears
5. Click same emoji - reaction removed
6. Switch users - see their reactions independently
7. Both users' reactions appear on same message

### Test Tickets
1. Create an event with `is_paid=true` and `ticket_price=50`
2. Go to event details (as different user)
3. TicketBuying component appears
4. Select quantity (e.g., 2)
5. Click "Proceed to Payment"
6. Fill in payment details (any valid card format)
7. Click "Pay" - will randomly succeed/fail (90% success)
8. On success: ticket created with status='paid'
9. Check `/tickets/user/<id>` - ticket appears in list

### Test Q&A
1. Send message with `message_type='qa'`
2. Message appears in Q&A section
3. As organizer, click answer form
4. Type and post answer
5. Question appears with "✓ Answered" badge
6. Click to expand organizer's response
7. Toggle filter to show only answered questions

---

## Common Issues & Solutions

### Issue: Reactions not showing
- Ensure message.reactions is loaded from backend
- Check that reactionsAPI is properly imported
- Verify user authentication token is valid

### Issue: Payment always fails
- Check browser console for validation errors
- Ensure card number is 13-19 digits
- Expiry format must be MM/YY (e.g., 12/25)
- CVV must be 3-4 digits

### Issue: Tickets not visible
- Event must have is_paid=true
- Check that ticket was created (POST /tickets success)
- Verify user_id matches authenticated user
- Check browser console for API errors

### Issue: Q&A not showing organizer answer
- Verify user is event organizer
- Check message_type is exactly 'qa'
- Ensure answer_content was saved (PUT /messages/<id>)
- Refresh messages list

---

## Performance Considerations

- Reactions: Loaded on-demand, can add performance monitoring for high-volume messages
- Tickets: Minimal impact, indexed queries by event_id and user_id
- Payments: No transaction history limit, consider pagination for large datasets

---

## Security Notes

- Reactions: User ID from JWT, validated on backend
- Tickets: Purchase only for own user, verified by JWT
- Payments: Card details never stored permanently (simulation only)
- All endpoints require proper authentication where applicable
- Organizer-only operations verified by comparing event.organizer_id with JWT user_id

---

## Next Steps for Production

1. **Payments**: Integrate with real payment gateway (Stripe, PayPal)
2. **QR Codes**: Generate QR code for ticket entry verification
3. **Email**: Send ticket confirmation and payment receipts
4. **Analytics**: Track reaction trends, payment success rates
5. **Refunds**: Implement partial refunds and disputes handling
6. **Rate Limiting**: Add rate limits to prevent abuse
7. **Audit Log**: Log all payment transactions for compliance

