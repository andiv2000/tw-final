from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app import db
from app.models import User

users_bp = Blueprint('users', __name__, url_prefix='/api/users')

@users_bp.route('/<int:user_id>', methods=['GET'])
def get_user(user_id):
    """Get user public profile"""
    user = User.query.get(user_id)
    
    if not user:
        return jsonify({'error': 'User not found'}), 404
    
    return jsonify(user.to_dict()), 200

@users_bp.route('/organizers', methods=['GET'])
def get_organizers():
    """Get list of all organizers"""
    organizers = User.query.filter_by(user_type='organizer').all()
    
    return jsonify({
        'organizers': [o.to_dict() for o in organizers],
        'count': len(organizers)
    }), 200
