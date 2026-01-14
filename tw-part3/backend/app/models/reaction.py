from app import db
from datetime import datetime

class Reaction(db.Model):
    __tablename__ = 'reactions'
    
    id = db.Column(db.Integer, primary_key=True)
    message_id = db.Column(db.Integer, db.ForeignKey('messages.id'), nullable=False, index=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False, index=True)
    
    # Emoji reaction
    emoji = db.Column(db.String(10), nullable=False)  # ❤️, 😂, 😮, etc.
    
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    # Relationships
    message = db.relationship('Message', lazy=True, foreign_keys=[message_id])
    user = db.relationship('User', lazy=True, foreign_keys=[user_id])
    
    # Unique constraint: one reaction per user per message
    __table_args__ = (db.UniqueConstraint('message_id', 'user_id', name='unique_user_reaction_per_message'),)
    
    def to_dict(self):
        return {
            'id': self.id,
            'message_id': self.message_id,
            'user_id': self.user_id,
            'user': self.user.to_dict() if self.user else None,
            'emoji': self.emoji,
            'created_at': self.created_at.isoformat()
        }
