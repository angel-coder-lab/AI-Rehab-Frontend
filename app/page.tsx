'use client';

import { useState } from 'react';
import Header from './components/Header';
import EstimateResults from './components/EstimateResults';
import PhotoUpload from './components/PhotoUpload';
import ProjectHistory from './components/ProjectHistory';
import { API_ENDPOINTS } from './config/api';

export interface EstimateItem {
  found: boolean;
  roomType: string;
  feature: string;
  condition: string;
  quantity: number;
  unit: string;
  low: number;
  high: number;
  notes: string;
  confidence?: number;
  originalNotes?: string;
}

export interface SpecialFlag {
  type: string;
  severity: string;
  description: string;
  room: string;
  confidence: number;
}

export interface FollowUpQuestion {
  question: string;
  room: string;
  importance: string;
  reason: string;
}

export interface EstimateResponse {
  items: EstimateItem[];
  specialFlags: SpecialFlag[];
  followUpQuestions: FollowUpQuestion[];
  totals: {
    low: number;
    mostLikely?: number;
    high: number;
    range?: string;
  };
  squareFootage: number | null;
  timestamp: string;
}

export default function Home() {
  const [estimate, setEstimate] = useState<EstimateResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [currentProject, setCurrentProject] = useState<any>(null);
  const [showProjectHistory, setShowProjectHistory] = useState(false);

  const handlePhotosUploaded = (photos: File[]) => {
    // This will be handled by the PhotoUpload component
    console.log('Photos uploaded:', photos.length);
  };

  const handleEstimateFromItems = async (items: any[], squareFootage: number | null, propertyDetails: any) => {
    setLoading(true);
    try {
      const response = await fetch(API_ENDPOINTS.ESTIMATE_FROM_ITEMS, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ items, squareFootage, propertyDetails }),
      });

      if (!response.ok) {
        throw new Error('Failed to get estimate from items');
      }

      const data = await response.json();
      setEstimate(data);
      
      // Update current project with the estimate
      if (currentProject) {
        setCurrentProject({
          ...currentProject,
          estimate: data,
          propertyDetails
        });
      }
    } catch (error) {
      console.error('Error getting estimate from items:', error);
      alert('Error getting estimate from items. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveProject = async () => {
    if (!estimate) {
      alert('No estimate to save');
      return;
    }

    try {
      const response = await fetch(API_ENDPOINTS.PROJECTS, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          propertyDetails: currentProject?.propertyDetails || {},
          photos: currentProject?.photos || [],
          parsedItems: currentProject?.parsedItems || [],
          estimate,
          specialFlags: estimate.specialFlags || [],
          followUpQuestions: estimate.followUpQuestions || []
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to save project');
      }

      const result = await response.json();
      alert('Project saved successfully!');
      setCurrentProject({ ...currentProject, id: result.id });
    } catch (error) {
      console.error('Error saving project:', error);
      alert('Failed to save project');
    }
  };

  const handleLoadProject = (project: any) => {
    setCurrentProject(project);
    setEstimate(project.estimate);
    setShowProjectHistory(false);
  };

  const handleNewProject = () => {
    setCurrentProject(null);
    setEstimate(null);
    setShowProjectHistory(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-secondary-50 to-primary-50">
      <Header />
      <main className="w-full px-4 py-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-secondary-900 mb-4">
              AI Rehab Estimator
            </h1>
            <p className="text-lg text-secondary-600 max-w-3xl mx-auto">
              Upload photos of your property to get professional cost estimates for rehabilitation projects in Gary, Indiana. 
              Our AI analyzes your photos and provides accurate itemized estimates using local pricing data.
            </p>
          </div>

          {/* Project Management Buttons */}
          <div className="flex justify-center mb-8">
            <div className="flex space-x-4">
              <button
                onClick={() => setShowProjectHistory(!showProjectHistory)}
                className={`px-6 py-3 rounded-lg font-medium transition-colors ${
                  showProjectHistory 
                    ? 'bg-primary-600 text-white' 
                    : 'bg-white text-secondary-700 border border-secondary-300 hover:bg-secondary-50'
                }`}
              >
                📁 Project History
              </button>
              {estimate && (
                <button
                  onClick={handleSaveProject}
                  className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium"
                >
                  💾 Save Project
                </button>
              )}
            </div>
          </div>

          {showProjectHistory ? (
            <ProjectHistory 
              onLoadProject={handleLoadProject}
              onNewProject={handleNewProject}
            />
          ) : (
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
              <div className="xl:order-1">
                <PhotoUpload 
                  onPhotosUploaded={handlePhotosUploaded} 
                  onEstimateFromItems={handleEstimateFromItems}
                  loading={loading} 
                />
              </div>
              <div className="xl:order-2">
                <EstimateResults estimate={estimate} loading={loading} />
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
