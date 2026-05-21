import { Send, Paperclip, Search, MoreVertical } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';

export function CustomerChat() {
  const [selectedChat, setSelectedChat] = useState(0);
  const [message, setMessage] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [isTyping, setIsTyping] = useState(false);

  const chats = [
    {
      id: 1,
      name: 'Budi Santoso',
      lastMessage: 'Apakah bisa tambah menu vegetarian?',
      time: '10:30',
      unread: 2,
      avatar: 'BS'
    },
    {
      id: 2,
      name: 'Siti Rahayu',
      lastMessage: 'Terima kasih untuk konfirmasinya',
      time: '09:15',
      unread: 0,
      avatar: 'SR'
    },
    {
      id: 3,
      name: 'Ahmad Hidayat',
      lastMessage: 'Berapa lama waktu pengiriman?',
      time: 'Kemarin',
      unread: 1,
      avatar: 'AH'
    }
  ];

  const [messagesList, setMessagesList] = useState([
    {
      id: 1,
      sender: 'customer',
      text: 'Halo, saya ingin menanyakan tentang paket premium',
      time: '10:25'
    },
    {
      id: 2,
      sender: 'admin',
      text: 'Selamat pagi! Tentu, ada yang bisa saya bantu dengan paket premium?',
      time: '10:26'
    },
    {
      id: 3,
      sender: 'customer',
      text: 'Apakah bisa tambah menu vegetarian?',
      time: '10:30'
    }
  ]);

  const [chatList, setChatList] = useState([
    {
      id: 1,
      name: 'Budi Santoso',
      lastMessage: 'Apakah bisa tambah menu vegetarian?',
      time: '10:30',
      unread: 2,
      avatar: 'BS'
    },
    {
      id: 2,
      name: 'Siti Rahayu',
      lastMessage: 'Terima kasih untuk konfirmasinya',
      time: '09:15',
      unread: 0,
      avatar: 'SR'
    },
    {
      id: 3,
      name: 'Ahmad Hidayat',
      lastMessage: 'Berapa lama waktu pengiriman?',
      time: 'Kemarin',
      unread: 1,
      avatar: 'AH'
    }
  ]);

  // Auto scroll to bottom when new message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messagesList]);

  const handleSendMessage = () => {
    if (message.trim()) {
      const currentTime = new Date();
      const timeStr = `${currentTime.getHours()}:${currentTime.getMinutes().toString().padStart(2, '0')}`;

      const newMessage = {
        id: messagesList.length + 1,
        sender: 'admin',
        text: message,
        time: timeStr
      };

      setMessagesList([...messagesList, newMessage]);
      setMessage('');

      // Update chat list
      const updatedChats = [...chatList];
      updatedChats[selectedChat] = {
        ...updatedChats[selectedChat],
        lastMessage: message,
        time: timeStr
      };
      setChatList(updatedChats);

      // Simulate customer typing and responding
      setIsTyping(true);
      setTimeout(() => {
        setIsTyping(false);
        const customerResponse = {
          id: messagesList.length + 2,
          sender: 'customer',
          text: 'Baik, terima kasih atas informasinya!',
          time: `${currentTime.getHours()}:${(currentTime.getMinutes() + 1).toString().padStart(2, '0')}`
        };
        setMessagesList(prev => [...prev, customerResponse]);

        // Update chat list again
        const updatedChats2 = [...chatList];
        updatedChats2[selectedChat] = {
          ...updatedChats2[selectedChat],
          lastMessage: customerResponse.text,
          time: customerResponse.time,
          unread: updatedChats2[selectedChat].unread + 1
        };
        setChatList(updatedChats2);
      }, 2000);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden h-[600px] flex">
      {/* Chat List Sidebar */}
      <div className="w-80 border-r border-gray-100 flex flex-col">
        <div className="px-4 py-4 border-b border-gray-100">
          <h3 className="text-lg font-semibold text-gray-900 mb-3">Chat Pelanggan</h3>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Cari pesan..."
              className="w-full pl-10 pr-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#2D5F3F] focus:border-transparent"
            />
          </div>
        </div>
        <div className="flex-1 overflow-y-auto">
          {chatList.map((chat, index) => (
            <button
              key={chat.id}
              onClick={() => setSelectedChat(index)}
              className={`w-full px-4 py-3 border-b border-gray-100 hover:bg-gray-50 transition-colors text-left ${
                selectedChat === index ? 'bg-[#2D5F3F]/5' : ''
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
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-gray-600 truncate">{chat.lastMessage}</p>
                    {chat.unread > 0 && (
                      <span className="ml-2 bg-[#2D5F3F] text-white text-xs rounded-full w-5 h-5 flex items-center justify-center flex-shrink-0">
                        {chat.unread}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Chat Messages */}
      <div className="flex-1 flex flex-col">
        {/* Chat Header */}
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#2D5F3F] text-white flex items-center justify-center font-medium">
              {chatList[selectedChat].avatar}
            </div>
            <div>
              <h4 className="font-semibold text-gray-900">{chatList[selectedChat].name}</h4>
              <p className="text-sm text-green-500 flex items-center gap-1">
                <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                Online
              </p>
            </div>
          </div>
          <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
            <MoreVertical className="w-5 h-5 text-gray-600" />
          </button>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
          {messagesList.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.sender === 'admin' ? 'justify-end' : 'justify-start'}`}
            >
              <div className={`max-w-md ${msg.sender === 'admin' ? 'order-2' : 'order-1'}`}>
                <div
                  className={`px-4 py-2 rounded-lg ${
                    msg.sender === 'admin'
                      ? 'bg-[#2D5F3F] text-white'
                      : 'bg-gray-100 text-gray-900'
                  }`}
                >
                  <p className="text-sm">{msg.text}</p>
                </div>
                <p className="text-xs text-gray-500 mt-1 px-1">{msg.time}</p>
              </div>
            </div>
          ))}
          {isTyping && (
            <div className="flex justify-start">
              <div className="bg-gray-100 text-gray-900 px-4 py-3 rounded-lg">
                <div className="flex gap-1">
                  <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                  <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                  <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Message Input */}
        <div className="px-6 py-4 border-t border-gray-100">
          <div className="flex items-center gap-2">
            <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
              <Paperclip className="w-5 h-5 text-gray-600" />
            </button>
            <input
              type="text"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
              placeholder="Ketik pesan..."
              className="flex-1 px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2D5F3F] focus:border-transparent"
            />
            <button
              onClick={handleSendMessage}
              className="p-2 bg-[#2D5F3F] hover:bg-[#234A32] text-white rounded-lg transition-colors"
            >
              <Send className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
