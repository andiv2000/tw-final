import React, { useState, useEffect, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { messagesAPI, eventsAPI } from '../services/api';
import '../styles/EventChat.css';

function EventChat({ user }) {
  const { id } = useParams();
  const [event, setEvent] = useState(null);
  const [chatMessages, setChatMessages] = useState([]);
  const [qaMessages, setQaMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [messageType, setMessageType] = useState('chat');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [replyingTo, setReplyingTo] = useState(null);
  const [showEmojiPicker, setShowEmojiPicker] = useState(null);
  const [answerText, setAnswerText] = useState({});
  const messagesEndRef = useRef(null);

  const emojis = ['❤️', '😂', '😮', '😢', '😡', '🔥', '👏', '🎉', '🤔', '✨', '😎', '🎈'];

  useEffect(() => {
    fetchEventAndMessages();
    // Refresh messages every 3 seconds
    const interval = setInterval(fetchMessages, 3000);
    return () => clearInterval(interval);
  }, [id]);

  useEffect(() => {
    scrollToBottom();
  }, [chatMessages, qaMessages]);

  const fetchEventAndMessages = async () => {
    try {
      const eventResponse = await eventsAPI.getById(id);
      setEvent(eventResponse.data);
      await fetchMessages();
    } catch (error) {
      console.error('Error fetching event:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchMessages = async () => {
    try {
      const chatResponse = await messagesAPI.getEventMessages(id, { message_type: 'chat' });
      setChatMessages(chatResponse.data.messages);

      const qaResponse = await messagesAPI.getEventMessages(id, { message_type: 'qa' });
      setQaMessages(qaResponse.data.messages);
    } catch (error) {
      console.error('Error fetching messages:', error);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    setSending(true);
    try {
      const data = {
        event_id: id,
        content: newMessage,
        message_type: messageType,
      };
      if (replyingTo) {
        data.reply_to = replyingTo;
      }
      await messagesAPI.send(data);
      setNewMessage('');
      setReplyingTo(null);
      await fetchMessages();
    } catch (error) {
      alert('Error sending message');
    } finally {
      setSending(false);
    }
  };

  const handleReply = (messageId) => {
    setReplyingTo(messageId);
  };

  const handleAnswerQuestion = async (messageId) => {
    if (!answerText[messageId]?.trim()) {
      alert('Please enter an answer');
      return;
    }

    try {
      await messagesAPI.update(messageId, {
        answer_content: answerText[messageId],
      });
      setAnswerText({ ...answerText, [messageId]: '' });
      await fetchMessages();
      alert('Question answered!');
    } catch (error) {
      alert(error.response?.data?.error || 'Error answering question');
    }
  };

  const handleAddEmoji = async (messageId, emoji) => {
    try {
      await messagesAPI.update(messageId, {
        reaction_emoji: emoji,
        reaction_count: 1,
      });
      setShowEmojiPicker(null);
      await fetchMessages();
    } catch (error) {
      console.error('Error adding emoji:', error);
    }
  };

  const handleLikeMessage = async (messageId) => {
    try {
      await messagesAPI.update(messageId, { like: true });
      await fetchMessages();
    } catch (error) {
      console.error('Error liking message:', error);
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const messages = messageType === 'chat' ? chatMessages : qaMessages;

  if (loading) {
    return <div className="loading">Loading event chat...</div>;
  }

  if (!event) {
    return <div className="error">Event not found</div>;
  }

  return (
    <div className="event-chat">
      <div className="chat-header">
        <div className="chat-title">
          <h2>{event.title}</h2>
          <p>Live Communication</p>
        </div>
      </div>

      <div className="chat-container">
        <div className="message-type-switcher">
          <button
            className={`type-btn ${messageType === 'chat' ? 'active' : ''}`}
            onClick={() => setMessageType('chat')}
          >
            💬 Chat ({chatMessages.length})
          </button>
          <button
            className={`type-btn ${messageType === 'qa' ? 'active' : ''}`}
            onClick={() => setMessageType('qa')}
          >
            ❓ Q&A ({qaMessages.length})
          </button>
        </div>

        <div className="messages-area">
          {messages.length > 0 ? (
            <div className="messages-list">
              {messages.map((msg) => (
                <div key={msg.id} className={`message-item ${msg.user_id === user?.id ? 'own' : ''}`}>
                  {/* Reply to display */}
                  {msg.reply_to && (
                    <div className="reply-quote">
                      <p>↳ Reply to {msg.reply_to.sender}</p>
                      <p className="quoted-text">"{msg.reply_to.content}"</p>
                    </div>
                  )}

                  <div className="message-avatar">
                    {msg.sender?.full_name?.charAt(0).toUpperCase() || 'U'}
                  </div>
                  <div className="message-content">
                    <div className="message-header">
                      <strong>{msg.sender?.full_name || 'Unknown User'}</strong>
                      <span className="message-time">
                        {new Date(msg.created_at).toLocaleTimeString()}
                      </span>
                    </div>
                    <p className="message-text">{msg.content}</p>

                    {/* Q&A Answer Display */}
                    {messageType === 'qa' && msg.question_answered && (
                      <div className="qa-answer">
                        <strong>✓ Organizer's Answer:</strong>
                        <p>{msg.answer_content}</p>
                      </div>
                    )}

                    {msg.is_pinned && <span className="pinned-badge">📌 Pinned</span>}

                    {/* Message Actions */}
                    <div className="message-actions">
                      <button className="action-btn" onClick={() => handleLikeMessage(msg.id)}>
                        👍 {msg.like_count}
                      </button>
                      <button className="action-btn" onClick={() => handleReply(msg.id)}>
                        💬 Reply
                      </button>
                      <button
                        className="action-btn"
                        onClick={() => setShowEmojiPicker(showEmojiPicker === msg.id ? null : msg.id)}
                      >
                        😊
                      </button>

                      {/* Q&A Answer Button (Organizer Only) */}
                      {messageType === 'qa' && !msg.question_answered && event?.organizer_id === user?.id && (
                        <div className="qa-answer-form">
                          <textarea
                            placeholder="Type your answer..."
                            value={answerText[msg.id] || ''}
                            onChange={(e) =>
                              setAnswerText({ ...answerText, [msg.id]: e.target.value })
                            }
                            rows="2"
                          />
                          <button
                            className="answer-btn"
                            onClick={() => handleAnswerQuestion(msg.id)}
                          >
                            ✅ Answer
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Emoji Picker */}
                    {showEmojiPicker === msg.id && (
                      <div className="emoji-picker">
                        {emojis.map((emoji) => (
                          <button
                            key={emoji}
                            className="emoji-btn"
                            onClick={() => handleAddEmoji(msg.id, emoji)}
                          >
                            {emoji}
                          </button>
                        ))}
                      </div>
                    )}

                    {msg.reaction_emoji && <span className="reaction-badge">{msg.reaction_emoji}</span>}
                  </div>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>
          ) : (
            <div className="empty-messages">
              <p>
                {messageType === 'chat'
                  ? 'No messages yet. Be the first to say hello! 👋'
                  : 'No questions yet. Ask something! 🤔'}
              </p>
            </div>
          )}
        </div>

        {/* Reply Preview */}
        {replyingTo && (
          <div className="reply-preview">
            <span>Replying to message #{replyingTo}</span>
            <button onClick={() => setReplyingTo(null)}>✕</button>
          </div>
        )}

        <form onSubmit={handleSendMessage} className="message-input">
          <textarea
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder={
              messageType === 'chat'
                ? 'Type your message...'
                : 'Ask a question...'
            }
            rows="2"
            onKeyPress={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSendMessage(e);
              }
            }}
          />
          <button
            type="submit"
            className="send-btn"
            disabled={sending || !newMessage.trim()}
          >
            {sending ? '⏳' : '📤'}
          </button>
        </form>
      </div>
    </div>
  );
}

export default EventChat;
