from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app import db
from app.models import Reaction, Message, Event
from sqlalchemy.exc import IntegrityError

reactions_bp = Blueprint('reactions', __name__, url_prefix='/api/reactions')

@reactions_bp.route('', methods=['POST'])
@jwt_required()
def add_reaction():
    """Add a reaction to a message (max 1 per user per message)"""
    user_id = int(get_jwt_identity())
    data = request.get_json()
    
    if not data or not data.get('message_id') or not data.get('emoji'):
        return jsonify({'error': 'Missing required fields: message_id, emoji'}), 400
    
    message = Message.query.get(data['message_id'])
    if not message:
        return jsonify({'error': 'Message not found'}), 404
    
    # Check if user already has a reaction on this message
    existing_reaction = Reaction.query.filter_by(
        message_id=data['message_id'],
        user_id=user_id
    ).first()
    
    if existing_reaction:
        # If same emoji, remove the reaction
        if existing_reaction.emoji == data['emoji']:
            db.session.delete(existing_reaction)
            db.session.commit()
            return jsonify({
                'message': 'Reaction removed',
                'data': None
            }), 200
        else:
            # Update to new emoji
            existing_reaction.emoji = data['emoji']
            db.session.commit()
            return jsonify({
                'message': 'Reaction updated',
                'data': existing_reaction.to_dict()
            }), 200
    
    # Add new reaction
    reaction = Reaction(
        message_id=data['message_id'],
        user_id=user_id,
        emoji=data['emoji']
    )
    
    try:
        db.session.add(reaction)
        db.session.commit()
        return jsonify({
            'message': 'Reaction added successfully',
            'data': reaction.to_dict()
        }), 201
    except IntegrityError:
        db.session.rollback()
        return jsonify({'error': 'Reaction already exists'}), 409

@reactions_bp.route('/<int:reaction_id>', methods=['DELETE'])
@jwt_required()
def delete_reaction(reaction_id):
    """Delete a reaction"""
    user_id = int(get_jwt_identity())
    
    reaction = Reaction.query.get(reaction_id)
    if not reaction:
        return jsonify({'error': 'Reaction not found'}), 404
    
    if reaction.user_id != user_id:
        return jsonify({'error': 'Unauthorized: can only delete own reactions'}), 403
    
    db.session.delete(reaction)
    db.session.commit()
    
    return jsonify({'message': 'Reaction deleted successfully'}), 200

@reactions_bp.route('/message/<int:message_id>', methods=['GET'])
def get_message_reactions(message_id):
    """Get all reactions for a message"""
    message = Message.query.get(message_id)
    if not message:
        return jsonify({'error': 'Message not found'}), 404
    
    reactions = Reaction.query.filter_by(message_id=message_id).all()
    
    # Group reactions by emoji
    reaction_summary = {}
    for reaction in reactions:
        if reaction.emoji not in reaction_summary:
            reaction_summary[reaction.emoji] = {
                'emoji': reaction.emoji,
                'count': 0,
                'users': []
            }
        reaction_summary[reaction.emoji]['count'] += 1
        reaction_summary[reaction.emoji]['users'].append(reaction.user.to_dict())
    
    return jsonify({
        'reactions': list(reaction_summary.values()),
        'total_reactions': len(reactions)
    }), 200

@reactions_bp.route('/message/<int:message_id>/user/<int:user_id>', methods=['GET'])
def get_user_reaction_on_message(message_id, user_id):
    """Get user's reaction on a specific message"""
    message = Message.query.get(message_id)
    if not message:
        return jsonify({'error': 'Message not found'}), 404
    
    reaction = Reaction.query.filter_by(
        message_id=message_id,
        user_id=user_id
    ).first()
    
    if not reaction:
        return jsonify({'reaction': None}), 200
    
    return jsonify({'reaction': reaction.to_dict()}), 200
