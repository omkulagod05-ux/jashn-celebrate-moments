import React, { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { useChat } from '@/hooks/useChat';
import { useAuth } from '@/hooks/useAuth';
import { useLanguage } from '@/hooks/useLanguage';
import { Send, MessageCircle } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

interface ChatInterfaceProps {
  inquiryId: string;
  className?: string;
}

export function ChatInterface({ inquiryId, className }: ChatInterfaceProps) {
  const { user } = useAuth();
  const { t } = useLanguage();
  const {
    messages,
    participants,
    isLoading,
    isSending,
    sendMessage,
    markMessagesAsRead
  } = useChat(inquiryId);

  const [newMessage, setNewMessage] = useState('');
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    // Mark messages as read when component mounts or messages change
    if (messages.length > 0) {
      markMessagesAsRead();
    }
  }, [messages.length]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || isSending) return;

    await sendMessage(newMessage);
    setNewMessage('');
  };

  const getParticipantName = (userId: string) => {
    const participant = participants.find(p => p.id === userId);
    return participant?.name || 'Unknown User';
  };

  const getParticipantAvatar = (userId: string) => {
    const participant = participants.find(p => p.id === userId);
    return participant?.avatar_url;
  };

  if (isLoading) {
    return (
      <Card className={className}>
        <CardContent className="p-8 text-center">
          <MessageCircle className="h-12 w-12 mx-auto mb-4 opacity-50" />
          <p className="text-muted-foreground">{t('chat.loading', 'Loading chat...')}</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={className}>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2">
          <MessageCircle className="h-5 w-5" />
          {t('chat.title', 'Chat')}
          <Badge variant="outline" className="ml-auto">
            {participants.length} {t('chat.participants', 'participants')}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0 flex flex-col h-96">
        <ScrollArea className="flex-1 px-4" ref={scrollAreaRef}>
          <div className="space-y-4 py-4">
            {messages.length === 0 ? (
              <div className="text-center text-muted-foreground py-8">
                <MessageCircle className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p>{t('chat.empty', 'No messages yet. Start the conversation!')}</p>
              </div>
            ) : (
              messages.map((message, index) => {
                const isCurrentUser = message.sender_id === user?.id;
                const showAvatar = index === 0 || messages[index - 1].sender_id !== message.sender_id;
                const timeAgo = formatDistanceToNow(new Date(message.created_at), {
                  addSuffix: true
                });

                return (
                  <div
                    key={message.id}
                    className={`flex gap-3 ${isCurrentUser ? 'flex-row-reverse' : ''}`}
                  >
                    <div className="flex-shrink-0">
                      {showAvatar ? (
                        <Avatar className="h-8 w-8">
                          <AvatarImage src={getParticipantAvatar(message.sender_id)} />
                          <AvatarFallback>
                            {getParticipantName(message.sender_id).charAt(0).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                      ) : (
                        <div className="h-8 w-8" />
                      )}
                    </div>
                    <div className={`flex-1 max-w-[80%] ${isCurrentUser ? 'text-right' : ''}`}>
                      {showAvatar && (
                        <div className={`text-xs text-muted-foreground mb-1 ${isCurrentUser ? 'text-right' : ''}`}>
                          {getParticipantName(message.sender_id)}
                        </div>
                      )}
                      <div
                        className={`rounded-lg px-3 py-2 text-sm ${
                          isCurrentUser
                            ? 'bg-primary text-primary-foreground ml-auto'
                            : 'bg-muted'
                        }`}
                      >
                        {message.message}
                      </div>
                      <div className={`text-xs text-muted-foreground mt-1 ${isCurrentUser ? 'text-right' : ''}`}>
                        {timeAgo}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
            <div ref={messagesEndRef} />
          </div>
        </ScrollArea>
        
        <div className="border-t p-4">
          <form onSubmit={handleSubmit} className="flex gap-2">
            <Input
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              placeholder={t('chat.placeholder', 'Type your message...')}
              disabled={isSending}
              className="flex-1"
            />
            <Button 
              type="submit" 
              size="sm" 
              disabled={!newMessage.trim() || isSending}
            >
              <Send className="h-4 w-4" />
            </Button>
          </form>
        </div>
      </CardContent>
    </Card>
  );
}