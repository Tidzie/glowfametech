import React, { useState, useEffect } from 'react';
import { apiRequest } from '../services/api';
import { Project } from '../types';
import { FolderGit2, CheckCircle2, Clock, Users, Calendar, CheckSquare } from 'lucide-react';

export const ProjectsView: React.FC = () => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [activeProject, setActiveProject] = useState<Project | null>(null);

  useEffect(() => {
    apiRequest<any>('/projects/').then((res) => {
      const list = res.results || res;
      setProjects(list);
      if (list.length > 0) setActiveProject(list[0]);
    }).catch(() => {});
  }, []);

  return (
    <div className="space-y-8 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <div className="border-b border-white/10 pb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center space-x-1.5 text-xs text-brand-400 font-bold uppercase tracking-wider mb-1">
            <FolderGit2 className="w-3.5 h-3.5" />
            <span>Collaboration Workspaces & Project Governance</span>
          </div>
          <h1 className="text-3xl font-display font-extrabold text-white">Project Workspaces & Milestones</h1>
          <p className="text-xs text-slate-400 mt-1">
            Verifiable milestone tracking and collaborative task boards.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Project Selector Sidebar */}
        <div className="space-y-3">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Your Active Projects</span>
          {projects.map((proj) => (
            <button
              key={proj.id}
              onClick={() => setActiveProject(proj)}
              className={`w-full text-left p-4 rounded-xl border transition-all ${
                activeProject?.id === proj.id
                  ? 'glass-panel border-brand-500/50 shadow-glow-gold'
                  : 'bg-white/5 border-white/5 hover:bg-white/10 text-slate-300'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-brand-500/10 text-brand-300">
                  {proj.category}
                </span>
                <span className="text-[11px] text-emerald-400 font-semibold">{proj.status}</span>
              </div>
              <h3 className="text-sm font-bold text-white font-display line-clamp-1">{proj.title}</h3>
              <p className="text-[11px] text-slate-400 mt-1 line-clamp-2">{proj.summary}</p>
            </button>
          ))}
        </div>

        {/* Workspace Details */}
        {activeProject ? (
          <div className="lg:col-span-2 space-y-6">
            <div className="glass-card rounded-2xl p-6 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h2 className="text-2xl font-bold text-white font-display">{activeProject.title}</h2>
                  <span className="text-xs text-brand-400">Led by {activeProject.owner_email}</span>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-slate-400 block">Project Budget</span>
                  <span className="text-lg font-bold text-emerald-400">${activeProject.budget} {activeProject.currency}</span>
                </div>
              </div>

              <p className="text-xs text-slate-300 leading-relaxed">{activeProject.summary}</p>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-4 border-t border-white/5 text-xs">
                <div className="space-y-0.5">
                  <span className="text-slate-400 block text-[10px]">Team Size</span>
                  <span className="font-semibold text-white flex items-center space-x-1">
                    <Users className="w-3.5 h-3.5 text-brand-400" />
                    <span>{activeProject.members_count || 1} Members</span>
                  </span>
                </div>
                <div className="space-y-0.5">
                  <span className="text-slate-400 block text-[10px]">Visibility</span>
                  <span className="font-semibold text-white">{activeProject.visibility}</span>
                </div>
                <div className="space-y-0.5">
                  <span className="text-slate-400 block text-[10px]">Lifecycle Status</span>
                  <span className="font-semibold text-brand-300">{activeProject.status}</span>
                </div>
              </div>
            </div>

            {/* Milestones Tracker */}
            <div className="space-y-3">
              <h3 className="text-sm font-bold text-white font-display">Verifiable Milestones</h3>
              <div className="space-y-3">
                {activeProject.milestones?.map((m) => (
                  <div key={m.id} className="p-4 rounded-xl bg-white/5 border border-white/5 flex items-center justify-between">
                    <div className="space-y-1">
                      <div className="flex items-center space-x-2">
                        <CheckSquare className="w-4 h-4 text-brand-400" />
                        <h4 className="text-xs font-bold text-white">{m.title}</h4>
                      </div>
                      <p className="text-[11px] text-slate-400">{m.description}</p>
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] px-2 py-0.5 rounded-full font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                        {m.status}
                      </span>
                      {m.due_date && (
                        <span className="text-[10px] text-slate-400 block mt-1">Due: {m.due_date}</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="lg:col-span-2 py-20 text-center text-slate-500">
            Select a project to view the collaboration workspace.
          </div>
        )}
      </div>
    </div>
  );
};
