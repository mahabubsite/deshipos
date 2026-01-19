import React, { useState, useEffect } from 'react';
import { Task, Branch } from '../types';
import { Plus, CheckCircle, Clock, MoreVertical, Trash2 } from 'lucide-react';
import { collection, onSnapshot, addDoc, updateDoc, deleteDoc, doc, Timestamp, query, where } from 'firebase/firestore';
import { db } from '../firebase';

interface TaskBoardProps {
    selectedBranch: Branch | null;
}

const TaskBoard: React.FC<TaskBoardProps> = ({ selectedBranch }) => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [newTask, setNewTask] = useState('');

  useEffect(() => {
    if (!selectedBranch) return;
    const q = query(collection(db, 'tasks'), where('branchId', '==', selectedBranch.id));
    const unsubscribe = onSnapshot(q, (snapshot) => {
        const fetchedTasks = snapshot.docs.map(doc => {
            const data = doc.data();
            return {
                ...data,
                id: doc.id,
                dueDate: data.dueDate?.toDate() || new Date()
            } as Task;
        });
        setTasks(fetchedTasks);
    });
    return () => unsubscribe();
  }, [selectedBranch]);

  const addTask = async () => {
    if (!newTask || !selectedBranch) return;
    try {
        await addDoc(collection(db, 'tasks'), {
            title: newTask,
            status: 'todo',
            dueDate: Timestamp.now(),
            branchId: selectedBranch.id
        });
        setNewTask('');
    } catch (e) {
        console.error("Error adding task", e);
    }
  };

  const updateStatus = async (id: string, status: Task['status']) => {
    try {
        await updateDoc(doc(db, 'tasks', id), { status });
    } catch (e) {
        console.error("Error updating task", e);
    }
  };
  
  const deleteTask = async (id: string) => {
      if (confirm('Delete this task?')) {
          try {
             await deleteDoc(doc(db, 'tasks', id));
          } catch (e) {
             console.error("Error deleting task", e);
          }
      }
  }

  return (
    <div className="p-6 lg:p-8 w-full max-w-7xl mx-auto h-full flex flex-col">
       <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-800">Staff Tasks</h2>
          <div className="flex gap-2">
             <input 
               type="text" 
               value={newTask} 
               onChange={e => setNewTask(e.target.value)}
               placeholder="New task..."
               className="px-4 py-2 rounded-lg border border-gray-200 focus:outline-none focus:border-blue-500"
               onKeyDown={e => e.key === 'Enter' && addTask()}
             />
             <button onClick={addTask} className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">
                <Plus size={20} />
             </button>
          </div>
       </div>

       <div className="grid grid-cols-1 md:grid-cols-3 gap-6 flex-1 overflow-auto">
          {/* Todo Column */}
          <TaskColumn title="To Do" color="bg-gray-100" count={tasks.filter(t => t.status === 'todo').length}>
             {tasks.filter(t => t.status === 'todo').map(task => (
                <TaskCard key={task.id} task={task} onNext={() => updateStatus(task.id, 'in-progress')} onDelete={() => deleteTask(task.id)} />
             ))}
          </TaskColumn>

          {/* In Progress Column */}
          <TaskColumn title="In Progress" color="bg-blue-50" count={tasks.filter(t => t.status === 'in-progress').length}>
             {tasks.filter(t => t.status === 'in-progress').map(task => (
                <TaskCard key={task.id} task={task} onNext={() => updateStatus(task.id, 'done')} onDelete={() => deleteTask(task.id)} />
             ))}
          </TaskColumn>

          {/* Done Column */}
          <TaskColumn title="Done" color="bg-green-50" count={tasks.filter(t => t.status === 'done').length}>
             {tasks.filter(t => t.status === 'done').map(task => (
                <TaskCard key={task.id} task={task} isDone onDelete={() => deleteTask(task.id)} />
             ))}
          </TaskColumn>
       </div>
    </div>
  );
};

const TaskColumn = ({ title, color, children, count }: any) => (
  <div className={`rounded-2xl p-4 ${color} flex flex-col h-full min-h-[400px]`}>
     <div className="flex justify-between items-center mb-4 px-2">
        <h3 className="font-bold text-gray-700">{title}</h3>
        <span className="bg-white px-2 py-0.5 rounded-full text-xs font-bold text-gray-500">{count}</span>
     </div>
     <div className="space-y-3">
        {children}
     </div>
  </div>
);

const TaskCard = ({ task, onNext, onDelete, isDone }: any) => (
   <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 group">
      <div className="flex justify-between items-start mb-2">
         <p className={`font-medium text-gray-800 ${isDone ? 'line-through text-gray-400' : ''}`}>{task.title}</p>
         <button onClick={onDelete} className="text-gray-300 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"><Trash2 size={14}/></button>
      </div>
      <div className="flex justify-between items-center mt-3">
         <div className="flex items-center gap-1 text-xs text-gray-400">
            <Clock size={12} />
            <span>Today</span>
         </div>
         {!isDone && (
            <button onClick={onNext} className="p-1 rounded-full bg-gray-50 hover:bg-blue-100 text-gray-400 hover:text-blue-600 transition-colors">
               <CheckCircle size={16} />
            </button>
         )}
      </div>
   </div>
);

export default TaskBoard;