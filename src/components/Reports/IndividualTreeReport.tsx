import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, 
  Download, 
  Printer, 
  Share2, 
  TreePine, 
  Calendar, 
  MapPin, 
  Ruler, 
  Clock, 
  Heart, 
  AlertTriangle, 
  CheckCircle, 
  XCircle, 
  Camera, 
  FileText, 
  User, 
  Building,
  Loader2,
  AlertCircle,
  X,
  ZoomIn
} from 'lucide-react';
import { Tree, Site } from '../../types';
import { apiService } from '../../services/apiService';
import { format } from 'date-fns';
import { exportToPDF } from '../../utils/pdfExport';

interface IndividualTreeReportDisplayProps {
  tree: Tree;
  site?: Site;
  onClose?: () => void;
}

export const IndividualTreeReportDisplay: React.FC<IndividualTreeReportDisplayProps> = ({ tree, site, onClose }) => {
  const [isExporting, setIsExporting] = useState(false);
  const [expandedPhoto, setExpandedPhoto] = useState<string | null>(null);

  const handleExportPDF = async () => {
    try {
      setIsExporting(true);
      const filename = `tree-report-${tree.id}-${Date.now()}.pdf`;
      await exportToPDF('individual-tree-report', filename);
    } catch (error) {
      console.error('Export failed:', error);
      alert('Failed to export PDF. Please try again.');
    } finally {
      setIsExporting(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleShare = async () => {
    try {
      const url = `${window.location.origin}/tree/${tree.id}`;
      
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(url);
        alert('Report URL copied to clipboard!');
      } else {
        // Fallback for older browsers
        const textArea = document.createElement('textarea');
        textArea.value = url;
        textArea.style.position = 'fixed';
        textArea.style.left = '-999999px';
        textArea.style.top = '-999999px';
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        document.execCommand('copy');
        textArea.remove();
        alert('Report URL copied to clipboard!');
      }
    } catch (error) {
      console.error('Failed to copy URL:', error);
      const url = `${window.location.origin}/tree/${tree.id}`;
      prompt('Copy this URL to share the report:', url);
    }
  };

  const formatDate = (dateString: string) => {
    try {
      return format(new Date(dateString), 'dd MMM yyyy');
    } catch {
      return dateString;
    }
  };

  const getHealthStatusColor = (status: string) => {
    switch (status) {
      case 'excellent':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'good':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'fair':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'poor':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getHealthIcon = (status: string) => {
    switch (status) {
      case 'excellent':
        return <CheckCircle className="h-5 w-5 text-green-600" />;
      case 'good':
        return <Heart className="h-5 w-5 text-blue-600" />;
      case 'fair':
        return <AlertTriangle className="h-5 w-5 text-yellow-600" />;
      case 'poor':
        return <XCircle className="h-5 w-5 text-red-600" />;
      default:
        return <Heart className="h-5 w-5 text-gray-600" />;
    }
  };

  const handlePhotoClick = (photo: string) => {
    setExpandedPhoto(photo);
  };

  const handleCloseExpandedPhoto = () => {
    setExpandedPhoto(null);
  };

  // Handle escape key to close expanded photo
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && expandedPhoto) {
        setExpandedPhoto(null);
      }
    };

    if (expandedPhoto) {
      document.addEventListener('keydown', handleEscape);
      document.body.style.overflow = 'hidden'; // Prevent background scrolling
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'unset';
    };
  }, [expandedPhoto]);
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-emerald-50">
      {/* Header Actions */}
      {onClose && (
        <div className="bg-white/80 backdrop-blur-md border-b border-gray-200/50 sticky top-0 z-50 no-print">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              <button
                onClick={onClose}
                className="inline-flex items-center space-x-2 px-4 py-2 text-gray-700 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors duration-200"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Back</span>
              </button>
              
              <div className="flex items-center space-x-3">
                <button
                  onClick={handleShare}
                  className="inline-flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-emerald-500 to-emerald-600 text-white font-medium rounded-lg hover:from-emerald-600 hover:to-emerald-700 transition-all duration-200 shadow-lg hover:shadow-xl"
                >
                  <Share2 className="h-4 w-4" />
                  <span>Share</span>
                </button>
                
                <button
                  onClick={handlePrint}
                  className="inline-flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-blue-500 to-blue-600 text-white font-medium rounded-lg hover:from-blue-600 hover:to-blue-700 transition-all duration-200 shadow-lg hover:shadow-xl"
                >
                  <Printer className="h-4 w-4" />
                  <span>Print</span>
                </button>
                
                <button
                  onClick={handleExportPDF}
                  disabled={isExporting}
                  className="inline-flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-amber-500 to-amber-600 text-white font-medium rounded-lg hover:from-amber-600 hover:to-amber-700 transition-all duration-200 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isExporting ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Download className="h-4 w-4" />
                  )}
                  <span>{isExporting ? 'Exporting...' : 'Export PDF'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Report Content */}
      <div id="individual-tree-report" className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-emerald-600 to-emerald-700 px-8 py-12 text-white">
            <div className="text-center">
              <TreePine className="h-16 w-16 mx-auto mb-6 text-emerald-100" />
              <h1 className="text-4xl font-bold mb-2">Tree Assessment Report</h1>
              <h2 className="text-2xl font-light mb-4">Tree #{tree.treeId || 'N/A'}</h2>
              <p className="text-emerald-200 text-sm mb-2">Primary ID: {tree.id}</p>
              <p className="text-emerald-100 text-lg">{tree.species}</p>
            </div>
          </div>

          {/* Basic Information */}
          <div className="p-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
              {/* Tree Details */}
              <div>
                <h3 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
                  <TreePine className="h-5 w-5 mr-2 text-emerald-600" />
                  Tree Information
                </h3>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Species:</span>
                    <span className="font-medium">{tree.species}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Height:</span>
                    <span className="font-medium">{tree.height.toFixed(1)}m</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Diameter:</span>
                    <span className="font-medium">{tree.diameter.toFixed(0)}cm</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Age:</span>
                    <span className="font-medium">{tree.age} years</span>
                  </div>
                  {tree.ageClassification && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">Age Classification:</span>
                      <span className="font-medium">{tree.ageClassification}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Location Details */}
              <div>
                <h3 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
                  <MapPin className="h-5 w-5 mr-2 text-blue-600" />
                  Location Information
                </h3>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Site:</span>
                    <span className="font-medium">{site?.name || tree.siteId}</span>
                  </div>
                  {site?.location && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">Location:</span>
                      <span className="font-medium">{site.location}</span>
                    </div>
                  )}
                  {tree.latitude && tree.longitude && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">Coordinates:</span>
                      <span className="font-medium text-xs">
                        {typeof tree.latitude === 'number' ? tree.latitude.toFixed(6) : 'N/A'}, {typeof tree.longitude === 'number' ? tree.longitude.toFixed(6) : 'N/A'}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-gray-600">Assessment Date:</span>
                    <span className="font-medium">{formatDate(tree.assessmentDate)}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Health Status */}
            <div className="mb-8">
              <h3 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
                <Heart className="h-5 w-5 mr-2 text-red-500" />
                Health Assessment
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className={`border rounded-lg p-4 ${getHealthStatusColor(tree.healthStatus)}`}>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium">Overall Health</p>
                      <p className="text-2xl font-bold capitalize">{tree.healthStatus}</p>
                    </div>
                    {getHealthIcon(tree.healthStatus)}
                  </div>
                </div>
                
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-blue-600 text-sm font-medium">Condition Rating</p>
                      <p className="text-2xl font-bold text-blue-900">{tree.conditionRating}/10</p>
                    </div>
                    <div className="bg-blue-500 p-2 rounded-lg">
                      <Ruler className="h-5 w-5 text-white" />
                    </div>
                  </div>
                </div>

                <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-amber-600 text-sm font-medium">Useful Life</p>
                      <p className="text-2xl font-bold text-amber-900">{tree.usefulLifeExpectancy} years</p>
                      {tree.ageClassification && (
                        <p className="text-xs text-amber-700">{tree.ageClassification}</p>
                      )}
                    </div>
                    <div className="bg-amber-500 p-2 rounded-lg">
                      <Clock className="h-5 w-5 text-white" />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Work Required */}
            <div className="mb-8">
              <h3 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
                <FileText className="h-5 w-5 mr-2 text-purple-600" />
                Recommended Work
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { key: 'workPruning', label: 'Pruning', color: 'green' },
                  { key: 'workRemoval', label: 'Removal', color: 'red' },
                  { key: 'workTesting', label: 'Testing', color: 'blue' },
                  { key: 'workMonitoring', label: 'Monitoring', color: 'yellow' }
                ].map(({ key, label, color }) => (
                  <div key={key} className={`border rounded-lg p-4 ${
                    tree[key as keyof Tree] 
                      ? `bg-${color}-50 border-${color}-200` 
                      : 'bg-gray-50 border-gray-200'
                  }`}>
                    <div className="text-center">
                      <div className={`inline-flex items-center justify-center w-8 h-8 rounded-full mb-2 ${
                        tree[key as keyof Tree] 
                          ? `bg-${color}-500 text-white` 
                          : 'bg-gray-300 text-gray-600'
                      }`}>
                        {tree[key as keyof Tree] ? (
                          <CheckCircle className="h-4 w-4" />
                        ) : (
                          <XCircle className="h-4 w-4" />
                        )}
                      </div>
                      <p className={`text-sm font-medium ${
                        tree[key as keyof Tree] 
                          ? `text-${color}-900` 
                          : 'text-gray-600'
                      }`}>
                        {label}
                      </p>
                      <p className={`text-xs ${
                        tree[key as keyof Tree] 
                          ? `text-${color}-700` 
                          : 'text-gray-500'
                      }`}>
                        {tree[key as keyof Tree] ? 'Required' : 'Not Required'}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Photos */}
            {tree.photos && tree.photos.length > 0 && (
              <div className="mb-8">
                <h3 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
                  <Camera className="h-5 w-5 mr-2 text-indigo-600" />
                  Tree Photos
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {tree.photos.slice(0, 6).map((photo, index) => (
                    <div key={index} className="relative group cursor-pointer" onClick={() => handlePhotoClick(photo)}>
                      <img
                        src={photo}
                        alt={`Tree ${tree.id} - Photo ${index + 1}`}
                        className="w-full h-64 object-cover rounded-lg shadow-md group-hover:shadow-xl transition-all duration-200 group-hover:scale-105"
                        onError={(e) => {
                          const target = e.target as HTMLImageElement;
                          target.style.display = 'none';
                        }}
                      />
                      <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 transition-opacity duration-200 rounded-lg flex items-center justify-center">
                        <div className="bg-white bg-opacity-90 rounded-full p-3 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                          <ZoomIn className="h-6 w-6 text-gray-800" />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Additional Information */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <h3 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
                  <User className="h-5 w-5 mr-2 text-gray-600" />
                  Assessment Details
                </h3>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Tree ID:</span>
                    <span className="font-medium">{tree.id}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Assessment Date:</span>
                    <span className="font-medium">{formatDate(tree.assessmentDate)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Report Generated:</span>
                    <span className="font-medium">{formatDate(new Date().toISOString())}</span>
                  </div>
                </div>
              </div>

              {site && (
                <div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
                    <Building className="h-5 w-5 mr-2 text-gray-600" />
                    Site Details
                  </h3>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Site Name:</span>
                      <span className="font-medium">{site.name}</span>
                    </div>
                    {site.location && (
                      <div className="flex justify-between">
                        <span className="text-gray-600">Location:</span>
                        <span className="font-medium">{site.location}</span>
                      </div>
                    )}
                    {site.manager && (
                      <div className="flex justify-between">
                        <span className="text-gray-600">Manager:</span>
                        <span className="font-medium">{site.manager}</span>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="mt-8 pt-6 border-t border-gray-200 text-center text-gray-500 text-sm">
              <p>This report was generated using Tree Report Builder</p>
              <p className="mt-1">Report ID: TR-{tree.id}-{Date.now()}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Expanded Photo Modal */}
      {expandedPhoto && (
        <div className="fixed inset-0 bg-black bg-opacity-90 z-50 flex items-center justify-center p-4 no-print">
          <div className="relative max-w-7xl max-h-full w-full h-full flex items-center justify-center">
            {/* Close Button */}
            <button
              onClick={handleCloseExpandedPhoto}
              className="absolute top-4 right-4 z-10 bg-white bg-opacity-20 hover:bg-opacity-30 text-white rounded-full p-2 transition-all duration-200"
            >
              <X className="h-6 w-6" />
            </button>
            
            {/* Photo */}
            <img
              src={expandedPhoto}
              alt="Expanded tree photo"
              className="max-w-full max-h-full object-contain rounded-lg shadow-2xl"
              onClick={handleCloseExpandedPhoto}
            />
            
            {/* Instructions */}
            <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 text-white text-center">
              <p className="text-sm opacity-75">Click anywhere or press ESC to close</p>
            </div>
          </div>
        </div>
      )}
      {/* Print Styles */}
      <style jsx>{`
        @media print {
          .no-print {
            display: none !important;
          }
        }
      `}</style>
    </div>
  );
};

export const IndividualTreeReport: React.FC = () => {
  const { primaryId } = useParams<{ primaryId: string }>();
  const navigate = useNavigate();
  
  const [tree, setTree] = useState<Tree | null>(null);
  const [site, setSite] = useState<Site | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (primaryId) {
      fetchTreeData();
    }
  }, [primaryId]);

  const fetchTreeData = async () => {
    if (!primaryId) return;
    
    try {
      setLoading(true);
      setError(null);
      
      console.log(`🔍 Fetching tree data for ID: "${primaryId}"`);
      
      // First, get all sites to find which site contains this tree
      const sites = await apiService.getSites();
      
      // Try to find the tree across all sites
      let foundTree: Tree | null = null;
      let foundSite: Site | null = null;
      
      for (const siteData of sites) {
        try {
          const trees = await apiService.getTrees([siteData.id]);
          const tree = trees.find(t => t.id === primaryId);
          if (tree) {
            foundTree = tree;
            foundSite = siteData;
            break;
          }
        } catch (err) {
          console.warn(`Failed to fetch trees for site ${siteData.id}:`, err);
          continue;
        }
      }
      
      if (!foundTree) {
        throw new Error(`Tree with ID "${primaryId}" not found`);
      }
      
      setTree(foundTree);
      setSite(foundSite);
      
      console.log(`✅ Successfully loaded tree: ${foundTree.id} from site: ${foundSite?.name}`);
      
    } catch (err) {
      console.error('❌ Error fetching tree data:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch tree data');
    } finally {
      setLoading(false);
    }
  };

  const handleBack = () => {
    navigate(-1);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-emerald-50 flex items-center justify-center">
        <div className="flex items-center space-x-3">
          <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
          <span className="text-lg text-gray-700">Loading tree report...</span>
        </div>
      </div>
    );
  }

  if (error || !tree) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-emerald-50 flex items-center justify-center">
        <div className="bg-red-50 border border-red-200 rounded-lg p-6 max-w-md">
          <div className="flex items-center space-x-3">
            <AlertCircle className="h-6 w-6 text-red-600" />
            <div>
              <h3 className="text-lg font-semibold text-red-900">Error Loading Tree</h3>
              <p className="text-red-700 mt-1">{error || 'Tree not found'}</p>
              <button
                onClick={handleBack}
                className="mt-3 inline-flex items-center space-x-2 px-3 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors duration-200"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Go Back</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return <IndividualTreeReportDisplay tree={tree} site={site} onClose={handleBack} />;
};