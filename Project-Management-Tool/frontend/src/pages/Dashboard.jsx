import React, { useEffect, useState, useContext } from 'react';
import { Link } from 'react-router-dom';
import API from '../services/api';
import { AuthContext } from '../context/AuthContext';
import { Plus, Layout, FolderKanban, Users, CheckCircle, BarChart3, X } from 'lucide-react';

const Dashboard = () => {
  const { userInfo } = useContext(AuthContext);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Create Project Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [projectName, setProjectName] = useState('');
  const [projectDesc, setProjectDesc] = useState('');
  const [createLoading, setCreateLoading] = useState(false);
  const [createError, setCreateError] = useState('');

  const fetchProjects = async () => {
    try {
      const { data } = await API.get('/api/projects');
      setProjects(data);
      setLoading(false);
    } catch (err) {
      setError('Failed to fetch projects list.');
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  const handleCreateProject = async (e) => {
    e.preventDefault();
    if (!projectName.trim()) return;
    setCreateLoading(true);
    setCreateError('');

    try {
      await API.post('/api/projects', { name: projectName, description: projectDesc });
      setProjectName('');
      setProjectDesc('');
      setIsModalOpen(false);
      fetchProjects();
      setCreateLoading(false);
    } catch (err) {
      setCreateError(err.response?.data?.message || 'Error creating project');
      setCreateLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center bg-slate-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-500"></div>
      </div>
    );
  }

  // Calculate quick stats
  const ownedProjects = projects.filter((p) => p.owner._id === userInfo._id);
  const collabProjects = projects.filter((p) => p.owner._id !== userInfo._id);

  return (
    <div className="bg-slate-50 min-h-screen flex-1 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">Welcome back, {userInfo.username}!</h1>
            <p className="text-slate-500 text-sm mt-1">Here is a summary of your workspace activities.</p>
          </div>
          <button
            onClick={() => setIsModalOpen(true)}
            className="bg-slate-900 text-white hover:bg-indigo-650 font-bold uppercase tracking-wider py-2.5 px-4 rounded-lg text-xs flex items-center space-x-2"
          >
            <Plus className="h-4 w-4" />
            <span>Create Project</span>
          </button>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex items-center space-x-4">
            <div className="bg-indigo-50 text-indigo-600 rounded-lg p-3">
              <FolderKanban className="h-6 w-6" />
            </div>
            <div>
              <span className="block text-2xl font-bold text-slate-800">{projects.length}</span>
              <span className="text-xxs text-slate-400 font-bold uppercase tracking-wider">Total Projects</span>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex items-center space-x-4">
            <div className="bg-emerald-50 text-emerald-600 rounded-lg p-3">
              <Layout className="h-6 w-6" />
            </div>
            <div>
              <span className="block text-2xl font-bold text-slate-800">{ownedProjects.length}</span>
              <span className="text-xxs text-slate-400 font-bold uppercase tracking-wider">Owned Boards</span>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex items-center space-x-4">
            <div className="bg-amber-50 text-amber-600 rounded-lg p-3">
              <Users className="h-6 w-6" />
            </div>
            <div>
              <span className="block text-2xl font-bold text-slate-800">{collabProjects.length}</span>
              <span className="text-xxs text-slate-400 font-bold uppercase tracking-wider">Shared Workspaces</span>
            </div>
          </div>
        </div>

        {/* Main Content Area */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Projects List (2/3 cols) */}
          <div className="lg:col-span-2 space-y-4">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-1">Active Workspaces</h3>

            {projects.length === 0 ? (
              <div className="bg-white border border-slate-200 rounded-xl p-12 text-center text-slate-500 shadow-sm">
                <p className="text-sm">You have no projects listed. Create one above to get started!</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {projects.map((proj) => (
                  <div
                    key={proj._id}
                    className="bg-white border border-slate-200 hover:border-indigo-350 p-5 rounded-xl shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
                  >
                    <div>
                      <h4 className="font-bold text-slate-800 text-base">{proj.name}</h4>
                      <p className="text-slate-500 text-xs mt-2 line-clamp-2 leading-relaxed">{proj.description || 'No description written.'}</p>
                    </div>

                    <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
                      {/* Members list preview */}
                      <div className="flex items-center -space-x-2">
                        <img
                          src={proj.owner.avatar}
                          alt="owner"
                          title={`Owner: ${proj.owner.username}`}
                          className="w-6.5 h-6.5 rounded-full object-cover ring-2 ring-white"
                        />
                        {proj.members.slice(0, 3).map((m) => (
                          <img
                            key={m._id}
                            src={m.avatar}
                            alt={m.username}
                            title={m.username}
                            className="w-6.5 h-6.5 rounded-full object-cover ring-2 ring-white"
                          />
                        ))}
                        {proj.members.length > 3 && (
                          <span className="w-6.5 h-6.5 rounded-full bg-slate-100 text-slate-500 text-xxs font-bold flex items-center justify-center ring-2 ring-white">
                            +{proj.members.length - 3}
                          </span>
                        )}
                      </div>

                      <Link
                        to={`/project/${proj._id}`}
                        className="bg-slate-900 text-white hover:bg-indigo-600 font-bold uppercase tracking-wider py-1.5 px-3 rounded text-xxs"
                      >
                        Enter Board
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Analytics Board (1/3 cols) */}
          <div className="lg:col-span-1 space-y-4">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-1">Workload Analytics</h3>

            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-6">
              <h4 className="font-bold text-slate-800 text-sm flex items-center space-x-2 pb-2 border-b border-slate-100">
                <BarChart3 className="h-4.5 w-4.5 text-indigo-500" />
                <span>Task Distribution</span>
              </h4>

              {projects.length === 0 ? (
                <p className="text-slate-400 text-xs py-8 text-center">No projects for analysis yet.</p>
              ) : (
                <div className="space-y-4">
                  {projects.slice(0, 3).map((proj, idx) => (
                    <div key={proj._id} className="space-y-2">
                      <div className="flex justify-between text-xs">
                        <span className="font-semibold text-slate-700">{proj.name}</span>
                        <span className="text-slate-400">{idx === 0 ? '75% Complete' : idx === 1 ? '40% Complete' : '0% Complete'}</span>
                      </div>
                      
                      {/* Beautiful Mockup CSS bars */}
                      <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full ${idx === 0 ? 'bg-emerald-500 w-[75%]' : idx === 1 ? 'bg-indigo-500 w-[40%]' : 'bg-slate-300 w-1'}`}
                        ></div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* CREATE PROJECT MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="bg-white w-full max-w-sm rounded-xl shadow-xl overflow-hidden border border-slate-250">
            <div className="flex justify-between items-center p-5 border-b border-slate-100 bg-slate-50">
              <h3 className="font-bold text-slate-800">Create New Project</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreateProject} className="p-5 space-y-4">
              {createError && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-2.5 rounded text-xs">
                  {createError}
                </div>
              )}

              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Project Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Mobile App Development"
                  value={projectName}
                  onChange={(e) => setProjectName(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-md p-2 text-sm focus:outline-none focus:ring-1 focus:ring-indigo-400"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Description</label>
                <textarea
                  rows="3"
                  placeholder="Provide details about target timelines, goals, or objectives..."
                  value={projectDesc}
                  onChange={(e) => setProjectDesc(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-md p-2 text-sm focus:outline-none focus:ring-1 focus:ring-indigo-400"
                ></textarea>
              </div>

              <div className="flex justify-end space-x-2 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold py-2 px-4 rounded text-xs uppercase"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createLoading}
                  className="bg-slate-900 hover:bg-indigo-650 text-white font-bold py-2 px-4 rounded text-xs uppercase"
                >
                  {createLoading ? 'Creating...' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
