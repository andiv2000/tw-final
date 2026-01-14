from app import db
from datetime import datetime

class Event(db.Model):
    __tablename__ = 'events'
    
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(255), nullable=False, index=True)
    description = db.Column(db.Text, nullable=False)
    short_description = db.Column(db.String(500), nullable=True)
    category = db.Column(db.String(50), nullable=False)  # conference, workshop, seminar, networking, etc.
    event_type = db.Column(db.String(20), nullable=False)  # physical, online, hybrid
    
    # Location info
    location = db.Column(db.String(255), nullable=True)
    latitude = db.Column(db.Float, nullable=True)
    longitude = db.Column(db.Float, nullable=True)
    
    # Date and time
    start_date = db.Column(db.DateTime, nullable=False)
    end_date = db.Column(db.DateTime, nullable=False)
    
    # Details
    max_participants = db.Column(db.Integer, nullable=True)
    current_participants = db.Column(db.Integer, default=0)
    image_url = db.Column(db.String(255), nullable=True)
    cover_image_url = db.Column(db.String(255), nullable=True)
    
    # Financial
    is_paid = db.Column(db.Boolean, default=False)
    ticket_price = db.Column(db.Float, nullable=True)
    currency = db.Column(db.String(10), default='USD')
    
    # Status
    status = db.Column(db.String(20), default='upcoming')  # upcoming, ongoing, completed, cancelled
    
    # Organizer
    organizer_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    
    # Additional info
    agenda = db.Column(db.JSON, nullable=True)
    sponsors = db.Column(db.JSON, nullable=True)
    tags = db.Column(db.JSON, nullable=True)
    
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    participants = db.relationship('Participant', backref='event', lazy=True, cascade='all, delete-orphan')
    messages = db.relationship('Message', backref='event', lazy=True, cascade='all, delete-orphan')
    
    def to_dict(self):
        return {
            'id': self.id,
            'title': self.title,
            'description': self.description,
            'short_description': self.short_description,
            'category': self.category,
            'event_type': self.event_type,
            'location': self.location,
            'latitude': self.latitude,
            'longitude': self.longitude,
            'start_date': self.start_date.isoformat(),
            'end_date': self.end_date.isoformat(),
            'max_participants': self.max_participants,
            'current_participants': self.current_participants,
            'image_url': self.image_url,
            'cover_image_url': self.cover_image_url,
            'is_paid': self.is_paid,
            'ticket_price': self.ticket_price,
            'currency': self.currency,
            'status': self.status,
            'organizer_id': self.organizer_id,
            'organizer': self.organizer.to_dict() if self.organizer else None,
            'agenda': self.agenda,
            'sponsors': self.sponsors,
            'tags': self.tags,
            'created_at': self.created_at.isoformat(),
            'updated_at': self.updated_at.isoformat()
        }
