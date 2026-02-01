import { Message as MessageType } from '../types';

interface MessageProps {
  message: MessageType;
  isOwn: boolean;
}

export default function Message({ message, isOwn }: MessageProps) {
  const formatTime = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleDateString();
  };

  return (
    <div className={`message ${isOwn ? 'own-message' : 'other-message'}`}>
      <div className="message-content">
        {message.message_type === 'text' ? (
          <p>{message.content}</p>
        ) : message.message_type === 'image' ? (
          <img src={message.media_url} alt="Shared" className="message-image" />
        ) : (
          <a href={message.media_url} className="message-file">
            📎 File
          </a>
        )}
        <div className="message-footer">
          <span className="message-time">
            {formatTime(message.sent_at)}
          </span>
          {isOwn && (
            <span className="message-status">
              {message.read_at ? '✓✓' : '✓'}
            </span>
          )}
        </div>
      </div>
      <div className="message-date">
        {formatDate(message.sent_at)}
      </div>
    </div>
  );
}
