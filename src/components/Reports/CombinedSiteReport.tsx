import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, 
  Download, 
  Printer, 
  Share2, 
  Building, 
  TreePine, 
  Calendar, 
  Loader2, 
  AlertCircle,
  FileText,
  Users
} from 'lucide-react';
import { Tree, Site } from '../../types';
import { apiService } from '../../services/apiService';
import { format } from 'date-fns';
import { exportToPDF } from '../../utils/pdfExport';
import { IndividualTreeReportDisplay } from './IndividualTreeReport';

export const CombinedSiteReport: React.FC = () => {
  const { siteId } = useParams<{ siteId: string }>();
  const navigate = useNavigate();
  
  const [site, setSite] = useState<Site | null>(null);
  const [trees, setTrees] = useState<Tree[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isExporting, setIsExporting] = useState(false);

  useEffect(() => {
    if (siteId) {
      fetchSiteData();
    }
  }, [siteId]);

  const fetchSiteData = async () => {
    if (!siteId) return;
    
    try {
      setLoading(true);
      setError(null);
      
      console.log(`🔍 Fetching data for site: "${siteId}"`);
      
      // Decode the site ID in case it was URL encoded
      const decodedSiteId = decodeURIComponent(siteId);
      console.log(`🔍 Decoded site ID: "${decodedSiteId}"`);
      
      // Fetch site and trees data
      const [sitesData, treesData] = await Promise.all([
        apiService.getSites(),
        apiService.getTrees([decodedSiteId])
      ]);
      
      const foundSite = sitesData.find(s => s.id === decodedSiteId || s.name === decodedSiteId);
      if (!foundSite) {
        throw new Error(`Site "${decodedSiteId}" not found`);
      }
      
      setSite(foundSite);
      setTrees(treesData);
      
      console.log(`✅ Successfully loaded site: ${foundSite.name} with ${treesData.length} trees`);
      
    } catch (err) {
      console.error('❌ Error fetching site data:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch site data');
    } finally {
      setLoading(false);
    }
  };

  const handleExportPDF = async () => {
    try {
      setIsExporting(true);
      const filename = `combined-site-report-${siteId}-${Date.now()}.pdf`;
      await exportToPDF('combined-site-report', filename);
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
      const url = `${window.location.origin}/site/${siteId}/combined-report`;
      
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
      const url = `${window.location.origin}/site/${siteId}/combined-report`;
      prompt('Copy this URL to share the report:', url);
    }
  };

  const handleBack = () => {
    navigate(-1);
  };

  const formatDate = (dateString: string) => {
    try {
      return format(new Date(dateString), 'dd MMM yyyy');
    } catch {
      return dateString;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-emerald-50 flex items-center justify-center">
        <div className="flex items-center space-x-3">
          <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
          <span className="text-lg text-gray-700">Loading site report...</span>
        </div>
      </div>
    );
  }

  if (error || !site) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-emerald-50 flex items-center justify-center">
        <div className="bg-red-50 border border-red-200 rounded-lg p-6 max-w-md">
          <div className="flex items-center space-x-3">
            <AlertCircle className="h-6 w-6 text-red-600" />
            <div>
              <h3 className="text-lg font-semibold text-red-900">Error Loading Site</h3>
              <p className="text-red-700 mt-1">{error || 'Site not found'}</p>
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-emerald-50">
      {/* Header Actions */}
      <div className="bg-white/80 backdrop-blur-md border-b border-gray-200/50 sticky top-0 z-50 no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <button
              onClick={handleBack}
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

      {/* Report Content */}
      <div id="combined-site-report" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="space-y-8">
          {/* Cover Page */}
          <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden page-break-after">
            <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-8 py-12 text-white text-center">
              <div className="max-w-2xl mx-auto">
                <Building className="h-16 w-16 mx-auto mb-6 text-blue-100" />
                <h1 className="text-4xl font-bold mb-4">Combined Site Tree Report</h1>
                <h2 className="text-2xl font-light mb-6">{site.name}</h2>
                <div className="bg-blue-800/30 rounded-lg p-6 backdrop-blur-sm">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
                    <div>
                      <TreePine className="h-8 w-8 mx-auto mb-2 text-blue-200" />
                      <p className="text-3xl font-bold">{trees.length}</p>
                      <p className="text-blue-200">Trees</p>
                    </div>
                    <div>
                      <Calendar className="h-8 w-8 mx-auto mb-2 text-blue-200" />
                      <p className="text-lg font-semibold">{formatDate(new Date().toISOString())}</p>
                      <p className="text-blue-200">Report Date</p>
                    </div>
                    <div>
                      <FileText className="h-8 w-8 mx-auto mb-2 text-blue-200" />
                      <p className="text-lg font-semibold">Combined</p>
                      <p className="text-blue-200">Report Type</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="px-8 py-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">Site Information</h3>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Location:</span>
                      <span className="font-medium">{site.location}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Manager:</span>
                      <span className="font-medium">{site.manager}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Status:</span>
                      <span className={`px-2 py-1 rounded text-sm font-medium ${
                        site.status === 'active' 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-gray-100 text-gray-800'
                      }`}>
                        {site.status}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Created:</span>
                      <span className="font-medium">{formatDate(site.createdAt)}</span>
                    </div>
                  </div>
                </div>
                
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">Report Summary</h3>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Total Trees:</span>
                      <span className="font-medium">{trees.length}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Report ID:</span>
                      <span className="font-medium text-xs">COMB-{site.id}-{Date.now()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Generated:</span>
                      <span className="font-medium">{formatDate(new Date().toISOString())}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Individual Tree Reports */}
          {trees.map((tree, index) => (
            <div key={tree.id} className="page-break-before">
              <IndividualTreeReportDisplay
                tree={tree}
                site={site}
                onClose={() => {}} // No close button needed in combined report
              />
              
              {/* Page separator (except for last tree) */}
              {index < trees.length - 1 && (
                <div className="h-8 border-b-2 border-dashed border-gray-300 my-8 flex items-center justify-center no-print">
                  <span className="bg-white px-4 text-sm text-gray-500">
                    Tree {index + 1} of {trees.length} • Next: {trees[index + 1]?.species}
                  </span>
                </div>
              )}
            </div>
          ))}

          {/* Summary Page */}
          <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-8 page-break-before">
            <div className="text-center mb-8">
              <Users className="h-12 w-12 mx-auto mb-4 text-blue-600" />
              <h2 className="text-2xl font-bold text-gray-900">Report Summary</h2>
              <p className="text-gray-600 mt-2">Combined tree assessment for {site.name}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              {/* Health Distribution */}
              {['excellent', 'good', 'fair', 'poor'].map(status => {
                const count = trees.filter(tree => tree.healthStatus === status).length;
                const percentage = trees.length > 0 ? ((count / trees.length) * 100).toFixed(1) : '0';
                const color = status === 'excellent' ? 'emerald' :
                             status === 'good' ? 'blue' :
                             status === 'fair' ? 'yellow' : 'red';
                
                return (
                  <div key={status} className={`bg-${color}-50 border border-${color}-200 rounded-lg p-4`}>
                    <div className="text-center">
                      <p className={`text-2xl font-bold text-${color}-900`}>{count}</p>
                      <p className={`text-sm text-${color}-700 capitalize`}>{status}</p>
                      <p className={`text-xs text-${color}-600`}>{percentage}%</p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Key Statistics</h3>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Average Height:</span>
                    <span className="font-medium">
                      {trees.length > 0 ? (trees.reduce((sum, tree) => sum + tree.height, 0) / trees.length).toFixed(1) : '0'}m
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Average Age:</span>
                    <span className="font-medium">
                      {trees.length > 0 ? (trees.reduce((sum, tree) => sum + tree.age, 0) / trees.length).toFixed(1) : '0'} years
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Species Count:</span>
                    <span className="font-medium">{new Set(trees.map(tree => tree.species)).size}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Trees Needing Work:</span>
                    <span className="font-medium">
                      {trees.filter(tree => tree.workPruning || tree.workRemoval || tree.workTesting || tree.workMonitoring).length}
                    </span>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Report Information</h3>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Site:</span>
                    <span className="font-medium">{site.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Total Pages:</span>
                    <span className="font-medium">{trees.length + 2}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Generated:</span>
                    <span className="font-medium">{formatDate(new Date().toISOString())}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Report Type:</span>
                    <span className="font-medium">Combined Site Report</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-gray-200 text-center text-gray-500 text-sm">
              <p>This combined report contains individual assessments for all {trees.length} trees at {site.name}</p>
              <p className="mt-1">Generated using Tree Report Builder • Report ID: COMB-{site.id}-{Date.now()}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Print Styles */}
      <style jsx>{`
        @media print {
          .page-break-before {
            page-break-before: always;
          }
          .page-break-after {
            page-break-after: always;
          }
          .no-print {
            display: none !important;
          }
        }
      `}</style>
    </div>
  );
};