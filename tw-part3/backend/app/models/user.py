from app import db
from datetime import datetime
import bcrypt

class User(db.Model):
    __tablename__ = 'users'
    
    id = db.Column(db.Integer, primary_key=True)
    email = db.Column(db.String(120), unique=True, nullable=False, index=True)
    password_hash = db.Column(db.String(255), nullable=False)
    full_name = db.Column(db.String(120), nullable=False)
    user_type = db.Column(db.String(20), nullable=False, default='participant')  # participant, organizer, admin
    bio = db.Column(db.Text, nullable=True)
    profile_picture = db.Column(db.String(255), nullable=True)
    phone = db.Column(db.String(20), nullable=True)
    organization = db.Column(db.String(120), nullable=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    events = db.relationship('Event', backref='organizer', lazy=True, foreign_keys='Event.organizer_id')
    participations = db.relationship('Participant', backref='user', lazy=True, cascade='all, delete-orphan')
    messages = db.relationship('Message', lazy=True, foreign_keys='Message.user_id', cascade='all, delete-orphan')
    reactions = db.relationship('Reaction', lazy=True, cascade='all, delete-orphan')
    tickets = db.relationship('Ticket', lazy=True, cascade='all, delete-orphan')
    payments = db.relationship('Payment', lazy=True, cascade='all, delete-orphan')
    
    def set_password(self, password):
        """Hash and set password"""
        self.password_hash = bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')
    
    def check_password(self, password):
        """Check if provided password matches hash"""
        return bcrypt.checkpw(password.encode('utf-8'), self.password_hash.encode('utf-8'))
    
    def to_dict(self):
        return {
            'id': self.id,
            'email': self.email,
            'full_name': self.full_name,
            'user_type': self.user_type,
            'bio': self.bio,
            'profile_picture': self.profile_picture,
            'phone': self.phone,
            'organization': self.organization,
            'created_at': self.created_at.isoformat(),
            'updated_at': self.updated_at.isoformat()
        }
