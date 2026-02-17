"use client";

import { useState, useEffect } from "react";
import { Plus, Check, Trash2, Folder, FolderOpen, ChevronRight, ChevronDown, Edit3, Save, X, Download, Upload } from "lucide-react";

interface Task {
  id: string;
  title: string;
  completed: boolean;
}

interface Project {
  id: string;
  name: string;
  tasks: Task[];
  collapsed: boolean;
}

export default function Home() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [newProjectName, setNewProjectName] = useState("");
  const [newTaskProjectId, setNewTaskProjectId] = useState<string | null>(null);
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [editingProjectId, setEditingProjectId] = useState<string | null>(null);
  const [editingProjectName, setEditingProjectName] = useState("");
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [editingTaskTitle, setEditingTaskTitle] = useState("");

  // Load from localStorage
  useEffect(() => {
    const saved = localStorage.getItem("local-pm");
    if (saved) setProjects(JSON.parse(saved));
  }, []);

  // Save to localStorage
  useEffect(() => {
    localStorage.setItem("local-pm", JSON.stringify(projects));
  }, [projects]);

  const addProject = () => {
    if (!newProjectName.trim()) return;
    const project: Project = {
      id: Date.now().toString(),
      name: newProjectName,
      tasks: [],
      collapsed: false,
    };
    setProjects([...projects, project]);
    setNewProjectName("");
  };

  const deleteProject = (id: string) => {
    setProjects(projects.filter(p => p.id !== id));
  };

  const toggleProjectCollapse = (id: string) => {
    setProjects(projects.map(p => 
      p.id === id ? { ...p, collapsed: !p.collapsed } : p
    ));
  };

  const addTask = (projectId: string) => {
    if (!newTaskTitle.trim()) return;
    setProjects(projects.map(p => {
      if (p.id !== projectId) return p;
      return {
        ...p,
        tasks: [...p.tasks, { id: Date.now().toString(), title: newTaskTitle, completed: false }]
      };
    }));
    setNewTaskTitle("");
    setNewTaskProjectId(null);
  };

  const toggleTask = (projectId: string, taskId: string) => {
    setProjects(projects.map(p => {
      if (p.id !== projectId) return p;
      return {
        ...p,
        tasks: p.tasks.map(t => t.id === taskId ? { ...t, completed: !t.completed } : t)
      };
    }));
  };

  const deleteTask = (projectId: string, taskId: string) => {
    setProjects(projects.map(p => {
      if (p.id !== projectId) return p;
      return {
        ...p,
        tasks: p.tasks.filter(t => t.id !== taskId)
      };
    }));
  };

  const startEditProject = (project: Project) => {
    setEditingProjectId(project.id);
    setEditingProjectName(project.name);
  };

  const saveEditProject = () => {
    if (!editingProjectName.trim()) return;
    setProjects(projects.map(p => 
      p.id === editingProjectId ? { ...p, name: editingProjectName } : p
    ));
    setEditingProjectId(null);
    setEditingProjectName("");
  };

  const startEditTask = (task: Task) => {
    setEditingTaskId(task.id);
    setEditingTaskTitle(task.title);
  };

  const saveEditTask = (projectId: string) => {
    if (!editingTaskTitle.trim()) return;
    setProjects(projects.map(p => {
      if (p.id !== projectId) return p;
      return {
        ...p,
        tasks: p.tasks.map(t => t.id === editingTaskId ? { ...t, title: editingTaskTitle } : t)
      };
    }));
    setEditingTaskId(null);
    setEditingTaskTitle("");
  };

  const exportData = () => {
    const data = JSON.stringify(projects, null, 2);
    const blob = new Blob([data], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "local-pm-backup.json";
    a.click();
  };

  const importData = () => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".json";
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (e) => {
          try {
            const data = JSON.parse(e.target?.result as string);
            setProjects(data);
          } catch (err) {
            alert("Invalid JSON file");
          }
        };
        reader.readAsText(file);
      }
    };
    input.click();
  };

  const totalTasks = projects.reduce((acc, p) => acc + p.tasks.length, 0);
  const completedTasks = projects.reduce((acc, p) => acc + p.tasks.filter(t => t.completed).length, 0);

  return (
    <main className="min-h-screen p-6 md:p-12">
      <div className="max-w-4xl mx-auto">
        <header className="mb-8 flex justify-between items-start">
          <div>
            <h1 className="text-4xl font-bold mb-2">Local PM</h1>
            <p className="text-slate-400">Privacy-first project manager</p>
          </div>
          <div className="flex gap-2">
            <button onClick={exportData} className="p-2 bg-slate-700 hover:bg-slate-600 rounded-lg" title="Export">
              <Download size={18} />
            </button>
            <button onClick={importData} className="p-2 bg-slate-700 hover:bg-slate-600 rounded-lg" title="Import">
              <Upload size={18} />
            </button>
          </div>
        </header>

        <div className="bg-slate-800 rounded-xl border border-slate-700 p-4 mb-6 flex items-center gap-4">
          <div className="flex-1">
            <span className="text-slate-400">Progress:</span>
          </div>
          <div className="flex-1 bg-slate-900 rounded-full h-3 overflow-hidden">
            <div 
              className="bg-cyan-500 h-full transition-all"
              style={{ width: totalTasks ? `${(completedTasks/totalTasks)*100}%` : '0%' }}
            />
          </div>
          <div className="text-sm text-slate-400 w-24 text-right">
            {completedTasks}/{totalTasks}
          </div>
        </div>

        <div className="bg-slate-800 rounded-xl border border-slate-700 p-6 mb-6">
          <div className="flex gap-2">
            <input
              type="text"
              value={newProjectName}
              onChange={(e) => setNewProjectName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && addProject()}
              placeholder="New project name..."
              className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 focus:outline-none focus:border-cyan-500"
            />
            <button
              onClick={addProject}
              className="bg-cyan-500 hover:bg-cyan-400 text-slate-900 font-semibold px-6 rounded-lg flex items-center gap-2"
            >
              <Plus size={20} />
              Add Project
            </button>
          </div>
        </div>

        <div className="space-y-4">
          {projects.length === 0 ? (
            <div className="text-center py-12 text-slate-500">
              <Folder size={48} className="mx-auto mb-4 opacity-50" />
              <p>No projects yet. Create one above!</p>
            </div>
          ) : (
            projects.map((project) => (
              <div key={project.id} className="bg-slate-800/50 border border-slate-700 rounded-xl overflow-hidden">
                <div className="flex items-center gap-3 p-4 bg-slate-800">
                  <button
                    onClick={() => toggleProjectCollapse(project.id)}
                    className="p-1 hover:bg-slate-700 rounded"
                  >
                    {project.collapsed ? <ChevronRight size={20} /> : <ChevronDown size={20} />}
                  </button>
                  
                  {project.collapsed ? <Folder size={20} className="text-slate-400" /> : <FolderOpen size={20} className="text-cyan-400" />}
                  
                  {editingProjectId === project.id ? (
                    <div className="flex-1 flex gap-2">
                      <input
                        type="text"
                        value={editingProjectName}
                        onChange={(e) => setEditingProjectName(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && saveEditProject()}
                        className="flex-1 bg-slate-900 border border-slate-600 rounded px-2 py-1"
                        autoFocus
                      />
                      <button onClick={saveEditProject} className="p-1 text-emerald-400"><Save size={16} /></button>
                      <button onClick={() => setEditingProjectId(null)} className="p-1 text-red-400"><X size={16} /></button>
                    </div>
                  ) : (
                    <>
                      <span className="flex-1 font-medium">{project.name}</span>
                      <span className="text-sm text-slate-400">
                        {project.tasks.filter(t => t.completed).length}/{project.tasks.length}
                      </span>
                      <button onClick={() => startEditProject(project)} className="p-2 hover:bg-slate-700 rounded-lg">
                        <Edit3 size={16} />
                      </button>
                    </>
                  )}
                  
                  <button onClick={() => deleteProject(project.id)} className="p-2 hover:bg-red-500/20 text-red-400 rounded-lg">
                    <Trash2 size={16} />
                  </button>
                </div>

                {!project.collapsed && (
                  <div className="p-4 border-t border-slate-700">
                    {project.tasks.length > 0 && (
                      <div className="space-y-2 mb-4">
                        {project="space-y-.tasks.map((task) => (
                          <div key={task.id} className="flex items-center gap-3 p-2 rounded-lg hover:bg-slate-700/30">
                            <button
                              onClick={() => toggleTask(project.id, task.id)}
                              className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${
                                task.completed
                                  ? "bg-emerald-500 border-emerald-400"
                                  : "border-slate-600 hover:border-slate-400"
                              }`}
                            >
                              {task.completed && <Check size={14} className="text-slate-900" />}
                            </button>
                            
                            {editingTaskId === task.id ? (
                              <div className="flex-1 flex gap-2">
                                <input
                                  type="text"
                                  value={editingTaskTitle}
                                  onChange={(e) => setEditingTaskTitle(e.target.value)}
                                  onKeyDown={(e) => e.key === "Enter" && saveEditTask(project.id)}
                                  className="flex-1 bg-slate-900 border border-slate-600 rounded px-2 py-1"
                                  autoFocus
                                />
                                <button onClick={() => saveEditTask(project.id)} className="p-1 text-emerald-400"><Save size={16} /></button>
                                <button onClick={() => setEditingTaskId(null)} className="p-1 text-red-400"><X size={16} /></button>
                              </div>
                            ) : (
                              <>
                                <span className={`flex-1 ${task.completed ? "line-through text-slate-500" : ""}`}>
                                  {task.title}
                                </span>
                                <button onClick={() => startEditTask(task)} className="p-1 hover:bg-slate-600 rounded">
                                  <Edit3 size={14} />
                                </button>
                                <button onClick={() => deleteTask(project.id, task.id)} className="p-1 hover:bg-red-500/20 text-red-400 rounded">
                                  <Trash2 size={14} />
                                </button>
                              </>
                            )}
                          </div>
                        ))}
                      </div>
                    )}

                    {newTaskProjectId === project.id ? (
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={newTaskTitle}
                          onChange={(e) => setNewTaskTitle(e.target.value)}
                          onKeyDown={(e) => e.key === "Enter" && addTask(project.id)}
                          placeholder="Task title..."
                          className="flex-1 bg-slate-900 border border-slate-600 rounded-lg px-4 py-2 focus:outline-none focus:border-cyan-500"
                          autoFocus
                        />
                        <button onClick={() => addTask(project.id)} className="bg-cyan-500 hover:bg-cyan-400 text-slate-900 font-semibold px-4 rounded-lg">
                          Add
                        </button>
                        <button onClick={() => setNewTaskProjectId(null)} className="px-4 py-2 border border-slate-600 rounded-lg hover:bg-slate-700">
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => setNewTaskProjectId(project.id)}
                        className="flex items-center gap-2 text-slate-400 hover:text-white"
                      >
                        <Plus size={16} />
                        Add task
                      </button>
                    )}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </main>
  );
}
