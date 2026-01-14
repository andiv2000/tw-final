from app import db
from datetime import datetime

class Message(db.Model):
    __tablename__ = 'messages'
    
    id = db.Column(db.Integer, primary_key=True)
    event_id = db.Column(db.Integer, db.ForeignKey('events.id'), nullable=False)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    
    message_type = db.Column(db.String(20), default='chat')  # chat, qa, announcement
    content = db.Column(db.Text, nullable=False)
    is_pinned = db.Column(db.Boolean, default=False)
    
    # Q&A
    question_answered = db.Column(db.Boolean, default=False)
    answer_content = db.Column(db.Text, nullable=True)
    
    # Likes/reactions
    like_count = db.Column(db.Integer, default=0)
    
    created_at = db.Column(db.DateTime, default=datetime.utcnow, index=True)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    sender = db.relationship('User', foreign_keys=[user_id], viewonly=True)
    reactions = db.relationship('Reaction', lazy=True, cascade='all, delete-orphan', foreign_keys='Reaction.message_id')
    
    def to_dict(self):
        return {
            'id': self.id,
            'event_id': self.event_id,
            'user_id': self.user_id,
            'sender': self.sender.to_dict() if self.sender else None,
            'message_type': self.message_type,
            'content': self.content,
            'is_pinned': self.is_pinned,
            'question_answered': self.question_answered,
            'answer_content': self.answer_content,
            'like_count': self.like_count,
            'reactions': [r.to_dict() for r in self.reactions],
            'created_at': self.created_at.isoformat(),
            'updated_at': self.updated_at.isoformat()
        }
