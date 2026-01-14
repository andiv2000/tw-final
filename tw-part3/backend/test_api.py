#!/usr/bin/env python3
import sqlite3
import json
from app.models import User
from app import create_app, db

# Create the app context
app = create_app()

with app.app_context():
    # Test 1: Check if database exists
    try:
        # Try to add a test user directly to database
        test_user = User(
            email="testuser2@example.com",
            full_name="Test User 2",
            user_type="participant"
        )
        test_user.set_password("password123")
        db.session.add(test_user)
        db.session.commit()
        print(f"✓ Test user created successfully: {test_user.to_dict()}")
    except Exception as e:
        print(f"✗ Error creating test user: {e}")
    
    # Test 2: Check if we can query it back
    try:
        user = User.query.filter_by(email="testuser2@example.com").first()
        if user:
            print(f"✓ User retrieved from database: {user.to_dict()}")
        else:
            print("✗ User not found in database")
    except Exception as e:
        print(f"✗ Error querying user: {e}")
