from app import db
from datetime import datetime
import uuid

class Ticket(db.Model):
    __tablename__ = 'tickets'
    
    id = db.Column(db.Integer, primary_key=True)
    ticket_number = db.Column(db.String(50), unique=True, nullable=False, index=True, default=lambda: str(uuid.uuid4())[:12])
    event_id = db.Column(db.Integer, db.ForeignKey('events.id'), nullable=False, index=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False, index=True)
    
    # Ticket details
    quantity = db.Column(db.Integer, default=1)
    price_per_ticket = db.Column(db.Float, nullable=False)
    total_price = db.Column(db.Float, nullable=False)
    
    # Status
    status = db.Column(db.String(20), default='pending')  # pending, paid, cancelled, used
    
    # QR Code for entry verification
    qr_code = db.Column(db.String(255), nullable=True)
    
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    event = db.relationship('Event', backref='tickets', lazy=True)
    user = db.relationship('User', lazy=True, foreign_keys=[user_id])
    payment = db.relationship('Payment', uselist=False, cascade='all, delete-orphan', foreign_keys='Payment.ticket_id')
    
    def to_dict(self):
        return {
            'id': self.id,
            'ticket_number': self.ticket_number,
            'event_id': self.event_id,
            'user_id': self.user_id,
            'user': self.user.to_dict() if self.user else None,
            'quantity': self.quantity,
            'price_per_ticket': self.price_per_ticket,
            'total_price': self.total_price,
            'status': self.status,
            'qr_code': self.qr_code,
            'created_at': self.created_at.isoformat(),
            'updated_at': self.updated_at.isoformat()
        }
