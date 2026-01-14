from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app import db
from app.models import Event, User
from datetime import datetime
from sqlalchemy import or_, and_

events_bp = Blueprint('events', __name__, url_prefix='/api/events')

@events_bp.route('', methods=['GET'])
def get_events():
    """Get all events with optional filtering"""
    page = request.args.get('page', 1, type=int)
    per_page = request.args.get('per_page', 10, type=int)
    category = request.args.get('category')
    event_type = request.args.get('event_type')
    search = request.args.get('search')
    
    query = Event.query
    
    if category:
        query = query.filter_by(category=category)
    if event_type:
        query = query.filter_by(event_type=event_type)
    if search:
        query = query.filter(or_(
            Event.title.ilike(f'%{search}%'),
            Event.description.ilike(f'%{search}%'),
            Event.location.ilike(f'%{search}%')
        ))
    
    # Filter by status (upcoming events)
    query = query.filter_by(status='upcoming').order_by(Event.start_date.asc())
    
    paginated = query.paginate(page=page, per_page=per_page, error_out=False)
    
    return jsonify({
        'events': [event.to_dict() for event in paginated.items],
        'total': paginated.total,
        'pages': paginated.pages,
        'current_page': page
    }), 200

@events_bp.route('/<int:event_id>', methods=['GET'])
def get_event(event_id):
    """Get single event details"""
    event = Event.query.get(event_id)
    
    if not event:
        return jsonify({'error': 'Event not found'}), 404
    
    return jsonify(event.to_dict()), 200

@events_bp.route('', methods=['POST'])
@jwt_required()
def create_event():
    """Create a new event"""
    try:
        user_id = int(get_jwt_identity())  # Convert from string to int
        user = User.query.get(user_id)
        
        if not user or user.user_type not in ['organizer', 'admin']:
            return jsonify({'error': 'Unauthorized - Only organizers can create events'}), 403
        
        data = request.get_json()
        
        if not data:
            return jsonify({'error': 'No data provided'}), 400
        
        # Required fields
        if not data.get('title') or not data.get('description'):
            return jsonify({'error': 'Title and description are required'}), 400
        
        if not data.get('start_date') or not data.get('end_date'):
            return jsonify({'error': 'Start and end dates are required'}), 400
        
        try:
            # Handle both ISO format and datetime-local format
            start_str = data['start_date']
            end_str = data['end_date']
            
            # Try parsing as ISO format
            if start_str.endswith('Z'):
                start_date = datetime.fromisoformat(start_str.replace('Z', '+00:00'))
            else:
                start_date = datetime.fromisoformat(start_str)
                
            if end_str.endswith('Z'):
                end_date = datetime.fromisoformat(end_str.replace('Z', '+00:00'))
            else:
                end_date = datetime.fromisoformat(end_str)
                
        except Exception as date_err:
            return jsonify({'error': f'Invalid date format: {str(date_err)}'}), 400
        
        # Create event with minimal required fields
        event = Event(
            title=str(data.get('title', '')).strip(),
            description=str(data.get('description', '')).strip(),
            short_description=str(data.get('short_description', '')).strip() if data.get('short_description') else None,
            category=str(data.get('category', 'conference')).lower(),
            event_type=str(data.get('event_type', 'hybrid')).lower(),
            location=str(data.get('location', '')).strip() if data.get('location') else None,
            latitude=data.get('latitude'),
            longitude=data.get('longitude'),
            start_date=start_date,
            end_date=end_date,
            max_participants=int(data.get('max_participants')) if data.get('max_participants') else None,
            image_url=str(data.get('image_url', '')).strip() if data.get('image_url') else None,
            cover_image_url=str(data.get('cover_image_url', '')).strip() if data.get('cover_image_url') else None,
            is_paid=bool(data.get('is_paid', False)),
            ticket_price=float(data.get('ticket_price')) if data.get('ticket_price') else None,
            currency=str(data.get('currency', 'USD')),
            organizer_id=user_id,
            agenda=data.get('agenda'),
            sponsors=data.get('sponsors'),
            tags=data.get('tags')
        )
        
        db.session.add(event)
        db.session.commit()
        
        return jsonify({
            'message': 'Event created successfully',
            'event': event.to_dict()
        }), 201
    except Exception as e:
        db.session.rollback()
        import traceback
        traceback.print_exc()
        print(f"Error: {str(e)}")
        return jsonify({'error': f'Error creating event: {str(e)}'}), 500

@events_bp.route('/<int:event_id>', methods=['PUT'])
@jwt_required()
def update_event(event_id):
    """Update event details"""
    user_id = int(get_jwt_identity())
    event = Event.query.get(event_id)
    
    if not event:
        return jsonify({'error': 'Event not found'}), 404
    
    if event.organizer_id != user_id:
        return jsonify({'error': 'Unauthorized'}), 403
    
    data = request.get_json()
    
    if 'title' in data:
        event.title = data['title']
    if 'description' in data:
        event.description = data['description']
    if 'short_description' in data:
        event.short_description = data['short_description']
    if 'category' in data:
        event.category = data['category']
    if 'event_type' in data:
        event.event_type = data['event_type']
    if 'location' in data:
        event.location = data['location']
    if 'start_date' in data:
        event.start_date = datetime.fromisoformat(data['start_date'])
    if 'end_date' in data:
        event.end_date = datetime.fromisoformat(data['end_date'])
    if 'max_participants' in data:
        event.max_participants = data['max_participants']
    if 'image_url' in data:
        event.image_url = data['image_url']
    if 'cover_image_url' in data:
        event.cover_image_url = data['cover_image_url']
    if 'is_paid' in data:
        event.is_paid = data['is_paid']
    if 'ticket_price' in data:
        event.ticket_price = data['ticket_price']
    if 'status' in data:
        event.status = data['status']
    if 'agenda' in data:
        event.agenda = data['agenda']
    if 'sponsors' in data:
        event.sponsors = data['sponsors']
    if 'tags' in data:
        event.tags = data['tags']
    
    db.session.commit()
    
    return jsonify({
        'message': 'Event updated successfully',
        'event': event.to_dict()
    }), 200

@events_bp.route('/<int:event_id>', methods=['DELETE'])
@jwt_required()
def delete_event(event_id):
    """Delete an event"""
    user_id = int(get_jwt_identity())
    event = Event.query.get(event_id)
    
    if not event:
        return jsonify({'error': 'Event not found'}), 404
    
    if event.organizer_id != user_id:
        return jsonify({'error': 'Unauthorized'}), 403
    
    db.session.delete(event)
    db.session.commit()
    
    return jsonify({'message': 'Event deleted successfully'}), 200

@events_bp.route('/organizer/my-events', methods=['GET'])
@jwt_required()
def get_organizer_events():
    """Get events created by the current organizer"""
    user_id = int(get_jwt_identity())
    events = Event.query.filter_by(organizer_id=user_id).order_by(Event.created_at.desc()).all()
    
    return jsonify({
        'events': [event.to_dict() for event in events]
    }), 200
