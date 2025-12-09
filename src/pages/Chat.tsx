import { useState, useEffect, useRef } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Layout } from '../components/Layout';
import api from '../lib/api';
import { getSocket, initializeSocket } from '../lib/socket';
import { useAuthStore } from '../stores/authStore';
import { Send, Users } from 'lucide-react';

export const Chat = () => {
  const [selectedRoom, setSelectedRoom] = useState<string | null>(null);
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState<any[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { token, user } = useAuthStore();

  const { data: rooms } = useQuery({
    queryKey: ['chat-rooms'],
    queryFn: async () => {
      const response = await api.get('/chat/rooms');
      return response.data;
    },
  });

  const { data: messagesData } = useQuery({
    queryKey: ['chat-messages', selectedRoom],
    queryFn: async () => {
      if (!selectedRoom) return null;
      const response = await api.get(`/chat/rooms/${selectedRoom}/messages`);
      return response.data;
    },
    enabled: !!selectedRoom,
  });

  useEffect(() => {
    if (messagesData) {
      setMessages(messagesData.data || []);
    }
  }, [messagesData]);

  useEffect(() => {
    if (!token) return;

    const socket = initializeSocket(token);

    socket.on('message:new', (newMessage: any) => {
      setMessages((prev) => [...prev, newMessage]);
    });

    socket.on('message:edit', (editedMessage: any) => {
      setMessages((prev) =>
        prev.map((msg) => (msg.id === editedMessage.id ? editedMessage : msg))
      );
    });

    socket.on('message:delete', ({ messageId }: any) => {
      setMessages((prev) => prev.filter((msg) => msg.id !== messageId));
    });

    return () => {
      socket.off('message:new');
      socket.off('message:edit');
      socket.off('message:delete');
    };
  }, [token]);

  useEffect(() => {
    if (selectedRoom) {
      const socket = getSocket();
      socket?.emit('join:room', selectedRoom);
    }
  }, [selectedRoom]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim() || !selectedRoom) return;

    const socket = getSocket();
    socket?.emit('message:send', {
      roomId: selectedRoom,
      content: message,
    });

    setMessage('');
  };

  return (
    <Layout>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Chat</h1>
        <p className="text-gray-600 mt-2">Real-time messaging system</p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden" style={{ height: 'calc(100vh - 250px)' }}>
        <div className="flex h-full">
          <div className="w-80 border-r border-gray-200 overflow-y-auto">
            <div className="p-4 border-b border-gray-200">
              <h2 className="text-lg font-bold text-gray-900">Chat Rooms</h2>
            </div>
            <div className="divide-y divide-gray-200">
              {rooms?.map((room: any) => (
                <button
                  key={room.id}
                  onClick={() => setSelectedRoom(room.id)}
                  className={`w-full p-4 text-left hover:bg-gray-50 transition-colors ${
                    selectedRoom === room.id ? 'bg-blue-50' : ''
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="bg-blue-100 p-2 rounded-lg">
                      <Users size={20} className="text-blue-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-medium text-gray-900 truncate">
                        {room.name}
                      </h3>
                      <p className="text-xs text-gray-500">{room.type}</p>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 flex flex-col">
            {selectedRoom ? (
              <>
                <div className="flex-1 overflow-y-auto p-6 space-y-4">
                  {messages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`flex ${
                        msg.userId === user?.id ? 'justify-end' : 'justify-start'
                      }`}
                    >
                      <div
                        className={`max-w-md px-4 py-2 rounded-lg ${
                          msg.userId === user?.id
                            ? 'bg-blue-600 text-white'
                            : 'bg-gray-100 text-gray-900'
                        }`}
                      >
                        {msg.userId !== user?.id && (
                          <p className="text-xs font-medium mb-1 opacity-75">
                            {msg.user?.name}
                          </p>
                        )}
                        <p>{msg.content}</p>
                        <p
                          className={`text-xs mt-1 ${
                            msg.userId === user?.id
                              ? 'text-blue-100'
                              : 'text-gray-500'
                          }`}
                        >
                          {new Date(msg.createdAt).toLocaleTimeString()}
                        </p>
                      </div>
                    </div>
                  ))}
                  <div ref={messagesEndRef} />
                </div>

                <form onSubmit={handleSendMessage} className="p-4 border-t border-gray-200">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Type a message..."
                      className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                    <button
                      type="submit"
                      className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2"
                    >
                      <Send size={20} />
                    </button>
                  </div>
                </form>
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center text-gray-500">
                Select a chat room to start messaging
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
};
