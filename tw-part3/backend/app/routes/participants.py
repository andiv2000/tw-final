from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app import db
from app.models import Participant, Event, User

participants_bp = Blueprint('participants', __name__, url_prefix='/api/participants')

@participants_bp.route('', methods=['POST'])
@jwt_required()
def register_participant():
    """Register user for an event"""
    user_id = int(get_jwt_identity())
    data = request.get_json()
    
    if not data or not data.get('event_id'):
        return jsonify({'error': 'Missing event_id'}), 400
    
    event = Event.query.get(data['event_id'])
    if not event:
        return jsonify({'error': 'Event not found'}), 404
    
    # Check if already registered
    existing = Participant.query.filter_by(user_id=user_id, event_id=data['event_id']).first()
    if existing:
        return jsonify({'error': 'Already registered for this event'}), 409
    
    # Check capacity
    if event.max_participants and event.current_participants >= event.max_participants:
        return jsonify({'error': 'Event is full'}), 409
    
    participant = Participant(
        user_id=user_id,
        event_id=data['event_id'],
        attendance_type=data.get('attendance_type', 'unknown'),
        custom_form_data=data.get('custom_form_data'),
        status='registered'
    )
    
    event.current_participants += 1
    
    db.session.add(participant)
    db.session.commit()
    
    return jsonify({
        'message': 'Registered successfully',
        'participant': participant.to_dict()
    }), 201

@participants_bp.route('/<int:participant_id>', methods=['DELETE'])
@jwt_required()
def cancel_registration(participant_id):
    """Cancel event registration"""
    user_id = int(get_jwt_identity())
    participant = Participant.query.get(participant_id)
    
    if not participant:
        return jsonify({'error': 'Participant not found'}), 404
    
    if participant.user_id != user_id:
        return jsonify({'error': 'Unauthorized'}), 403
    
    event = Event.query.get(participant.event_id)
    if event:
        event.current_participants = max(0, event.current_participants - 1)
    
    db.session.delete(participant)
    db.session.commit()
    
    return jsonify({'message': 'Registration cancelled successfully'}), 200

@participants_bp.route('/event/<int:event_id>', methods=['GET'])
def get_event_participants(event_id):
    """Get all participants for an event"""
    event = Event.query.get(event_id)
    if not event:
        return jsonify({'error': 'Event not found'}), 404
    
    participants = Participant.query.filter_by(event_id=event_id).all()
    
    return jsonify({
        'participants': [p.to_dict() for p in participants],
        'count': len(participants)
    }), 200

@participants_bp.route('/user/my-registrations', methods=['GET'])
@jwt_required()
def get_user_registrations():
    """Get current user's event registrations"""
    user_id = int(get_jwt_identity())
    registrations = Participant.query.filter_by(user_id=user_id).all()
    
    return jsonify({
        'registrations': [r.to_dict() for r in registrations]
    }), 200

@participants_bp.route('/<int:participant_id>', methods=['PUT'])
@jwt_required()
def update_participant_status(participant_id):
    """Update participant status"""
    user_id = int(get_jwt_identity())
    participant = Participant.query.get(participant_id)
    
    if not participant:
        return jsonify({'error': 'Participant not found'}), 404
    
    # Check if user is organizer of the event
    event = Event.query.get(participant.event_id)
    if event.organizer_id != user_id:
        return jsonify({'error': 'Unauthorized'}), 403
    
    data = request.get_json()
    
    if 'status' in data:
        participant.status = data['status']
    if 'attendance_type' in data:
        participant.attendance_type = data['attendance_type']
    if 'payment_status' in data:
        participant.payment_status = data['payment_status']
    if 'notes' in data:
        participant.notes = data['notes']
    
    db.session.commit()
    
    return jsonify({
        'message': 'Participant status updated',
        'participant': participant.to_dict()
    }), 200
