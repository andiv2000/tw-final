import React, { useState, useEffect } from 'react';
import { reactionsAPI } from '../services/api';
import '../styles/Reactions.css';

function ReactionsDisplay({ messageId, user, onReactionChange }) {
  const [reactions, setReactions] = useState([]);
  const [userReaction, setUserReaction] = useState(null);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [loading, setLoading] = useState(false);

  const emojis = ['❤️', '😂', '😮', '😢', '😡', '🔥', '👏', '🎉', '🤔', '✨', '😎', '🎈'];

  useEffect(() => {
    fetchReactions();
  }, [messageId]);

  const fetchReactions = async () => {
    try {
      const response = await reactionsAPI.getMessageReactions(messageId);
      setReactions(response.data.reactions);
      
      // Check if user already reacted
      if (user) {
        const userReact = response.data.reactions.find(r => 
          r.users && r.users.some(u => u.id === user.id)
        );
        setUserReaction(userReact ? userReact.emoji : null);
      }
    } catch (error) {
      console.error('Error fetching reactions:', error);
    }
  };

  const handleAddReaction = async (emoji) => {
    if (!user) {
      alert('Please log in to react to messages');
      return;
    }

    // Prevent multiple clicks while loading
    if (loading) {
      return;
    }

    setLoading(true);
    
    try {
      // Call API to add/update/remove reaction
      await reactionsAPI.addReaction({
        message_id: messageId,
        emoji: emoji
      });
      
      // Close picker immediately after API call
      setShowEmojiPicker(false);
      
      // Fetch fresh data from server to ensure consistency
      await fetchReactions();
      
      if (onReactionChange) {
        onReactionChange();
      }
    } catch (error) {
      console.error('Error adding reaction:', error);
      alert('Error adding reaction');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="reactions-container">
      <div className="reactions-display">
        {reactions.length > 0 && (
          <div className="reaction-emojis">
            {reactions.map((reaction) => (
              <div 
                key={reaction.emoji}
                className={`reaction-button ${userReaction === reaction.emoji ? 'user-reacted' : ''} ${loading ? 'disabled' : ''}`}
                onClick={() => !loading && handleAddReaction(reaction.emoji)}
                style={{ pointerEvents: loading ? 'none' : 'auto', opacity: loading ? 0.6 : 1 }}
                title={reaction.users.map(u => u.full_name).join(', ')}
              >
                <span className="emoji">{reaction.emoji}</span>
                <span className="count">{reaction.count}</span>
              </div>
            ))}
          </div>
        )}
        
        <button 
          className="add-reaction-btn"
          onClick={() => !loading && setShowEmojiPicker(!showEmojiPicker)}
          disabled={loading}
          style={{ pointerEvents: loading ? 'none' : 'auto' }}
          title="Add reaction"
        >
          😊 +
        </button>
      </div>

      {showEmojiPicker && (
        <div className="emoji-picker">
          <div className="emoji-grid">
            {emojis.map((emoji) => (
              <button
                key={emoji}
                className={`emoji-option ${userReaction === emoji ? 'selected' : ''}`}
                onClick={() => !loading && handleAddReaction(emoji)}
                disabled={loading}
                style={{ pointerEvents: loading ? 'none' : 'auto', opacity: loading ? 0.5 : 1 }}
              >
                {emoji}
              </button>
            ))}
          </div>
          <button 
            className="close-picker"
            onClick={() => !loading && setShowEmojiPicker(false)}
            disabled={loading}
          >
            Close
          </button>
        </div>
      )}
    </div>
  );
}

export default ReactionsDisplay;
