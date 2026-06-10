import React from 'react';
import { Calendar, MessageSquare, AlertCircle } from 'lucide-react';

const TaskCard = ({ task, onClick }) => {
  const priorityColors = {
    low: 'bg-green-50 text-green-700 border-green-200',
    medium: 'bg-amber-50 text-amber-700 border-amber-200',
    high: 'bg-red-50 text-red-700 border-red-200',
  };

  const handleDragStart = (e) => {
    e.dataTransfer.setData('taskId', task._id);
    e.dataTransfer.effectAllowed = 'move';
  };

  return (
    <div
      draggable
      onDragStart={handleDragStart}
      onClick={onClick}
      className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs hover:shadow-md cursor-grab active:cursor-grabbing transition-all select-none space-y-3"
    >
      <div className="flex justify-between items-start">
        <span className={`text-xxs font-semibold uppercase tracking-wider px-2 py-0.5 border rounded-full ${priorityColors[task.priority]}`}>
          {task.priority}
        </span>
      </div>

      <h4 className="text-sm font-semibold text-slate-800 line-clamp-1">{task.title}</h4>
      <p className="text-slate-500 text-xs line-clamp-2 leading-relaxed">{task.description || 'No description provided.'}</p>

      <div className="flex justify-between items-center pt-2 border-t border-slate-100 text-slate-400">
        <div className="flex items-center space-x-3 text-xxs font-medium">
          {task.dueDate && (
            <span className="flex items-center space-x-1">
              <Calendar className="h-3.5 w-3.5" />
              <span>{new Date(task.dueDate).toLocaleDateString()}</span>
            </span>
          )}

          {task.comments?.length > 0 && (
            <span className="flex items-center space-x-1">
              <MessageSquare className="h-3.5 w-3.5" />
              <span>{task.comments.length}</span>
            </span>
          )}
        </div>

        {task.assignedTo && (
          <img
            src={task.assignedTo.avatar}
            alt={task.assignedTo.username}
            title={`Assigned to ${task.assignedTo.username}`}
            className="w-5.5 h-5.5 rounded-full object-cover border border-slate-100 ring-2 ring-indigo-50/50"
          />
        )}
      </div>
    </div>
  );
};

export default TaskCard;
