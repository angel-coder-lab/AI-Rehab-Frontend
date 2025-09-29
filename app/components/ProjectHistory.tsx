'use client';

import { useState, useEffect } from 'react';
import { API_ENDPOINTS } from '../config/api';

interface Project {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
  squareFootage?: string;
  beds?: string;
  baths?: string;
  totalLow?: number;
  totalHigh?: number;
}

interface ProjectHistoryProps {
  onLoadProject: (project: any) => void;
  onNewProject: () => void;
}

export default function ProjectHistory({ onLoadProject, onNewProject }: ProjectHistoryProps) {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadProjects();
  }, []);

  const loadProjects = async () => {
    try {
      setLoading(true);
      const response = await fetch(API_ENDPOINTS.PROJECTS);
      if (!response.ok) throw new Error('Failed to load projects');
      const data = await response.json();
      setProjects(data);
    } catch (error) {
      console.error('Error loading projects:', error);
      setError('Failed to load projects');
    } finally {
      setLoading(false);
    }
  };

  const loadProject = async (projectId: string) => {
    try {
      const response = await fetch(API_ENDPOINTS.PROJECT(projectId));
      if (!response.ok) throw new Error('Failed to load project');
      const projectData = await response.json();
      onLoadProject(projectData);
    } catch (error) {
      console.error('Error loading project:', error);
      alert('Failed to load project');
    }
  };

  const deleteProject = async (projectId: string) => {
    if (!confirm('Are you sure you want to delete this project?')) return;
    
    try {
      const response = await fetch(API_ENDPOINTS.PROJECT(projectId), {
        method: 'DELETE'
      });
      if (!response.ok) throw new Error('Failed to delete project');
      loadProjects(); // Reload the list
    } catch (error) {
      console.error('Error deleting project:', error);
      alert('Failed to delete project');
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="card">
        <h2 className="text-2xl font-semibold text-secondary-900 mb-6">
          Project History
        </h2>
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        </div>
        <p className="text-center text-secondary-500">Loading projects...</p>
      </div>
    );
  }

  return (
    <div className="card">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-semibold text-secondary-900">
          Project History
        </h2>
        <button
          onClick={onNewProject}
          className="inline-flex items-center px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors font-medium"
        >
          <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          New Project
        </button>
      </div>

      {error && (
        <div className="mb-4 p-4 bg-red-50 border-l-4 border-red-400 rounded-lg">
          <p className="text-red-700">{error}</p>
        </div>
      )}

      {projects.length === 0 ? (
        <div className="text-center py-12">
          <div className="w-16 h-16 bg-secondary-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-secondary-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-secondary-700 mb-2">
            No projects yet
          </h3>
          <p className="text-secondary-500 mb-4">
            Create your first project to get started
          </p>
          <button
            onClick={onNewProject}
            className="inline-flex items-center px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors font-medium"
          >
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Create First Project
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {projects.map((project) => (
            <div key={project.id} className="border border-secondary-200 rounded-lg p-4 hover:shadow-md transition-shadow">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <h3 className="font-semibold text-secondary-900 mb-2">
                    {project.name}
                  </h3>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-secondary-600 mb-3">
                    {project.squareFootage && (
                      <div>
                        <span className="font-medium">Sq Ft:</span> {project.squareFootage}
                      </div>
                    )}
                    {project.beds && (
                      <div>
                        <span className="font-medium">Beds:</span> {project.beds}
                      </div>
                    )}
                    {project.baths && (
                      <div>
                        <span className="font-medium">Baths:</span> {project.baths}
                      </div>
                    )}
                    {(project.totalLow || project.totalHigh) && (
                      <div>
                        <span className="font-medium">Estimate:</span> {
                          project.totalLow && project.totalHigh 
                            ? `${formatCurrency(project.totalLow)} - ${formatCurrency(project.totalHigh)}`
                            : project.totalLow 
                              ? formatCurrency(project.totalLow)
                              : formatCurrency(project.totalHigh || 0)
                        }
                      </div>
                    )}
                  </div>
                  <p className="text-xs text-secondary-500">
                    Created: {formatDate(project.createdAt)} • Updated: {formatDate(project.updatedAt)}
                  </p>
                </div>
                <div className="flex space-x-2 ml-4">
                  <button
                    onClick={() => loadProject(project.id)}
                    className="px-3 py-1 text-sm bg-primary-100 text-primary-700 rounded hover:bg-primary-200 transition-colors"
                  >
                    Open
                  </button>
                  <button
                    onClick={() => deleteProject(project.id)}
                    className="px-3 py-1 text-sm bg-red-100 text-red-700 rounded hover:bg-red-200 transition-colors"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
