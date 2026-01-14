from app import db
from datetime import datetime

class Participant(db.Model):
    __tablename__ = 'participants'
    
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    event_id = db.Column(db.Integer, db.ForeignKey('events.id'), nullable=False)
    
    # Participation details
    registration_date = db.Column(db.DateTime, default=datetime.utcnow)
    status = db.Column(db.String(20), default='registered')  # registered, attended, cancelled, no-show
    attendance_type = db.Column(db.String(20), default='unknown')  # physical, online, hybrid
    
    # Payment info
    ticket_number = db.Column(db.String(50), nullable=True, unique=True)
    payment_status = db.Column(db.String(20), default='pending')  # pending, completed, refunded
    payment_date = db.Column(db.DateTime, nullable=True)
    
    # Custom form responses
    custom_form_data = db.Column(db.JSON, nullable=True)
    
    # Additional info
    notes = db.Column(db.Text, nullable=True)
    
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Unique constraint
    __table_args__ = (db.UniqueConstraint('user_id', 'event_id', name='unique_user_event'),)
    
    def to_dict(self):
        return {
            'id': self.id,
            'user_id': self.user_id,
            'user': self.user.to_dict() if self.user else None,
            'event_id': self.event_id,
            'registration_date': self.registration_date.isoformat(),
            'status': self.status,
            'attendance_type': self.attendance_type,
            'ticket_number': self.ticket_number,
            'payment_status': self.payment_status,
            'payment_date': self.payment_date.isoformat() if self.payment_date else None,
            'custom_form_data': self.custom_form_data,
            'notes': self.notes,
            'created_at': self.created_at.isoformat(),
            'updated_at': self.updated_at.isoformat()
        }
