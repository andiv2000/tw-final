from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app import db
from app.models import Ticket, Payment, Event, User
from datetime import datetime
import secrets

tickets_bp = Blueprint('tickets', __name__, url_prefix='/api/tickets')

@tickets_bp.route('', methods=['POST'])
@jwt_required()
def create_ticket():
    """Create a ticket for a paid event"""
    user_id = int(get_jwt_identity())
    data = request.get_json()
    
    if not data or not data.get('event_id') or not data.get('quantity'):
        return jsonify({'error': 'Missing required fields: event_id, quantity'}), 400
    
    event = Event.query.get(data['event_id'])
    if not event:
        return jsonify({'error': 'Event not found'}), 404
    
    if not event.is_paid:
        return jsonify({'error': 'This event is not a paid event'}), 400
    
    quantity = int(data['quantity'])
    if quantity <= 0:
        return jsonify({'error': 'Quantity must be greater than 0'}), 400
    
    price_per_ticket = event.ticket_price
    total_price = price_per_ticket * quantity
    
    # Create ticket
    ticket = Ticket(
        event_id=event.id,
        user_id=user_id,
        quantity=quantity,
        price_per_ticket=price_per_ticket,
        total_price=total_price,
        status='pending'
    )
    
    db.session.add(ticket)
    db.session.commit()
    
    return jsonify({
        'message': 'Ticket created successfully',
        'data': ticket.to_dict()
    }), 201

@tickets_bp.route('/<int:ticket_id>', methods=['GET'])
@jwt_required()
def get_ticket(ticket_id):
    """Get ticket details"""
    user_id = int(get_jwt_identity())
    
    ticket = Ticket.query.get(ticket_id)
    if not ticket:
        return jsonify({'error': 'Ticket not found'}), 404
    
    # User can see own tickets or organizer can see all
    event = Event.query.get(ticket.event_id)
    if ticket.user_id != user_id and event.organizer_id != user_id:
        return jsonify({'error': 'Unauthorized'}), 403
    
    return jsonify({'data': ticket.to_dict()}), 200

@tickets_bp.route('/user/<int:user_id>', methods=['GET'])
def get_user_tickets(user_id):
    """Get all tickets for a user"""
    tickets = Ticket.query.filter_by(user_id=user_id).all()
    
    return jsonify({
        'tickets': [t.to_dict() for t in tickets],
        'count': len(tickets)
    }), 200

@tickets_bp.route('/event/<int:event_id>', methods=['GET'])
def get_event_tickets(event_id):
    """Get all tickets for an event (organizer only)"""
    event = Event.query.get(event_id)
    if not event:
        return jsonify({'error': 'Event not found'}), 404
    
    tickets = Ticket.query.filter_by(event_id=event_id).all()
    
    # Statistics
    total_tickets = sum(t.quantity for t in tickets)
    total_revenue = sum(t.total_price for t in tickets if t.status == 'paid')
    paid_count = len([t for t in tickets if t.status == 'paid'])
    
    return jsonify({
        'tickets': [t.to_dict() for t in tickets],
        'stats': {
            'total_tickets': total_tickets,
            'total_revenue': total_revenue,
            'paid_count': paid_count,
            'pending_count': len([t for t in tickets if t.status == 'pending']),
            'cancelled_count': len([t for t in tickets if t.status == 'cancelled'])
        }
    }), 200

@tickets_bp.route('/<int:ticket_id>/status', methods=['PUT'])
@jwt_required()
def update_ticket_status(ticket_id):
    """Update ticket status (organizer only)"""
    user_id = int(get_jwt_identity())
    data = request.get_json()
    
    if not data or not data.get('status'):
        return jsonify({'error': 'Missing required field: status'}), 400
    
    ticket = Ticket.query.get(ticket_id)
    if not ticket:
        return jsonify({'error': 'Ticket not found'}), 404
    
    event = Event.query.get(ticket.event_id)
    if event.organizer_id != user_id:
        return jsonify({'error': 'Unauthorized: only organizers can update ticket status'}), 403
    
    valid_statuses = ['pending', 'paid', 'cancelled', 'used']
    if data['status'] not in valid_statuses:
        return jsonify({'error': f'Invalid status. Must be one of: {valid_statuses}'}), 400
    
    ticket.status = data['status']
    db.session.commit()
    
    return jsonify({
        'message': 'Ticket status updated',
        'data': ticket.to_dict()
    }), 200

@tickets_bp.route('/<int:ticket_id>/cancel', methods=['PUT'])
@jwt_required()
def cancel_ticket(ticket_id):
    """Cancel a ticket"""
    user_id = int(get_jwt_identity())
    
    ticket = Ticket.query.get(ticket_id)
    if not ticket:
        return jsonify({'error': 'Ticket not found'}), 404
    
    if ticket.user_id != user_id:
        return jsonify({'error': 'Unauthorized: can only cancel own tickets'}), 403
    
    if ticket.status != 'pending':
        return jsonify({'error': f'Cannot cancel ticket with status: {ticket.status}'}), 400
    
    ticket.status = 'cancelled'
    db.session.commit()
    
    return jsonify({
        'message': 'Ticket cancelled successfully',
        'data': ticket.to_dict()
    }), 200
