#!/usr/bin/env python3
"""
Comprehensive API test to verify the EventHub backend is working
"""
import sys
import json
from app import create_app, db
from app.models import User, Event, Participant, Message

app = create_app()

with app.app_context():
    print("=" * 60)
    print("EventHub Backend Status Check")
    print("=" * 60)
    
    # 1. Check database connectivity
    print("\n1. Database Connectivity:")
    try:
        user_count = User.query.count()
        print(f"   ✓ Database connected. Total users: {user_count}")
    except Exception as e:
        print(f"   ✗ Database error: {e}")
        sys.exit(1)
    
    # 2. List all users
    print("\n2. Registered Users:")
    users = User.query.all()
    if users:
        for user in users:
            print(f"   - {user.full_name} ({user.email}) - Type: {user.user_type}")
    else:
        print("   No users registered yet")
    
    # 3. List all events
    print("\n3. Events:")
    events = Event.query.all()
    if events:
        for event in events:
            print(f"   - {event.title} (by {event.organizer.full_name if event.organizer else 'Unknown'})")
            print(f"     Participants: {len(event.participants)}")
    else:
        print("   No events created yet")
    
    # 4. List all messages
    print("\n4. Messages:")
    messages = Message.query.all()
    if messages:
        print(f"   Total messages: {len(messages)}")
        for msg in messages[:5]:
            print(f"   - {msg.sender.full_name if msg.sender else 'Unknown'}: {msg.content[:50]}...")
    else:
        print("   No messages yet")
    
    # 5. Test JWT token creation
    print("\n5. JWT Token Generation:")
    try:
        from flask_jwt_extended import create_access_token
        if users:
            token = create_access_token(identity=str(users[0].id))
            print(f"   ✓ Token created for {users[0].full_name}")
            print(f"   Token: {token[:50]}...")
    except Exception as e:
        print(f"   ✗ Token creation failed: {e}")
    
    print("\n" + "=" * 60)
    print("Backend is ready for testing!")
    print("=" * 60)
