from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app import db
from app.models import Payment, Ticket, Event
from datetime import datetime
import random
import string

payments_bp = Blueprint('payments', __name__, url_prefix='/api/payments')

@payments_bp.route('/process', methods=['POST'])
@jwt_required()
def process_payment():
    """Process payment for a ticket (simulated payment gateway)"""
    user_id = int(get_jwt_identity())
    data = request.get_json()
    
    required_fields = ['ticket_id', 'payment_method', 'card_holder']
    if not data or not all(field in data for field in required_fields):
        return jsonify({'error': f'Missing required fields: {required_fields}'}), 400
    
    ticket = Ticket.query.get(data['ticket_id'])
    if not ticket:
        return jsonify({'error': 'Ticket not found'}), 404
    
    if ticket.user_id != user_id:
        return jsonify({'error': 'Unauthorized: can only pay for own tickets'}), 403
    
    if ticket.status != 'pending':
        return jsonify({'error': f'Ticket is already {ticket.status}'}), 400
    
    # Check if payment already exists
    existing_payment = Payment.query.filter_by(ticket_id=ticket.id).first()
    if existing_payment and existing_payment.status == 'completed':
        return jsonify({'error': 'Payment already completed for this ticket'}), 400
    
    # Simulate payment processing (random success/failure for demo purposes)
    # In real scenario, this would call actual payment gateway (Stripe, PayPal, etc.)
    payment_success = random.random() > 0.1  # 90% success rate for demo
    
    # Generate transaction details
    transaction_id = ''.join(random.choices(string.ascii_uppercase + string.digits, k=12))
    transaction_reference = f"TXN-{datetime.utcnow().strftime('%Y%m%d%H%M%S')}-{transaction_id}"
    
    # Extract card last 4 digits if provided
    card_number = data.get('card_number', '')
    card_last_four = card_number[-4:] if len(card_number) >= 4 else 'XXXX'
    
    if existing_payment:
        # Update existing payment
        payment = existing_payment
        payment.status = 'completed' if payment_success else 'failed'
        payment.transaction_id = transaction_id
        payment.transaction_reference = transaction_reference
        payment.completed_at = datetime.utcnow() if payment_success else None
    else:
        # Create new payment
        payment = Payment(
            ticket_id=ticket.id,
            user_id=user_id,
            amount=ticket.total_price,
            currency=data.get('currency', 'USD'),
            payment_method=data['payment_method'],
            card_last_four=card_last_four,
            card_holder=data['card_holder'],
            status='completed' if payment_success else 'failed',
            transaction_id=transaction_id,
            transaction_reference=transaction_reference,
            completed_at=datetime.utcnow() if payment_success else None
        )
        db.session.add(payment)
    
    # Update ticket status
    if payment_success:
        ticket.status = 'paid'
    
    db.session.commit()
    
    return jsonify({
        'message': 'Payment processed',
        'success': payment_success,
        'data': {
            'payment': payment.to_dict(),
            'ticket': ticket.to_dict()
        }
    }), 200 if payment_success else 400

@payments_bp.route('/<int:payment_id>', methods=['GET'])
@jwt_required()
def get_payment(payment_id):
    """Get payment details"""
    user_id = int(get_jwt_identity())
    
    payment = Payment.query.get(payment_id)
    if not payment:
        return jsonify({'error': 'Payment not found'}), 404
    
    if payment.user_id != user_id:
        return jsonify({'error': 'Unauthorized'}), 403
    
    return jsonify({'data': payment.to_dict()}), 200

@payments_bp.route('/ticket/<int:ticket_id>', methods=['GET'])
@jwt_required()
def get_ticket_payment(ticket_id):
    """Get payment for a ticket"""
    user_id = int(get_jwt_identity())
    
    ticket = Ticket.query.get(ticket_id)
    if not ticket:
        return jsonify({'error': 'Ticket not found'}), 404
    
    if ticket.user_id != user_id:
        return jsonify({'error': 'Unauthorized'}), 403
    
    payment = Payment.query.filter_by(ticket_id=ticket_id).first()
    
    if not payment:
        return jsonify({'data': None}), 200
    
    return jsonify({'data': payment.to_dict()}), 200

@payments_bp.route('/user/<int:user_id>', methods=['GET'])
def get_user_payments(user_id):
    """Get all payments for a user"""
    payments = Payment.query.filter_by(user_id=user_id).all()
    
    total_spent = sum(p.amount for p in payments if p.status == 'completed')
    
    return jsonify({
        'payments': [p.to_dict() for p in payments],
        'stats': {
            'total_payments': len(payments),
            'completed': len([p for p in payments if p.status == 'completed']),
            'failed': len([p for p in payments if p.status == 'failed']),
            'refunded': len([p for p in payments if p.status == 'refunded']),
            'total_spent': total_spent
        }
    }), 200

@payments_bp.route('/<int:payment_id>/refund', methods=['POST'])
@jwt_required()
def refund_payment(payment_id):
    """Refund a payment"""
    user_id = int(get_jwt_identity())
    
    payment = Payment.query.get(payment_id)
    if not payment:
        return jsonify({'error': 'Payment not found'}), 404
    
    if payment.user_id != user_id:
        return jsonify({'error': 'Unauthorized'}), 403
    
    if payment.status != 'completed':
        return jsonify({'error': f'Cannot refund payment with status: {payment.status}'}), 400
    
    # Process refund (simulated)
    payment.status = 'refunded'
    
    # Update ticket status
    ticket = Ticket.query.get(payment.ticket_id)
    if ticket:
        ticket.status = 'cancelled'
    
    db.session.commit()
    
    return jsonify({
        'message': 'Payment refunded successfully',
        'data': payment.to_dict()
    }), 200

@payments_bp.route('/validate-card', methods=['POST'])
def validate_card():
    """Validate card details (simulated validation)"""
    data = request.get_json()
    
    required_fields = ['card_number', 'expiry', 'cvv']
    if not data or not all(field in data for field in required_fields):
        return jsonify({'error': f'Missing required fields: {required_fields}'}), 400
    
    # Simulate card validation
    card_number = str(data.get('card_number', '')).replace(' ', '')
    
    # Simple validation rules
    if not card_number.isdigit() or len(card_number) < 13 or len(card_number) > 19:
        return jsonify({'valid': False, 'message': 'Invalid card number'}), 200
    
    if not data.get('expiry') or '/' not in data['expiry']:
        return jsonify({'valid': False, 'message': 'Invalid expiry format'}), 200
    
    if not data.get('cvv') or not str(data['cvv']).isdigit() or len(str(data['cvv'])) < 3:
        return jsonify({'valid': False, 'message': 'Invalid CVV'}), 200
    
    # All checks passed
    return jsonify({
        'valid': True,
        'message': 'Card details are valid',
        'card_type': determine_card_type(card_number)
    }), 200

def determine_card_type(card_number):
    """Determine card type from card number"""
    if card_number.startswith('4'):
        return 'VISA'
    elif card_number.startswith('5'):
        return 'Mastercard'
    elif card_number.startswith('3'):
        return 'American Express'
    else:
        return 'Unknown'
