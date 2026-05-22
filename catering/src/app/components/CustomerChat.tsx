import { Send, Search } from 'lucide-react';
import { useState, useEffect, useRef, useCallback } from 'react';
import { adminFetch } from '../../lib/adminApi';

type ChatSummary = {
  customerId: string;
  name: string;
  lastMessage: string;
  time: string;
  avatar: string;
};

type ChatMessage = {
  id: string;
  sender: string;
  message: string;
  createdAt: string;
};

function initials(name: string) {
  return name
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

function formatTime(iso: string) {
  const d = new Date(iso);
  return d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
}

export function CustomerChat() {
  const [chatList, setChatList] = useState<ChatSummary[]>([]);
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [message, setMessage] = useState('');
  const [search, setSearch] = useState('');
  const [loadingChats, setLoadingChats] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [error, setError] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const fetchChats = useCallback(async () => {
    setLoadingChats(true);
    setError('');
    try {
      const data = await adminFetch('/chats');
      const list: ChatSummary[] = (data.data || []).map((c: ChatSummary) => ({
        ...c,
        avatar: c.avatar || initials(c.name),
        time: c.time ? formatTime(c.time) : '',
      }));
      setChatList(list);
      setSelectedCustomerId((prev) => prev ?? list[0]?.customerId ?? null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat chat');
    } finally {
      setLoadingChats(false);
    }
  }, []);

  const fetchMessages = useCallback(async (customerId: string) => {
    setLoadingMessages(true);
    try {
      const data = await adminFetch(`/chats/${customerId}/messages`);
      setMessages(data.data || []);
    } catch (err) {
      console.error(err);
      setMessages([]);
    } finally {
      setLoadingMessages(false);
    }
  }, []);

  useEffect(() => {
    fetchChats();
  }, [fetchChats]);

  useEffect(() => {
    if (selectedCustomerId) {
      fetchMessages(selectedCustomerId);
    }
  }, [selectedCustomerId, fetchMessages]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const selectedChat = chatList.find((c) => c.customerId === selectedCustomerId);

  const filteredChats = chatList.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.lastMessage.toLowerCase().includes(search.toLowerCase())
  );

  const handleSendMessage = async () => {
    if (!message.trim() || !selectedCustomerId) return;
    try {
      await adminFetch(`/chats/${selectedCustomerId}/messages`, {
        method: 'POST',
        body: JSON.stringify({ sender: 'admin', message: message.trim() }),
      });
      setMessage('');
      await fetchMessages(selectedCustomerId);
      await fetchChats();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden h-[600px] flex">
      <div className="w-80 border-r border-gray-100 flex flex-col">
        <div className="px-4 py-4 border-b border-gray-100">
          <h3 className="text-lg font-semibold text-gray-900 mb-3">Chat Pelanggan</h3>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari pelanggan..."
              className="w-full pl-10 pr-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#2D5F3F]"
            />
          </div>
        </div>
        <div className="flex-1 overflow-y-auto">
          {loadingChats && (
            <p className="p-4 text-sm text-gray-500">Memuat daftar chat...</p>
          )}
          {error && <p className="p-4 text-sm text-red-600">{error}</p>}
          {!loadingChats && filteredChats.length === 0 && (
            <p className="p-4 text-sm text-gray-500">Belum ada percakapan.</p>
          )}
          {filteredChats.map((chat) => (
            <button
              key={chat.customerId}
              type="button"
              onClick={() => setSelectedCustomerId(chat.customerId)}
              className={`w-full px-4 py-3 border-b border-gray-100 hover:bg-gray-50 text-left ${
                selectedCustomerId === chat.customerId ? 'bg-[#2D5F3F]/5' : ''
              }`}
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#2D5F3F] text-white flex items-center justify-center font-medium text-sm">
                  {chat.avatar}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-medium text-gray-900 text-sm">{chat.name}</span>
                    <span className="text-xs text-gray-500">{chat.time}</span>
                  </div>
                  <p className="text-sm text-gray-600 truncate">{chat.lastMessage}</p>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 flex flex-col">
        {selectedChat ? (
          <>
            <div className="px-6 py-4 border-b border-gray-100">
              <h4 className="font-semibold text-gray-900">{selectedChat.name}</h4>
            </div>
            <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
              {loadingMessages && (
                <p className="text-sm text-gray-500 text-center">Memuat pesan...</p>
              )}
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${msg.sender === 'admin' ? 'justify-end' : 'justify-start'}`}
                >
                  <div>
                    <div
                      className={`px-4 py-2 rounded-lg text-sm ${
                        msg.sender === 'admin'
                          ? 'bg-[#2D5F3F] text-white'
                          : 'bg-gray-100 text-gray-900'
                      }`}
                    >
                      {msg.message}
                    </div>
                    <p className="text-xs text-gray-500 mt-1 px-1">
                      {formatTime(msg.createdAt)}
                    </p>
                  </div>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>
            <div className="px-6 py-4 border-t border-gray-100">
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                  placeholder="Ketik pesan..."
                  className="flex-1 px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2D5F3F]"
                />
                <button
                  type="button"
                  onClick={handleSendMessage}
                  className="p-2 bg-[#2D5F3F] hover:bg-[#234A32] text-white rounded-lg"
                >
                  <Send className="w-5 h-5" />
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-gray-500 text-sm">
            Pilih pelanggan untuk memulai chat
          </div>
        )}
      </div>
    </div>
  );
}
