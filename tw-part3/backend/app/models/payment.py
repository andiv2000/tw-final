from app import db
from datetime import datetime
import uuid

class Payment(db.Model):
    __tablename__ = 'payments'
    
    id = db.Column(db.Integer, primary_key=True)
    payment_id = db.Column(db.String(50), unique=True, nullable=False, index=True, default=lambda: str(uuid.uuid4())[:16])
    ticket_id = db.Column(db.Integer, db.ForeignKey('tickets.id'), nullable=False, index=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False, index=True)
    
    # Payment details
    amount = db.Column(db.Float, nullable=False)
    currency = db.Column(db.String(10), default='USD')
    
    # Payment method
    payment_method = db.Column(db.String(50), nullable=False)  # card, paypal, stripe, etc.
    
    # Card details (simulated, not stored in real scenario)
    card_last_four = db.Column(db.String(4), nullable=True)
    card_holder = db.Column(db.String(120), nullable=True)
    
    # Status
    status = db.Column(db.String(20), default='pending')  # pending, completed, failed, refunded
    
    # Transaction details
    transaction_id = db.Column(db.String(100), nullable=True)
    transaction_reference = db.Column(db.String(100), nullable=True)
    
    # Timestamps
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    completed_at = db.Column(db.DateTime, nullable=True)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    ticket = db.relationship('Ticket', lazy=True, foreign_keys=[ticket_id])
    user = db.relationship('User', lazy=True, foreign_keys=[user_id])
    
    def to_dict(self):
        return {
            'id': self.id,
            'payment_id': self.payment_id,
            'ticket_id': self.ticket_id,
            'user_id': self.user_id,
            'amount': self.amount,
            'currency': self.currency,
            'payment_method': self.payment_method,
            'card_last_four': self.card_last_four,
            'status': self.status,
            'transaction_id': self.transaction_id,
            'created_at': self.created_at.isoformat(),
            'completed_at': self.completed_at.isoformat() if self.completed_at else None,
            'updated_at': self.updated_at.isoformat()
        }
