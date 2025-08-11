import React, { useState } from 'react';
import { FilterPanel } from '../Filters/FilterPanel';
import { ReportVisualization } from '../Reports/ReportVisualization';
import { DataTable } from '../Reports/DataTable';
import { TreeReportSelector } from '../Reports/TreeReportSelector';
import { SiteReportSelector } from '../Reports/SiteReportSelector';
import { ReportFilters } from '../../types';
import { useReportData } from '../../hooks/useReportData';
import { exportToPDF } from '../../utils/pdfExport';
import { Loader2, Share2, AlertCircle, RefreshCw, BarChart3, Table, FileText, Building, Copy, Check, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

type ReportView = 'overview' | 'table' | 'individual' | 'sites';

export const ReportBuilder: React.FC = () => {
  const navigate = useNavigate();
  const [filters, setFilters] = useState<ReportFilters>({
    siteIds: [],
    treeSpecies: [],
    healthStatus: [],
    dateRange: {
      start: '2023-01-01',
      end: new Date().toISOString().split('T')[0]
    }
  });

  const [activeView, setActiveView] = useState<ReportView>('overview');
  const { sites, trees, loading, error } = useReportData(filters);
  const [isExporting, setIsExporting] = useState(false);
  const [shareStatus, setShareStatus] = useState<'idle' | 'copied' | 'error'>('idle');

  const handleExportPDF = async () => {
    try {
      setIsExporting(true);
      const contentId = activeView === 'individual' ? 'individual-tree-report' : 
                       activeView === 'sites' ? 'site-report-content' : 'report-content';
      await exportToPDF(contentId, `report-${activeView}-${Date.now()}.pdf`);
    } catch (error) {
      console.error('Export failed:', error);
      alert('Failed to export PDF. Please try again.');
    } finally {
      setIsExporting(false);
    }
  };

  const handleShareReport = async () => {
    try {
      setShareStatus('idle');
      
      // Create a shareable URL with current filters encoded
      const shareableFilters = {
        siteIds: filters.siteIds,
        treeSpecies: filters.treeSpecies,
        healthStatus: filters.healthStatus,
        dateRange: filters.dateRange,
        view: activeView
      };
      
      // Encode the filters as URL parameters
      const params = new URLSearchParams();
      params.set('filters', btoa(JSON.stringify(shareableFilters)));
      
      const shareUrl = `${window.location.origin}${window.location.pathname}?${params.toString()}`;
      
      // Try to use the modern clipboard API
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(shareUrl);
      } else {
        // Fallback for older browsers or non-HTTPS
        const textArea = document.createElement('textarea');
        textArea.value = shareUrl;
        textArea.style.position = 'fixed';
        textArea.style.left = '-999999px';
        textArea.style.top = '-999999px';
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        document.execCommand('copy');
        textArea.remove();
      }
      
      setShareStatus('copied');
      
      // Reset status after 3 seconds
      setTimeout(() => {
        setShareStatus('idle');
      }, 3000);
      
    } catch (error) {
      console.error('Failed to copy to clipboard:', error);
      setShareStatus('error');
      
      // Show fallback alert with the URL
      const shareableFilters = {
        siteIds: filters.siteIds,
        treeSpecies: filters.treeSpecies,
        healthStatus: filters.healthStatus,
        dateRange: filters.dateRange,
        view: activeView
      };
      
      const params = new URLSearchParams();
      params.set('filters', btoa(JSON.stringify(shareableFilters)));
      const shareUrl = `${window.location.origin}${window.location.pathname}?${params.toString()}`;
      
      prompt('Copy this URL to share the report:', shareUrl);
      
      setTimeout(() => {
        setShareStatus('idle');
      }, 3000);
    }
  };

  const handleRefreshData = () => {
    setFilters(prev => ({ ...prev }));
  };

  const handleBackToMap = () => {
    navigate('/');
  };

  // Load filters from URL on component mount
  React.useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const encodedFilters = urlParams.get('filters');
    
    if (encodedFilters) {
      try {
        const decodedFilters = JSON.parse(atob(encodedFilters));
        if (decodedFilters.siteIds || decodedFilters.treeSpecies || decodedFilters.healthStatus) {
          setFilters({
            siteIds: decodedFilters.siteIds || [],
            treeSpecies: decodedFilters.treeSpecies || [],
            healthStatus: decodedFilters.healthStatus || [],
            dateRange: decodedFilters.dateRange || filters.dateRange
          });
          
          if (decodedFilters.view && ['overview', 'table', 'individual', 'sites'].includes(decodedFilters.view)) {
            setActiveView(decodedFilters.view);
          }
          
          console.log('✅ Loaded filters from shared URL:', decodedFilters);
        }
      } catch (error) {
        console.warn('Failed to parse shared filters from URL:', error);
      }
    }
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-emerald-50 flex items-center justify-center">
        <div className="flex items-center space-x-3">
          <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
          <span className="text-lg text-gray-700">Loading report data...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-emerald-50 flex items-center justify-center">
        <div className="bg-red-50 border border-red-200 rounded-lg p-6 max-w-md">
          <div className="flex items-center space-x-3">
            <AlertCircle className="h-6 w-6 text-red-600" />
            <div>
              <h3 className="text-lg font-semibold text-red-900">Error Loading Data</h3>
              <p className="text-red-700 mt-1">{error}</p>
              <button
                onClick={handleRefreshData}
                className="mt-3 inline-flex items-center space-x-2 px-3 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors duration-200"
              >
                <RefreshCw className="h-4 w-4" />
                <span>Retry</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const hasData = sites.length > 0 || trees.length > 0;

  return (
    <div className="min-h-screen bg-gray-900">
      {/* Header */}
      <div className="bg-gray-800/90 backdrop-blur-md border-b border-gray-700/50 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <button
              onClick={handleBackToMap}
              className="inline-flex items-center space-x-2 px-4 py-2 text-gray-300 hover:text-gray-100 hover:bg-gray-700 rounded-lg transition-colors duration-200"
            >
              <ArrowLeft className="h-4 w-4" />
              <span className="hidden sm:inline">Back to Map</span>
            </button>
            
            <div className="flex items-center space-x-2">
              <div className="bg-gradient-to-br from-blue-600 to-blue-700 p-2 rounded-lg">
                <FileText className="h-5 w-5 md:h-6 md:w-6 text-white" />
              </div>
              <div>
                <h1 className="text-lg md:text-xl font-bold text-gray-100">Report Builder</h1>
                <p className="text-xs md:text-sm text-gray-400 hidden sm:block">Generate comprehensive tree reports</p>
              </div>
            </div>
            
            <div className="w-16 md:w-32"></div> {/* Spacer for centering */}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="space-y-8">
          {/* Filters */}
          <FilterPanel
            sites={sites}
            trees={trees}
            filters={filters}
            onFiltersChange={setFilters}
          />

          {/* Report Type Selector */}
          <div className="bg-gray-800 rounded-xl shadow-lg border border-gray-700 p-4 md:p-6">
            <h3 className="text-lg font-semibold text-gray-100 mb-4">Report Type</h3>
            <div className="grid grid-cols-2 md:flex md:flex-wrap gap-2 md:gap-4">
              <button
                onClick={() => setActiveView('overview')}
                className={`inline-flex items-center space-x-2 px-4 py-2 rounded-lg font-medium transition-all duration-200 ${
                  activeView === 'overview'
                    ? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-lg'
                    : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                }`}
              >
                <BarChart3 className="h-4 w-4" />
                <span className="text-sm md:text-base">Overview</span>
              </button>
              
              <button
                onClick={() => setActiveView('table')}
                className={`inline-flex items-center space-x-2 px-4 py-2 rounded-lg font-medium transition-all duration-200 ${
                  activeView === 'table'
                    ? 'bg-gradient-to-r from-emerald-500 to-emerald-600 text-white shadow-lg'
                    : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                }`}
              >
                <Table className="h-4 w-4" />
                <span className="text-sm md:text-base">Table</span>
              </button>
              
              <button
                onClick={() => setActiveView('sites')}
                className={`inline-flex items-center space-x-2 px-4 py-2 rounded-lg font-medium transition-all duration-200 ${
                  activeView === 'sites'
                    ? 'bg-gradient-to-r from-purple-500 to-purple-600 text-white shadow-lg'
                    : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                }`}
              >
                <Building className="h-4 w-4" />
                <span className="text-sm md:text-base">Sites</span>
              </button>
              
              <button
                onClick={() => setActiveView('individual')}
                className={`inline-flex items-center space-x-2 px-4 py-2 rounded-lg font-medium transition-all duration-200 ${
                  activeView === 'individual'
                    ? 'bg-gradient-to-r from-amber-500 to-amber-600 text-white shadow-lg'
                    : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                }`}
              >
                <FileText className="h-4 w-4" />
                <span className="text-sm md:text-base">Trees</span>
              </button>
            </div>
          </div>

          {/* Report Actions */}
          {activeView !== 'individual' && activeView !== 'sites' && (
            <div className="flex flex-col sm:flex-row justify-end space-y-2 sm:space-y-0 sm:space-x-4">
              <button
                onClick={handleShareReport}
                disabled={shareStatus === 'copied'}
                className={`inline-flex items-center space-x-2 px-4 py-2 font-medium rounded-lg transition-all duration-200 shadow-lg hover:shadow-xl ${
                  shareStatus === 'copied'
                    ? 'bg-green-500 text-white'
                    : shareStatus === 'error'
                    ? 'bg-red-500 text-white'
                    : 'bg-gradient-to-r from-emerald-500 to-emerald-600 text-white hover:from-emerald-600 hover:to-emerald-700'
                }`}
              >
                {shareStatus === 'copied' ? (
                  <>
                    <Check className="h-4 w-4" />
                    <span className="text-sm md:text-base">Link Copied!</span>
                  </>
                ) : shareStatus === 'error' ? (
                  <>
                    <AlertCircle className="h-4 w-4" />
                    <span className="text-sm md:text-base">Copy Failed</span>
                  </>
                ) : (
                  <>
                    <Share2 className="h-4 w-4" />
                    <span className="text-sm md:text-base">Share Report</span>
                  </>
                )}
              </button>
              
              <button
                onClick={handleExportPDF}
                disabled={isExporting}
                className="inline-flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-amber-500 to-amber-600 text-white font-medium rounded-lg hover:from-amber-600 hover:to-amber-700 transition-all duration-200 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isExporting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <span className="text-sm md:text-base">Export PDF</span>
                )}
              </button>
            </div>
          )}

          {/* Report Content */}
          <div id="report-content" className="space-y-8">
            {hasData ? (
              <>
                {activeView === 'overview' && <ReportVisualization sites={sites} trees={trees} />}
                {activeView === 'table' && <DataTable sites={sites} trees={trees} />}
                {activeView === 'sites' && <SiteReportSelector sites={sites} trees={trees} />}
                {activeView === 'individual' && <TreeReportSelector trees={trees} sites={sites} />}
              </>
            ) : (
              <div className="bg-gray-800 rounded-xl shadow-lg border border-gray-700 p-8 text-center">
                <div className="text-gray-400">
                  <AlertCircle className="h-12 w-12 mx-auto mb-4 text-gray-500" />
                  <h3 className="text-lg font-semibold mb-2 text-gray-300">No Data Available</h3>
                  <p className="text-sm">
                    {sites.length === 0 
                      ? 'No sites could be loaded. Please check your API settings and try again.'
                      : 'Please select one or more sites from the filters above to view tree data.'
                    }
                  </p>
                  <button
                    onClick={handleRefreshData}
                    className="mt-4 inline-flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200"
                  >
                    <RefreshCw className="h-4 w-4" />
                    <span>Refresh Data</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};