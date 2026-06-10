import React, { useState, useEffect, useContext } from 'react';
import API from '../services/api';
import { AuthContext } from '../context/AuthContext';
import { X, Trash2, Calendar, MessageSquare, Send } from 'lucide-react';

const TaskModal = ({ task, members, onClose, onUpdate, onDelete }) => {
  const { userInfo } = useContext(AuthContext);

  // Form states
  const [title, setTitle] = useState(task.title || '');
  const [description, setDescription] = useState(task.description || '');
  const [priority, setPriority] = useState(task.priority || 'medium');
  const [status, setStatus] = useState(task.status || 'todo');
  const [assignedTo, setAssignedTo] = useState(task.assignedTo?._id || '');
  const [dueDate, setDueDate] = useState(task.dueDate ? new Date(task.dueDate).toISOString().split('T')[0] : '');

  // Comment states
  const [comments, setComments] = useState(task.comments || []);
  const [commentText, setCommentText] = useState('');
  const [commentLoading, setCommentLoading] = useState(false);

  const [saving, setSaving] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        title,
        description,
        priority,
        status,
        assignedTo: assignedTo || null,
        dueDate: dueDate || null,
      };

      const { data } = await API.put(`/api/tasks/${task._id}`, payload);
      onUpdate(data);
      setSaving(false);
    } catch (err) {
      alert('Error updating task');
      setSaving(false);
    }
  };

  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    setCommentLoading(true);

    try {
      const { data } = await API.post(`/api/tasks/${task._id}/comments`, { text: commentText });
      setComments((prev) => [...prev, data]);
      setCommentText('');
      setCommentLoading(false);
      onUpdate({ ...task, comments: [...comments, data] }); // Sync parent board state
    } catch (err) {
      alert('Failed to post comment');
      setCommentLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
      <div className="bg-white w-full max-w-2xl rounded-xl shadow-xl overflow-hidden border border-slate-200 grid grid-cols-1 md:grid-cols-5 h-[90vh] md:h-auto max-h-[90vh]">
        {/* Left: Task Form Parameters (3/5 cols) */}
        <form onSubmit={handleSave} className="md:col-span-3 p-6 flex flex-col justify-between overflow-y-auto border-r border-slate-100">
          <div className="space-y-4">
            <div className="flex justify-between items-center pb-2 border-b border-slate-100">
              <h3 className="font-bold text-slate-800">Task Details</h3>
              <button type="button" onClick={() => onDelete(task._id)} className="text-slate-400 hover:text-red-500" title="Delete Task">
                <Trash2 className="h-4.5 w-4.5" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Title</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-md p-2 text-sm font-semibold focus:outline-none focus:ring-1 focus:ring-indigo-400"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Description</label>
              <textarea
                rows="3"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-md p-2 text-sm focus:outline-none focus:ring-1 focus:ring-indigo-400"
              ></textarea>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Priority</label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-md p-2 text-sm focus:outline-none focus:ring-1 focus:ring-indigo-400"
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Status</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-md p-2 text-sm focus:outline-none focus:ring-1 focus:ring-indigo-400"
                >
                  <option value="todo">To Do</option>
                  <option value="in_progress">In Progress</option>
                  <option value="review">In Review</option>
                  <option value="done">Completed</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Assigned To</label>
                <select
                  value={assignedTo}
                  onChange={(e) => setAssignedTo(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-md p-2 text-sm focus:outline-none focus:ring-1 focus:ring-indigo-400"
                >
                  <option value="">Unassigned</option>
                  {members.map((member) => (
                    <option key={member._id} value={member._id}>
                      {member.username}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Due Date</label>
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-md p-2 text-sm focus:outline-none focus:ring-1 focus:ring-indigo-400"
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end space-x-2 pt-4 border-t border-slate-100 mt-6">
            <button
              type="button"
              onClick={onClose}
              className="bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold py-2 px-4 rounded text-xs uppercase"
            >
              Close
            </button>
            <button
              type="submit"
              disabled={saving}
              className="bg-slate-900 hover:bg-indigo-600 text-white font-bold py-2 px-4 rounded text-xs uppercase"
            >
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>

        {/* Right: Comments Feed (2/5 cols) */}
        <div className="md:col-span-2 p-6 bg-slate-50 flex flex-col justify-between overflow-y-auto max-h-[90vh]">
          <div>
            <div className="flex justify-between items-center pb-2 border-b border-slate-200 mb-4">
              <h3 className="font-bold text-slate-800 flex items-center space-x-2">
                <MessageSquare className="h-4.5 w-4.5 text-indigo-500" />
                <span>Comments</span>
              </h3>
              <button onClick={onClose} className="text-slate-400 hover:text-slate-600 block md:hidden">
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Comments list feed */}
            <div className="space-y-3 max-h-[40vh] overflow-y-auto pr-1">
              {comments.length === 0 ? (
                <p className="text-slate-400 text-xxs text-center py-6">No discussions yet. Type below to start!</p>
              ) : (
                comments.map((comment) => (
                  <div key={comment._id} className="bg-white p-2.5 rounded-lg border border-slate-200 shadow-xxs">
                    <div className="flex justify-between text-xxs text-slate-400 mb-1">
                      <span className="font-bold text-slate-700">@{comment.username}</span>
                      <span>{new Date(comment.createdAt).toLocaleDateString()}</span>
                    </div>
                    <p className="text-slate-600 text-xs leading-relaxed">{comment.text}</p>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Comment composer */}
          <form onSubmit={handleCommentSubmit} className="flex gap-2 items-center border-t border-slate-200 pt-4 mt-6">
            <input
              type="text"
              placeholder="Add comment..."
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              className="flex-1 bg-white border border-slate-200 rounded-md py-1.5 px-3 text-xs focus:outline-none focus:ring-1 focus:ring-indigo-400"
            />
            <button
              type="submit"
              disabled={commentLoading}
              className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-md p-1.5 flex items-center justify-center"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default TaskModal;
