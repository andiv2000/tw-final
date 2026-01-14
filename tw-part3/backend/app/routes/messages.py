from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app import db
from app.models import Message, Event, User

messages_bp = Blueprint('messages', __name__, url_prefix='/api/messages')

@messages_bp.route('', methods=['POST'])
@jwt_required()
def send_message():
    """Send a message in event chat/QA"""
    user_id = int(get_jwt_identity())
    data = request.get_json()
    
    if not data or not data.get('event_id') or not data.get('content'):
        return jsonify({'error': 'Missing required fields'}), 400
    
    event = Event.query.get(data['event_id'])
    if not event:
        return jsonify({'error': 'Event not found'}), 404
    
    message = Message(
        event_id=data['event_id'],
        user_id=user_id,
        message_type=data.get('message_type', 'chat'),
        content=data['content']
    )
    
    db.session.add(message)
    db.session.commit()
    
    return jsonify({
        'message': 'Message sent successfully',
        'data': message.to_dict()
    }), 201

@messages_bp.route('/event/<int:event_id>', methods=['GET'])
def get_event_messages(event_id):
    """Get all messages for an event"""
    message_type = request.args.get('message_type', 'chat')
    
    event = Event.query.get(event_id)
    if not event:
        return jsonify({'error': 'Event not found'}), 404
    
    messages = Message.query.filter_by(
        event_id=event_id,
        message_type=message_type
    ).order_by(Message.created_at.asc()).all()
    
    return jsonify({
        'messages': [m.to_dict() for m in messages],
        'count': len(messages)
    }), 200

@messages_bp.route('/<int:message_id>', methods=['PUT'])
@jwt_required()
def update_message(message_id):
    """Update message (pin, like, answer QA)"""
    user_id = int(get_jwt_identity())
    message = Message.query.get(message_id)
    
    if not message:
        return jsonify({'error': 'Message not found'}), 404
    
    data = request.get_json()
    event = Event.query.get(message.event_id)
    
    # Pin/unpin messages (organizer only)
    if 'is_pinned' in data:
        if event.organizer_id != user_id:
            return jsonify({'error': 'Only organizers can pin messages'}), 403
        message.is_pinned = data['is_pinned']
    
    # Like message
    if 'like' in data and data['like']:
        message.like_count += 1
    
    # Answer Q&A (ORGANIZER ONLY)
    if 'answer_content' in data:
        if event.organizer_id != user_id:
            return jsonify({'error': 'Only event organizers can answer questions'}), 403
        message.answer_content = data['answer_content']
        message.question_answered = True
    
    db.session.commit()
    
    return jsonify({
        'message': 'Message updated',
        'data': message.to_dict()
    }), 200

@messages_bp.route('/<int:message_id>', methods=['DELETE'])
@jwt_required()
def delete_message(message_id):
    """Delete a message"""
    user_id = int(get_jwt_identity())
    message = Message.query.get(message_id)
    
    if not message:
        return jsonify({'error': 'Message not found'}), 404
    
    # Check if user is sender or event organizer
    event = Event.query.get(message.event_id)
    if message.user_id != user_id and event.organizer_id != user_id:
        return jsonify({'error': 'Unauthorized'}), 403
    
    db.session.delete(message)
    db.session.commit()
    
    return jsonify({'message': 'Message deleted successfully'}), 200
