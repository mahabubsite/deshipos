import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Plus, X } from 'lucide-react';
import { collection, onSnapshot, addDoc, query, orderBy, Timestamp, where } from 'firebase/firestore';
import { db } from '../firebase';
import { CalendarEvent, Branch } from '../types';

interface CalendarViewProps {
    selectedBranch: Branch | null;
}

const CalendarView: React.FC<CalendarViewProps> = ({ selectedBranch }) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [newEventTitle, setNewEventTitle] = useState('');
  const [newEventType, setNewEventType] = useState<'inventory'|'meeting'|'other'>('other');

  useEffect(() => {
     if (!selectedBranch) return;
     // NOTE: Removed orderBy server-side to prevent "requires index" error. Sorting client-side.
     const q = query(
         collection(db, 'calendar_events'), 
         where('branchId', '==', selectedBranch.id)
     );
     const unsubscribe = onSnapshot(q, (snapshot) => {
         const evts = snapshot.docs.map(doc => ({
             id: doc.id,
             ...doc.data(),
             date: doc.data().date.toDate()
         })) as CalendarEvent[];
         
         // Sort by date asc client-side
         evts.sort((a, b) => a.date.getTime() - b.date.getTime());

         setEvents(evts);
     });
     return () => unsubscribe();
  }, [selectedBranch]);

  const handleAddEvent = async () => {
      if (!selectedDate || !newEventTitle || !selectedBranch) return;
      try {
          await addDoc(collection(db, 'calendar_events'), {
              title: newEventTitle,
              date: Timestamp.fromDate(selectedDate),
              type: newEventType,
              branchId: selectedBranch.id
          });
          setNewEventTitle('');
          setSelectedDate(null);
      } catch (e) {
          alert('Failed to add event');
      }
  };

  const getDaysInMonth = (date: Date) => {
      const year = date.getFullYear();
      const month = date.getMonth();
      const firstDay = new Date(year, month, 1);
      const lastDay = new Date(year, month + 1, 0);
      const days = [];
      
      // Padding for empty days at start
      for (let i = 0; i < firstDay.getDay(); i++) {
          days.push(null);
      }
      
      for (let i = 1; i <= lastDay.getDate(); i++) {
          days.push(new Date(year, month, i));
      }
      
      return days;
  };

  const changeMonth = (offset: number) => {
      setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + offset, 1));
  };

  const calendarDays = getDaysInMonth(currentDate);

  return (
    <div className="p-6 lg:p-8 w-full max-w-7xl mx-auto">
       <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-800">Schedule</h2>
          <div className="flex items-center gap-4 bg-white px-4 py-2 rounded-xl shadow-sm border border-gray-100">
             <button onClick={() => changeMonth(-1)} className="p-1 hover:bg-gray-100 rounded-lg"><ChevronLeft size={20}/></button>
             <span className="font-bold text-gray-700 w-32 text-center">{currentDate.toLocaleString('default', { month: 'long', year: 'numeric' })}</span>
             <button onClick={() => changeMonth(1)} className="p-1 hover:bg-gray-100 rounded-lg"><ChevronRight size={20}/></button>
          </div>
       </div>

       <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6">
          <div className="grid grid-cols-7 mb-4">
             {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => <div key={d} className="text-center font-semibold text-gray-400 text-sm uppercase">{d}</div>)}
          </div>
          <div className="grid grid-cols-7 gap-4">
             {calendarDays.map((date, idx) => {
                 if (!date) return <div key={idx} className="min-h-[100px]"></div>;

                 const isToday = date.toDateString() === new Date().toDateString();
                 const dayEvents = events.filter(e => e.date.toDateString() === date.toDateString());

                 return (
                     <div 
                        key={idx} 
                        onClick={() => setSelectedDate(date)}
                        className={`min-h-[100px] border rounded-xl p-3 relative cursor-pointer transition-colors ${isToday ? 'border-blue-500 bg-blue-50/20' : 'border-gray-100 hover:border-blue-200'}`}
                     >
                        <span className={`text-sm font-bold ${isToday ? 'text-blue-600' : 'text-gray-700'}`}>{date.getDate()}</span>
                        {dayEvents.map(evt => (
                            <div key={evt.id} className={`mt-1 text-[10px] px-2 py-1 rounded font-medium truncate 
                                ${evt.type === 'meeting' ? 'bg-purple-100 text-purple-700' : 
                                  evt.type === 'inventory' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}`}>
                               {evt.title}
                            </div>
                        ))}
                     </div>
                 );
             })}
          </div>
       </div>

       {/* Add Event Modal */}
       {selectedDate && (
           <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm p-4">
               <div className="bg-white rounded-2xl p-6 w-full max-w-sm shadow-xl">
                   <div className="flex justify-between items-center mb-4">
                       <h3 className="font-bold text-gray-800">Add Event for {selectedDate.toLocaleDateString()}</h3>
                       <button onClick={() => setSelectedDate(null)}><X size={20} className="text-gray-400"/></button>
                   </div>
                   <input 
                      type="text" 
                      placeholder="Event Title" 
                      value={newEventTitle} 
                      onChange={e => setNewEventTitle(e.target.value)}
                      className="w-full p-3 border border-gray-200 rounded-xl mb-3 focus:outline-none focus:border-blue-500"
                   />
                   <select 
                      value={newEventType} 
                      onChange={e => setNewEventType(e.target.value as any)}
                      className="w-full p-3 border border-gray-200 rounded-xl mb-4 bg-white"
                   >
                       <option value="other">General</option>
                       <option value="meeting">Meeting</option>
                       <option value="inventory">Inventory</option>
                   </select>
                   <button onClick={handleAddEvent} className="w-full py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700">Add Note</button>
               </div>
           </div>
       )}
    </div>
  );
};

export default CalendarView;