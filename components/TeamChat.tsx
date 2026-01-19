import React, { useState, useEffect, useRef } from 'react';
import { Send, MessageSquare, MapPin, User, AlertCircle } from 'lucide-react';
import { ChatMessage, Branch } from '../types';
import { rtdb } from '../firebase';
import { ref, push, onValue, query as rtdbQuery, limitToLast } from 'firebase/database';
import { auth } from '../firebase';

interface TeamChatProps {
  currentBranch: Branch | null;
  userEmail: string;
}

const TeamChat: React.FC<TeamChatProps> = ({ currentBranch, userEmail }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Reference to 'chats' node in Realtime Database
    const chatsRef = rtdbQuery(ref(rtdb, 'chats'), limitToLast(100));

    const unsubscribe = onValue(chatsRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const loadedMessages = Object.entries(data).map(([key, value]: [string, any]) => ({
          id: key,
          ...value,
          timestamp: new Date(value.timestamp) // Convert timestamp to Date object
        }));
        setMessages(loadedMessages);
      } else {
        setMessages([]);
      }
      setLoading(false);
      setError(null);
    }, (err) => {
        console.error("RTDB Error:", err);
        setLoading(false);
        if (err.message.includes("permission_denied")) {
            setError("Database access denied. Please set Firebase Realtime Database rules to 'read: true, write: true' in the console for development.");
        } else {
            setError("Connection error: " + err.message);
        }
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    if (!newMessage.trim() || !auth.currentUser) return;

    try {
      const chatsRef = ref(rtdb, 'chats');
      await push(chatsRef, {
        text: newMessage,
        senderId: auth.currentUser.uid,
        senderEmail: userEmail,
        senderName: auth.currentUser.displayName || userEmail.split('@')[0],
        timestamp: Date.now(), // Store as number for RTDB
        branchName: currentBranch?.name || 'HQ'
      });
      setNewMessage('');
      setError(null);
    } catch (e: any) {
      console.error("Error sending message", e);
      if (e.message.includes("permission_denied") || e.code === "PERMISSION_DENIED") {
          setError("Message failed: Permission denied. Please update Database Rules.");
      } else {
          setError("Failed to send message.");
      }
    }
  };

  return (
    <div className="flex flex-col h-full bg-white md:rounded-2xl shadow-sm border border-gray-100 overflow-hidden mx-auto max-w-7xl m-0 md:m-6 lg:m-8">
      {/* Chat Header */}
      <div className="p-4 border-b border-gray-100 flex items-center justify-between bg-white shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-purple-100 rounded-xl flex items-center justify-center text-purple-600">
             <MessageSquare size={20} />
          </div>
          <div>
             <h2 className="font-bold text-gray-800 text-lg">Team Chat</h2>
             <p className="text-xs text-gray-500">Real-time communication channel</p>
          </div>
        </div>
        <div className="hidden md:flex items-center gap-2 bg-gray-50 px-3 py-1.5 rounded-lg border border-gray-100">
           <div className={`w-2 h-2 rounded-full ${error ? 'bg-red-500' : 'bg-green-500 animate-pulse'}`}></div>
           <span className="text-xs font-medium text-gray-600">{error ? 'Offline' : 'Online'}</span>
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6 bg-gray-50/50">
         {error && (
             <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl flex items-start gap-3 mb-4">
                 <AlertCircle size={20} className="shrink-0 mt-0.5" />
                 <div>
                     <h3 className="font-bold text-sm">Connection Error</h3>
                     <p className="text-xs mt-1">{error}</p>
                 </div>
             </div>
         )}

         {loading ? (
             <div className="flex items-center justify-center h-full">
                 <div className="w-6 h-6 border-2 border-purple-600 border-t-transparent rounded-full animate-spin"></div>
             </div>
         ) : messages.length === 0 && !error ? (
             <div className="flex flex-col items-center justify-center h-full text-gray-400 opacity-60">
                 <MessageSquare size={48} strokeWidth={1} />
                 <p className="mt-2 text-sm">No messages yet. Start the conversation!</p>
             </div>
         ) : (
             messages.map((msg) => {
                const isMe = msg.senderEmail === userEmail;
                return (
                  <div key={msg.id} className={`flex gap-3 ${isMe ? 'flex-row-reverse' : 'flex-row'}`}>
                    {/* Avatar */}
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 border border-white shadow-sm ${isMe ? 'bg-purple-100 text-purple-600' : 'bg-gray-200 text-gray-500'}`}>
                        <User size={14} />
                    </div>

                    <div className={`flex flex-col ${isMe ? 'items-end' : 'items-start'} max-w-[80%] md:max-w-[60%]`}>
                       <div className="flex items-center gap-2 mb-1">
                          <span className="text-xs font-bold text-gray-700">{isMe ? 'You' : msg.senderName}</span>
                          <span className="text-[10px] text-gray-400">{msg.timestamp.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                       </div>
                       
                       <div className={`p-3 md:p-4 rounded-2xl text-sm leading-relaxed shadow-sm relative group ${
                          isMe
                            ? 'bg-purple-600 text-white rounded-tr-none' 
                            : 'bg-white text-gray-800 border border-gray-100 rounded-tl-none'
                        }`}>
                          {msg.text}
                          {msg.branchName && (
                              <div className={`absolute -bottom-5 ${isMe ? 'right-0' : 'left-0'} opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1 text-[10px] text-gray-400 whitespace-nowrap`}>
                                  <MapPin size={8} /> {msg.branchName}
                              </div>
                          )}
                       </div>
                    </div>
                  </div>
                );
             })
         )}
         <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-4 md:p-6 bg-white border-t border-gray-100 shrink-0">
         <div className="flex gap-2 max-w-4xl mx-auto">
             <input
               type="text"
               value={newMessage}
               onChange={(e) => setNewMessage(e.target.value)}
               onKeyDown={(e) => e.key === 'Enter' && handleSend()}
               placeholder="Type your message..."
               disabled={!!error}
               className="flex-1 bg-gray-50 border border-gray-200 text-gray-800 placeholder-gray-400 rounded-xl px-4 py-3 focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-100 transition-all disabled:opacity-50"
             />
             <button 
                 onClick={handleSend}
                 disabled={!newMessage.trim() || !!error}
                 className="bg-purple-600 text-white p-3 rounded-xl hover:bg-purple-700 disabled:bg-gray-200 disabled:text-gray-400 disabled:cursor-not-allowed transition-all shadow-lg shadow-purple-200"
             >
                 <Send size={20} />
             </button>
         </div>
      </div>
    </div>
  );
};

export default TeamChat;