'use client';

import { EstimateResponse } from '../page';

interface EstimateResultsProps {
  estimate: EstimateResponse | null;
  loading: boolean;
}

export default function EstimateResults({ estimate, loading }: EstimateResultsProps) {
  const handleExport = async (format: 'csv' | 'pdf') => {
    if (!estimate) return;
    
    try {
      const response = await fetch(`/api/export/${format}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: estimate.items,
          totals: estimate.totals,
          meta: { timestamp: estimate.timestamp }
        })
      });
      
      if (!response.ok) throw new Error('Export failed');
      
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `estimate-${Date.now()}.${format}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Export error:', error);
      alert(`Failed to export ${format.toUpperCase()}`);
    }
  };
  if (loading) {
    return (
      <div className="card">
        <h2 className="text-2xl font-semibold text-secondary-900 mb-6">
          Estimate Results
        </h2>
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        </div>
        <p className="text-center text-secondary-500">Calculating your estimate...</p>
      </div>
    );
  }

  if (!estimate) {
    return (
      <div className="card">
        <h2 className="text-2xl font-semibold text-secondary-900 mb-6">
          Estimate Results
        </h2>
        <div className="text-center py-12">
          <div className="w-16 h-16 bg-secondary-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-secondary-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-secondary-700 mb-2">
            No estimate yet
          </h3>
          <p className="text-secondary-500">
            Fill out the form to get your rehab cost estimate
          </p>
        </div>
      </div>
    );
  }

  // Safety check for estimate items
  if (!estimate.items || !Array.isArray(estimate.items)) {
    return (
      <div className="card">
        <h2 className="text-2xl font-semibold text-secondary-900 mb-6">
          Estimate Results
        </h2>
        <div className="text-center py-8">
          <p className="text-red-500">Invalid estimate data format</p>
        </div>
      </div>
    );
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatRoomType = (roomType: string) => {
    if (!roomType) return 'Unknown Room';
    return roomType.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'high':
        return 'text-red-600 bg-red-100';
      case 'medium':
        return 'text-yellow-600 bg-yellow-100';
      case 'low':
        return 'text-green-600 bg-green-100';
      default:
        return 'text-secondary-600 bg-secondary-100';
    }
  };

  const getImportanceColor = (importance: string) => {
    switch (importance) {
      case 'high':
        return 'text-red-600 bg-red-100';
      case 'medium':
        return 'text-yellow-600 bg-yellow-100';
      case 'low':
        return 'text-green-600 bg-green-100';
      default:
        return 'text-secondary-600 bg-secondary-100';
    }
  };

  const formatFeature = (feature: string) => {
    if (!feature) return 'Unknown Feature';
    return feature.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
  };

  const getConditionColor = (condition: string) => {
    switch (condition) {
      case 'good':
        return 'text-green-600 bg-green-100';
      case 'outdated':
        return 'text-yellow-600 bg-yellow-100';
      case 'damaged':
        return 'text-red-600 bg-red-100';
      default:
        return 'text-secondary-600 bg-secondary-100';
    }
  };

  return (
    <div className="card">
      <h2 className="text-2xl font-semibold text-secondary-900 mb-6">
        Estimate Results
      </h2>

      {/* Export Buttons */}
      <div className="flex justify-end mb-4">
        <div className="flex space-x-3">
          <button
            onClick={() => handleExport('csv')}
            className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium text-sm shadow-sm"
          >
            📊 Export CSV
          </button>
          <button
            onClick={() => handleExport('pdf')}
            className="px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-medium text-sm shadow-sm"
          >
            📄 Export PDF
          </button>
        </div>
      </div>

      {/* Total Summary */}
      <div className="bg-gradient-to-r from-primary-50 to-primary-100 rounded-lg p-6 mb-6">
        <h3 className="text-lg font-semibold text-primary-900 mb-2">
          Total Estimated Cost
        </h3>
        <div className="text-3xl font-bold text-primary-700 mb-2">
          {('mostLikely' in (estimate as any).totals)
            ? `${formatCurrency((estimate as any).totals.low)} • ${formatCurrency((estimate as any).totals.mostLikely)} • ${formatCurrency((estimate as any).totals.high)}`
            : `${formatCurrency(estimate.totals.low)} - ${formatCurrency(estimate.totals.high)}`}
        </div>
        {('mostLikely' in (estimate as any).totals) && (
          <div className="text-sm text-primary-600 mb-2">
            Low • Most Likely • High
          </div>
        )}
        <p className="text-sm text-primary-600">
          Based on Gary, Indiana local pricing data
        </p>
        {estimate.squareFootage && (
          <p className="text-sm text-primary-600 mt-1">
            Property size: {estimate.squareFootage.toLocaleString()} sq ft
          </p>
        )}
      </div>

      {/* Itemized Breakdown */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-secondary-900">
          Itemized Breakdown
        </h3>
        
        {estimate.items.length === 0 ? (
          <div className="text-center py-8 text-secondary-500">
            <p>No specific items identified. Try being more specific in your description.</p>
          </div>
        ) : (
          <div className="space-y-6">
            {(() => {
              // Group items by room type
              const groupedItems = estimate.items.reduce((groups, item, index) => {
                const roomType = item.roomType;
                if (!groups[roomType]) {
                  groups[roomType] = [];
                }
                groups[roomType].push({ ...item, originalIndex: index });
                return groups;
              }, {} as Record<string, Array<typeof estimate.items[0] & { originalIndex: number }>>);

              // Sort room types for consistent display order
              const roomOrder = [
                'kitchen', 'living_room', 'dining_room', 
                'bedroom_1', 'bedroom_2', 'bedroom_3',
                'bathroom_1', 'bathroom_2', 'laundry_room',
                'basement', 'attic', 'garage', 'exterior',
                'hvac', 'electrical', 'plumbing', 'general'
              ];

              const sortedRoomTypes = Object.keys(groupedItems).sort((a, b) => {
                const aIndex = roomOrder.indexOf(a);
                const bIndex = roomOrder.indexOf(b);
                if (aIndex === -1 && bIndex === -1) return a.localeCompare(b);
                if (aIndex === -1) return 1;
                if (bIndex === -1) return -1;
                return aIndex - bIndex;
              });

              return sortedRoomTypes.map(roomType => (
                <div key={roomType} className="space-y-3">
                  <div className="flex items-center space-x-3 mb-4">
                    <h4 className="text-lg font-semibold text-secondary-800">
                      {formatRoomType(roomType)}
                    </h4>
                    <div className="flex-1 h-px bg-secondary-200"></div>
                    <span className="text-sm text-secondary-500 bg-secondary-100 px-3 py-1 rounded-full">
                      {groupedItems[roomType].length} item{groupedItems[roomType].length !== 1 ? 's' : ''}
                    </span>
                  </div>
                  {groupedItems[roomType].map((item) => (
                    <div key={item.originalIndex} className="border border-secondary-200 rounded-lg p-4 ml-4">
                <div className="flex justify-between items-start mb-2">
                  <div className="flex-1">
                    <h4 className="font-medium text-secondary-900">
                      {formatRoomType(item.roomType)} - {formatFeature(item.feature)}
                    </h4>
                    <div className="flex items-center space-x-2 mt-1">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getConditionColor(item.condition || 'unknown')}`}>
                        {item.condition || 'Unknown'}
                      </span>
                      <span className="text-sm font-medium text-secondary-600 bg-secondary-100 px-2 py-1 rounded">
                        Qty: {item.quantity || 1} {item.unit || 'each'}
                      </span>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-semibold text-secondary-900">
                      {('mostLikely' in (item as any))
                        ? `${formatCurrency(item.low)} • ${formatCurrency((item as any).mostLikely)} • ${formatCurrency(item.high)}`
                        : `${formatCurrency(item.low)} - ${formatCurrency(item.high)}`}
                    </div>
                    {('mostLikely' in (item as any)) && (
                      <div className="text-xs text-secondary-500 mt-1">
                        Low • ML • High
                      </div>
                    )}
                  </div>
                </div>
                {item.notes && (
                  <div className="mt-3 p-3 bg-secondary-50 rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <h5 className="text-sm font-medium text-secondary-800">AI Analysis Notes</h5>
                      <span className="text-xs text-secondary-500 bg-secondary-200 px-2 py-1 rounded">
                        {item.unit}
                      </span>
                    </div>
                    <div className="max-h-32 overflow-y-auto">
                      <p className="text-sm text-secondary-700 leading-relaxed">
                        {item.notes}
                      </p>
                    </div>
                  </div>
                )}
                    </div>
                  ))}
                </div>
              ));
            })()}
          </div>
        )}
      </div>

      {/* Special Flags Section */}
      {estimate.specialFlags && estimate.specialFlags.length > 0 && (
        <div className="mt-6">
          <h3 className="text-lg font-semibold text-secondary-900 mb-4">
            Special Flags ({estimate.specialFlags.length})
          </h3>
          <div className="space-y-3">
            {estimate.specialFlags.map((flag, index) => (
              <div key={index} className="border border-red-200 rounded-lg p-4 bg-red-50">
                <div className="flex justify-between items-start mb-2">
                  <div className="flex-1">
                    <h4 className="font-medium text-red-900">
                      {flag.type.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                    </h4>
                    <div className="flex items-center space-x-2 mt-1">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getSeverityColor(flag.severity)}`}>
                        {flag.severity}
                      </span>
                      <span className="text-sm text-red-600">
                        {formatRoomType(flag.room)}
                      </span>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-sm text-red-600">
                      {flag.confidence}% confidence
                    </span>
                  </div>
                </div>
                <p className="text-sm text-red-700">
                  {flag.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Follow-up Questions Section */}
      {estimate.followUpQuestions && estimate.followUpQuestions.length > 0 && (
        <div className="mt-6">
          <h3 className="text-lg font-semibold text-secondary-900 mb-4">
            Follow-up Questions ({estimate.followUpQuestions.length})
          </h3>
          <div className="space-y-3">
            {estimate.followUpQuestions.map((question, index) => (
              <div key={index} className="border border-blue-200 rounded-lg p-4 bg-blue-50">
                <div className="flex justify-between items-start mb-2">
                  <div className="flex-1">
                    <h4 className="font-medium text-blue-900 mb-1">
                      {question.question}
                    </h4>
                    <div className="flex items-center space-x-2">
                      <span className="text-sm text-blue-600">
                        {formatRoomType(question.room)}
                      </span>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getImportanceColor(question.importance)}`}>
                        {question.importance} priority
                      </span>
                    </div>
                  </div>
                </div>
                <p className="text-sm text-blue-700">
                  <strong>Why this matters:</strong> {question.reason}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Footer Note */}
      <div className="mt-6 p-4 bg-secondary-50 rounded-lg">
        <p className="text-xs text-secondary-600">
          <strong>Note:</strong> These estimates are based on local Gary, Indiana pricing data and should be used as a starting point. 
          Actual costs may vary based on specific conditions, contractor rates, and market fluctuations. 
          Always consult with licensed professionals for detailed quotes.
        </p>
      </div>
    </div>
  );
}
