'use client';

import { useState } from 'react';
import Header from './components/Header';
import EstimateForm from './components/EstimateForm';
import EstimateResults from './components/EstimateResults';
import PhotoUpload from './components/PhotoUpload';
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
  const [activeTab, setActiveTab] = useState<'text' | 'photos'>('text');

  const handleEstimate = async (textInput: string, squareFootage: number | null) => {
    setLoading(true);
    try {
      const response = await fetch(API_ENDPOINTS.ESTIMATE_ADVANCED, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ textInput, squareFootage }),
      });

      if (!response.ok) {
        throw new Error('Failed to get estimate');
      }

      const data = await response.json();
      setEstimate(data);
    } catch (error) {
      console.error('Error getting estimate:', error);
      alert('Error getting estimate. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handlePhotosUploaded = (photos: File[]) => {
    // This will be handled by the PhotoUpload component
    console.log('Photos uploaded:', photos.length);
  };

  const handleEstimateFromItems = async (items: any[], squareFootage: number | null) => {
    setLoading(true);
    try {
      const response = await fetch(API_ENDPOINTS.ESTIMATE_FROM_ITEMS, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ items, squareFootage }),
      });

      if (!response.ok) {
        throw new Error('Failed to get estimate from items');
      }

      const data = await response.json();
      setEstimate(data);
    } catch (error) {
      console.error('Error getting estimate from items:', error);
      alert('Error getting estimate from items. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-secondary-50 to-primary-50">
      <Header />
      <main className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-secondary-900 mb-4">
              AI Rehab Estimator
            </h1>
            <p className="text-lg text-secondary-600 max-w-2xl mx-auto">
              Get professional cost estimates for single-family home rehabilitation projects in Gary, Indiana. 
              Our tool uses local pricing data to provide accurate itemized estimates.
            </p>
          </div>

          {/* Tab Navigation */}
          <div className="flex justify-center mb-8">
            <div className="bg-white rounded-lg p-1 shadow-sm border border-secondary-200">
              <button
                onClick={() => setActiveTab('text')}
                className={`px-6 py-2 rounded-md text-sm font-medium transition-colors ${
                  activeTab === 'text'
                    ? 'bg-primary-500 text-white'
                    : 'text-secondary-600 hover:text-secondary-900'
                }`}
              >
                Text Input
              </button>
              <button
                onClick={() => setActiveTab('photos')}
                className={`px-6 py-2 rounded-md text-sm font-medium transition-colors ${
                  activeTab === 'photos'
                    ? 'bg-primary-500 text-white'
                    : 'text-secondary-600 hover:text-secondary-900'
                }`}
              >
                Photo Upload
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="lg:order-1">
              {activeTab === 'text' ? (
                <EstimateForm onSubmit={handleEstimate} loading={loading} />
              ) : (
                <PhotoUpload 
                  onPhotosUploaded={handlePhotosUploaded} 
                  onEstimateFromItems={handleEstimateFromItems}
                  loading={loading} 
                />
              )}
            </div>
            <div className="lg:order-2">
              <EstimateResults estimate={estimate} loading={loading} />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
