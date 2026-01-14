from app.routes.auth import auth_bp
from app.routes.events import events_bp
from app.routes.participants import participants_bp
from app.routes.messages import messages_bp
from app.routes.users import users_bp
from app.routes.reactions import reactions_bp
from app.routes.tickets import tickets_bp
from app.routes.payments import payments_bp

__all__ = ['auth_bp', 'events_bp', 'participants_bp', 'messages_bp', 'users_bp', 'reactions_bp', 'tickets_bp', 'payments_bp']
