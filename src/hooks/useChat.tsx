import React, { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';
import { toast } from 'sonner';

export interface ChatMessage {
  id: string;
  inquiry_id: string;
  sender_id: string;
  message: string;
  created_at: string;
  read_by_recipient: boolean;
}

export interface ChatParticipant {
  id: string;
  name: string;
  avatar_url?: string;
}

export function useChat(inquiryId: string) {
  const { user } = useAuth();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [participants, setParticipants] = useState<ChatParticipant[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSending, setIsSending] = useState(false);

  const fetchMessages = async () => {
    if (!user || !inquiryId) return;

    try {
      setIsLoading(true);
      const { data, error } = await supabase
        .from('chat_messages')
        .select('*')
        .eq('inquiry_id', inquiryId)
        .order('created_at', { ascending: true });

      if (error) throw error;

      setMessages(data || []);
    } catch (error: any) {
      console.error('Error fetching chat messages:', error);
      toast.error('Failed to load chat messages');
    } finally {
      setIsLoading(false);
    }
  };

  const fetchParticipants = async () => {
    if (!user || !inquiryId) return;

    try {
      // Get inquiry details to find participants
      const { data: inquiry, error: inquiryError } = await supabase
        .from('inquiries')
        .select(`
          customer_id,
          listing_id,
          listings!inner(owner_id)
        `)
        .eq('id', inquiryId)
        .single();

      if (inquiryError) throw inquiryError;

      // Get participant profiles
      const participantIds = [inquiry.customer_id, inquiry.listings.owner_id];
      const { data: profiles, error: profilesError } = await supabase
        .from('profiles')
        .select('user_id, name, avatar_url')
        .in('user_id', participantIds);

      if (profilesError) throw profilesError;

      setParticipants(
        profiles?.map(p => ({
          id: p.user_id,
          name: p.name || 'Unknown User',
          avatar_url: p.avatar_url
        })) || []
      );
    } catch (error: any) {
      console.error('Error fetching participants:', error);
    }
  };

  const sendMessage = async (message: string) => {
    if (!user || !inquiryId || !message.trim()) return;

    try {
      setIsSending(true);
      const { error } = await supabase
        .from('chat_messages')
        .insert({
          inquiry_id: inquiryId,
          sender_id: user.id,
          message: message.trim()
        });

      if (error) throw error;

      // Message will be added via real-time subscription
    } catch (error: any) {
      console.error('Error sending message:', error);
      toast.error('Failed to send message');
    } finally {
      setIsSending(false);
    }
  };

  const markMessagesAsRead = async () => {
    if (!user || !inquiryId) return;

    try {
      const { error } = await supabase
        .from('chat_messages')
        .update({ read_by_recipient: true })
        .eq('inquiry_id', inquiryId)
        .neq('sender_id', user.id)
        .eq('read_by_recipient', false);

      if (error) throw error;
    } catch (error: any) {
      console.error('Error marking messages as read:', error);
    }
  };

  useEffect(() => {
    if (inquiryId) {
      fetchMessages();
      fetchParticipants();
    }
  }, [inquiryId, user]);

  // Real-time subscription for chat messages
  useEffect(() => {
    if (!user || !inquiryId) return;

    const channel = supabase
      .channel(`chat-${inquiryId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'chat_messages',
          filter: `inquiry_id=eq.${inquiryId}`
        },
        (payload) => {
          if (payload.eventType === 'INSERT') {
            const newMessage = payload.new as ChatMessage;
            setMessages(prev => [...prev, newMessage]);
            
            // Show notification if message is from someone else
            if (newMessage.sender_id !== user.id) {
              const sender = participants.find(p => p.id === newMessage.sender_id);
              toast(`New message from ${sender?.name || 'Unknown'}`, {
                description: newMessage.message.substring(0, 100) + '...'
              });
            }
          } else if (payload.eventType === 'UPDATE') {
            const updatedMessage = payload.new as ChatMessage;
            setMessages(prev => 
              prev.map(m => 
                m.id === updatedMessage.id ? updatedMessage : m
              )
            );
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, inquiryId, participants]);

  return {
    messages,
    participants,
    isLoading,
    isSending,
    sendMessage,
    markMessagesAsRead,
    refetch: fetchMessages
  };
}