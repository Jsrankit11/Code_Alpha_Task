import React, { useEffect, useState, useContext } from 'react';
import { useParams, Link } from 'react-router-dom';
import API from '../services/api';
import { AuthContext } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import TaskCard from '../components/TaskCard';
import TaskModal from '../components/TaskModal';
import { ArrowLeft, UserPlus, Plus, Loader, CheckCircle2, ChevronRight, X } from 'lucide-react';

const ProjectBoard = () => {
  const { id } = useParams();
  const { userInfo, usersList, fetchUsersList } = useContext(AuthContext);
  const socket = useSocket();

  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Selected task detail modal state
  const [selectedTask, setSelectedTask] = useState(null);

  // Invite member modal state
  const [isInviteOpen, setIsInviteOpen] = useState(false);
  const [inviteUsername, setInviteUsername] = useState('');
  const [inviteError, setInviteError] = useState('');
  const [inviteSuccess, setInviteSuccess] = useState('');

  // Create task modal/form state
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDesc, setTaskDesc] = useState('');
  const [taskPriority, setTaskPriority] = useState('medium');

  const fetchProjectAndTasks = async () => {
    try {
      const { data: proj } = await API.get(`/api/projects/${id}`);
      setProject(proj);

      const { data: taskList } = await API.get(`/api/tasks/project/${id}`);
      setTasks(taskList);
      setLoading(false);
    } catch (err) {
      setError(err.response?.data?.message || 'Error loading board');
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjectAndTasks();
    fetchUsersList(); // grab directories to search assignees/collaborators
  }, [id]);

  // Bind Socket Room and Event Listeners
  useEffect(() => {
    if (socket && project) {
      // Join project room
      socket.emit('join_project', project._id);

      // Listen for updates from other members
      socket.on('task_changed', ({ type, task }) => {
        if (type === 'create') {
          setTasks((prev) => [...prev, task]);
        } else if (type === 'update') {
          setTasks((prev) => prev.map((t) => (t._id === task._id ? task : t)));
          // Update selected modal too if open
          setSelectedTask((prev) => (prev && prev._id === task._id ? task : prev));
        } else if (type === 'delete') {
          setTasks((prev) => prev.filter((t) => t._id !== task._id));
          setSelectedTask((prev) => (prev && prev._id === task._id ? null : prev));
        }
      });

      return () => {
        socket.off('task_changed');
      };
    }
  }, [socket, project]);

  // Move Task handler (HTML5 Drop receiver)
  const handleTaskMove = async (taskId, targetStatus) => {
    // Optimistic Update
    const movingTask = tasks.find((t) => t._id === taskId);
    if (!movingTask || movingTask.status === targetStatus) return;

    const updatedTask = { ...movingTask, status: targetStatus };
    setTasks((prev) => prev.map((t) => (t._id === taskId ? updatedTask : t)));

    try {
      const { data } = await API.put(`/api/tasks/${taskId}`, { status: targetStatus });
      
      // Notify other room members via Socket
      if (socket) {
        socket.emit('task_change', {
          projectId: id,
          type: 'update',
          task: data,
        });
      }
    } catch (err) {
      // Rollback on fail
      fetchProjectAndTasks();
    }
  };

  const handleCreateTaskSubmit = async (e) => {
    e.preventDefault();
    if (!taskTitle.trim()) return;

    try {
      const { data } = await API.post('/api/tasks', {
        project: id,
        title: taskTitle,
        description: taskDesc,
        priority: taskPriority,
      });

      setTasks((prev) => [...prev, data]);
      setTaskTitle('');
      setTaskDesc('');
      setIsCreateOpen(false);

      // Broadcast create
      if (socket) {
        socket.emit('task_change', {
          projectId: id,
          type: 'create',
          task: data,
        });
      }
    } catch (err) {
      alert('Error creating task');
    }
  };

  const handleTaskModalUpdate = (updatedTask) => {
    setTasks((prev) => prev.map((t) => (t._id === updatedTask._id ? updatedTask : t)));
    setSelectedTask(updatedTask);

    if (socket) {
      socket.emit('task_change', {
        projectId: id,
        type: 'update',
        task: updatedTask,
      });
    }
  };

  const handleTaskModalDelete = async (taskId) => {
    if (window.confirm('Delete this task?')) {
      try {
        await API.delete(`/api/tasks/${taskId}`);
        setTasks((prev) => prev.filter((t) => t._id !== taskId));
        setSelectedTask(null);

        if (socket) {
          socket.emit('task_change', {
            projectId: id,
            type: 'delete',
            task: { _id: taskId },
          });
        }
      } catch (err) {
        alert('Failed to delete task');
      }
    }
  };

  const handleInviteCollaborator = async (e) => {
    e.preventDefault();
    setInviteError('');
    setInviteSuccess('');

    try {
      const { data } = await API.post(`/api/projects/${id}/members`, { username: inviteUsername });
      setProject(data);
      setInviteSuccess('Collaborator added successfully!');
      setInviteUsername('');
    } catch (err) {
      setInviteError(err.response?.data?.message || 'Failed to add collaborator');
    }
  };

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center bg-slate-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-500"></div>
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="flex-1 text-center py-16 bg-slate-50 text-red-500 font-semibold">
        {error || 'Workspace board not found'}
      </div>
    );
  }

  const columns = [
    { id: 'todo', title: 'To Do', color: 'bg-slate-200 text-slate-800' },
    { id: 'in_progress', title: 'In Progress', color: 'bg-amber-100 text-amber-800' },
    { id: 'review', title: 'In Review', color: 'bg-indigo-100 text-indigo-800' },
    { id: 'done', title: 'Completed', color: 'bg-emerald-100 text-emerald-800' },
  ];

  return (
    <div className="bg-slate-50 min-h-screen flex-1 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Navigation & Board Actions */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-200 pb-6">
          <div className="flex items-center space-x-3">
            <Link to="/" className="text-slate-500 hover:text-slate-800">
              <ArrowLeft className="h-5 w-5" />
            </Link>
            <div>
              <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">{project.name}</h1>
              <p className="text-slate-500 text-xs mt-0.5 max-w-lg line-clamp-1">{project.description || 'No description.'}</p>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            {project.owner._id === userInfo._id && (
              <button
                onClick={() => setIsInviteOpen(true)}
                className="bg-slate-100 text-slate-700 hover:bg-slate-200 font-bold py-2 px-3 rounded-lg text-xxs flex items-center space-x-1.5 border border-slate-200"
              >
                <UserPlus className="h-4 w-4" />
                <span>Invite Member</span>
              </button>
            )}

            <button
              onClick={() => setIsCreateOpen(true)}
              className="bg-slate-900 text-white hover:bg-indigo-650 font-bold py-2.5 px-3 rounded-lg text-xxs flex items-center space-x-1.5"
            >
              <Plus className="h-4 w-4" />
              <span>Create Task</span>
            </button>
          </div>
        </div>

        {/* Kanban Board Columns */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 items-start h-[75vh]">
          {columns.map((col) => {
            const columnTasks = tasks.filter((t) => t.status === col.id);

            return (
              <div
                key={col.id}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  const taskId = e.dataTransfer.getData('taskId');
                  handleTaskMove(taskId, col.id);
                }}
                className="bg-slate-100/70 p-4 rounded-xl border border-slate-200 flex flex-col h-full max-h-[70vh] overflow-y-auto"
              >
                {/* Column Header */}
                <div className="flex justify-between items-center mb-4 sticky top-0 bg-slate-100/50 backdrop-blur-xs py-1">
                  <span className={`text-xxs font-bold uppercase tracking-widest px-2.5 py-1 rounded-md ${col.color}`}>
                    {col.title}
                  </span>
                  <span className="text-xs font-bold text-slate-400">{columnTasks.length}</span>
                </div>

                {/* Cards Container */}
                <div className="space-y-3 flex-1 overflow-y-auto">
                  {columnTasks.map((task) => (
                    <TaskCard key={task._id} task={task} onClick={() => setSelectedTask(task)} />
                  ))}
                  {columnTasks.length === 0 && (
                    <div className="text-center py-12 text-xxs text-slate-400 border border-dashed border-slate-300 rounded-lg">
                      Drop tasks here
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* TASK DETAIL / EDIT / COMMENT MODAL */}
      {selectedTask && (
        <TaskModal
          task={selectedTask}
          members={[project.owner, ...project.members]}
          onClose={() => setSelectedTask(null)}
          onUpdate={handleTaskModalUpdate}
          onDelete={handleTaskModalDelete}
        />
      )}

      {/* MEMBER INVITE MODAL */}
      {isInviteOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="bg-white w-full max-w-sm rounded-xl shadow-xl overflow-hidden border border-slate-250">
            <div className="flex justify-between items-center p-5 border-b border-slate-100 bg-slate-50">
              <h3 className="font-bold text-slate-800">Add Collaborator</h3>
              <button onClick={() => setIsInviteOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleInviteCollaborator} className="p-5 space-y-4">
              {inviteSuccess && <div className="text-green-600 text-xs font-semibold">{inviteSuccess}</div>}
              {inviteError && <div className="text-red-500 text-xs font-semibold">{inviteError}</div>}

              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Username</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. react_dev"
                  value={inviteUsername}
                  onChange={(e) => setInviteUsername(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-md p-2 text-sm focus:outline-none focus:ring-1 focus:ring-indigo-400"
                />
              </div>

              <div className="flex justify-end space-x-2 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsInviteOpen(false)}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold py-2 px-4 rounded text-xs uppercase"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-slate-900 hover:bg-indigo-650 text-white font-bold py-2 px-4 rounded text-xs uppercase"
                >
                  Add Member
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CREATE TASK MODAL */}
      {isCreateOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="bg-white w-full max-w-sm rounded-xl shadow-xl overflow-hidden border border-slate-250">
            <div className="flex justify-between items-center p-5 border-b border-slate-100 bg-slate-50">
              <h3 className="font-bold text-slate-800">Create Task</h3>
              <button onClick={() => setIsCreateOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreateTaskSubmit} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Task Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Code auth interceptor"
                  value={taskTitle}
                  onChange={(e) => setTaskTitle(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-md p-2 text-sm focus:outline-none focus:ring-1 focus:ring-indigo-400"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Description</label>
                <textarea
                  rows="3"
                  placeholder="Task details..."
                  value={taskDesc}
                  onChange={(e) => setTaskDesc(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-md p-2 text-sm focus:outline-none focus:ring-1 focus:ring-indigo-400"
                ></textarea>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Priority</label>
                <select
                  value={taskPriority}
                  onChange={(e) => setTaskPriority(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-md p-2 text-sm focus:outline-none focus:ring-1 focus:ring-indigo-400"
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </div>

              <div className="flex justify-end space-x-2 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsCreateOpen(false)}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold py-2 px-4 rounded text-xs uppercase"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-slate-900 hover:bg-indigo-650 text-white font-bold py-2 px-4 rounded text-xs uppercase"
                >
                  Create Task
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProjectBoard;
