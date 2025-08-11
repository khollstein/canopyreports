import React, { useState } from 'react';
import { Tree, Site } from '../../types';
import { TreePine, FileText, Download, Eye, Search, Filter, Users, Building } from 'lucide-react';
import { IndividualTreeReportDisplay } from './IndividualTreeReport';
import { exportToPDF } from '../../utils/pdfExport';

interface TreeReportSelectorProps {
  trees: Tree[];
  sites: Site[];
}

export const TreeReportSelector: React.FC<TreeReportSelectorProps> = ({ trees, sites }) => {
  const [selectedTree, setSelectedTree] = useState<Tree | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSite, setSelectedSite] = useState<string>('');
  const [selectedHealthStatus, setSelectedHealthStatus] = useState<string>('');
  const [isGeneratingBulk, setIsGeneratingBulk] = useState(false);
  const [bulkGenerationType, setBulkGenerationType] = useState<'all' | 'site'>('all');
  const [generationProgress, setGenerationProgress] = useState({ current: 0, total: 0 });

  // Filter trees based on search and filters
  const filteredTrees = trees.filter(tree => {
    const matchesSearch = tree.species.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         tree.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         tree.siteId.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesSite = !selectedSite || tree.siteId === selectedSite;
    const matchesHealth = !selectedHealthStatus || tree.healthStatus === selectedHealthStatus;
    
    return matchesSearch && matchesSite && matchesHealth;
  });

  // Group trees by site for bulk generation
  const treesBySite = sites.map(site => ({
    site,
    trees: filteredTrees.filter(tree => tree.siteId === site.id)
  })).filter(group => group.trees.length > 0);

  const handleViewReport = (tree: Tree) => {
    setSelectedTree(tree);
  };

  const handleCloseReport = () => {
    setSelectedTree(null);
  };

  const handleGenerateIndividualPDF = async (tree: Tree): Promise<boolean> => {
    try {
      console.log(`📄 Generating PDF for tree: ${tree.id}`);
      
      // Create a temporary container for the report
      const tempContainer = document.createElement('div');
      tempContainer.id = 'temp-tree-report';
      tempContainer.style.position = 'absolute';
      tempContainer.style.left = '-9999px';
      tempContainer.style.top = '0';
      tempContainer.style.width = '210mm'; // A4 width
      tempContainer.style.backgroundColor = 'white';
      document.body.appendChild(tempContainer);

      // Render the tree report component into the temp container
      const { createRoot } = await import('react-dom/client');
      const root = createRoot(tempContainer);
      
      const site = sites.find(s => s.id === tree.siteId);
      
      // Create a promise that resolves when the component is rendered
      await new Promise<void>((resolve) => {
        root.render(
          React.createElement(IndividualTreeReportDisplay, {
            tree: tree,
            site: site,
            onClose: () => {}
          })
        );
        
        // Wait for the component to render
        setTimeout(resolve, 1000);
      });

      // Generate PDF from the temp container
      const filename = `tree-report-${tree.id}-${Date.now()}.pdf`;
      await exportToPDF('temp-tree-report', filename);
      
      // Clean up
      root.unmount();
      document.body.removeChild(tempContainer);
      
      console.log(`✅ Successfully generated PDF for tree: ${tree.id}`);
      return true;
    } catch (error) {
      console.error(`❌ Failed to generate PDF for tree ${tree.id}:`, error);
      return false;
    }
  };

  const handleGenerateBulkPDFs = async () => {
    if (filteredTrees.length === 0) {
      alert('No trees to generate reports for.');
      return;
    }

    const treesToProcess = bulkGenerationType === 'all' 
      ? filteredTrees 
      : treesBySite.flatMap(group => group.trees);

    const confirmMessage = bulkGenerationType === 'all' 
      ? `Generate individual PDF reports for all ${treesToProcess.length} trees? This may take several minutes.`
      : `Generate individual PDF reports for trees grouped by site? This will create reports for ${treesToProcess.length} trees across ${treesBySite.length} sites.`;

    if (!confirm(confirmMessage)) {
      return;
    }

    setIsGeneratingBulk(true);
    setGenerationProgress({ current: 0, total: treesToProcess.length });
    
    let successCount = 0;
    let failureCount = 0;

    try {
      console.log(`🚀 Starting bulk PDF generation for ${treesToProcess.length} trees`);
      
      for (let i = 0; i < treesToProcess.length; i++) {
        const tree = treesToProcess[i];
        
        console.log(`📄 Processing tree ${i + 1} of ${treesToProcess.length}: ${tree.id}`);
        setGenerationProgress({ current: i + 1, total: treesToProcess.length });
        
        try {
          const success = await handleGenerateIndividualPDF(tree);
          if (success) {
            successCount++;
          } else {
            failureCount++;
          }
        } catch (error) {
          console.error(`Failed to generate PDF for tree ${tree.id}:`, error);
          failureCount++;
        }
        
        // Add a small delay between generations to prevent overwhelming the browser
        if (i < treesToProcess.length - 1) {
          await new Promise(resolve => setTimeout(resolve, 500));
        }
      }
      
      const message = `Bulk PDF generation complete!\n\nSuccessful: ${successCount}\nFailed: ${failureCount}\nTotal: ${treesToProcess.length}`;
      alert(message);
      console.log(`✅ Bulk generation complete: ${successCount} success, ${failureCount} failures`);
      
    } catch (error) {
      console.error('❌ Bulk PDF generation failed:', error);
      alert(`Bulk PDF generation failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setIsGeneratingBulk(false);
      setGenerationProgress({ current: 0, total: 0 });
    }
  };

  const getHealthStatusColor = (status: string) => {
    switch (status) {
      case 'excellent':
        return 'bg-green-100 text-green-800';
      case 'good':
        return 'bg-blue-100 text-blue-800';
      case 'fair':
        return 'bg-yellow-100 text-yellow-800';
      case 'poor':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getAgeClassificationColor = (classification?: string) => {
    switch (classification) {
      case 'Young':
        return 'bg-green-100 text-green-800';
      case 'Juvenile':
        return 'bg-blue-100 text-blue-800';
      case 'Semi-mature':
        return 'bg-yellow-100 text-yellow-800';
      case 'Mature':
        return 'bg-orange-100 text-orange-800';
      case 'Senescent':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const uniqueSites = [...new Set(trees.map(tree => tree.siteId))];
  const healthStatuses = ['excellent', 'good', 'fair', 'poor'];

  if (selectedTree) {
    const site = sites.find(s => s.id === selectedTree.siteId);
    return (
      <IndividualTreeReportDisplay
        tree={selectedTree}
        site={site}
        onClose={handleCloseReport}
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gray-800 rounded-xl shadow-lg border border-gray-700 p-4 md:p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3">
            <div className="bg-gradient-to-br from-emerald-500 to-emerald-600 p-3 rounded-lg">
              <FileText className="h-6 w-6 text-white" />
            </div>
            <div>
              <h2 className="text-xl md:text-2xl font-bold text-gray-100">Individual Tree Reports</h2>
              <p className="text-gray-400 text-sm md:text-base">Generate detailed reports for individual trees</p>
            </div>
          </div>
          
          <div className="flex flex-col sm:flex-row items-center space-y-2 sm:space-y-0 sm:space-x-3">
            {/* Bulk Generation Type Toggle */}
            <div className="flex items-center space-x-2 bg-gray-700 rounded-lg p-1">
              <button
                onClick={() => setBulkGenerationType('all')}
                className={`px-3 py-1 rounded-md text-sm font-medium transition-colors duration-200 ${
                  bulkGenerationType === 'all'
                    ? 'bg-gray-800 text-gray-100 shadow-sm'
                    : 'text-gray-400 hover:text-gray-200'
                }`}
              >
                <Users className="h-4 w-4 inline mr-1" />
                All Trees
              </button>
              <button
                onClick={() => setBulkGenerationType('site')}
                className={`px-3 py-1 rounded-md text-sm font-medium transition-colors duration-200 ${
                  bulkGenerationType === 'site'
                    ? 'bg-gray-800 text-gray-100 shadow-sm'
                    : 'text-gray-400 hover:text-gray-200'
                }`}
              >
                <Building className="h-4 w-4 inline mr-1" />
                By Site
              </button>
            </div>

            <button
              onClick={handleGenerateBulkPDFs}
              disabled={isGeneratingBulk || filteredTrees.length === 0}
              className="inline-flex items-center space-x-2 px-3 md:px-4 py-2 bg-gradient-to-r from-amber-500 to-amber-600 text-white font-medium rounded-lg hover:from-amber-600 hover:to-amber-700 transition-all duration-200 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed text-sm"
            >
              {isGeneratingBulk ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  <span className="hidden sm:inline">Generating... ({generationProgress.current}/{generationProgress.total})</span>
                  <span className="sm:hidden">Gen...</span>
                </>
              ) : (
                <>
                  <Download className="h-4 w-4" />
                  <span>
                    {bulkGenerationType === 'all' 
                      ? `All PDFs (${filteredTrees.length})`
                      : `By Site (${treesBySite.length})`
                    }
                  </span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search trees..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-gray-700 border border-gray-600 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-colors duration-200 text-gray-100 placeholder-gray-400"
            />
          </div>

          <select
            value={selectedSite}
            onChange={(e) => setSelectedSite(e.target.value)}
            className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-colors duration-200 text-gray-100"
          >
            <option value="">All Sites</option>
            {uniqueSites.map(siteId => (
              <option key={siteId} value={siteId}>{siteId}</option>
            ))}
          </select>

          <select
            value={selectedHealthStatus}
            onChange={(e) => setSelectedHealthStatus(e.target.value)}
            className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-colors duration-200 text-gray-100"
          >
            <option value="">All Health Status</option>
            {healthStatuses.map(status => (
              <option key={status} value={status} className="capitalize">{status}</option>
            ))}
          </select>

          <div className="flex items-center text-sm text-gray-400">
            <Filter className="h-4 w-4 mr-1" />
            {filteredTrees.length} of {trees.length} trees
          </div>
        </div>

        {/* Bulk Generation Preview */}
        {bulkGenerationType === 'site' && treesBySite.length > 0 && (
          <div className="mt-4 p-4 bg-blue-900/20 border border-blue-700/30 rounded-lg">
            <h4 className="text-sm font-medium text-blue-300 mb-2">Site Grouping Preview:</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 text-sm">
              {treesBySite.map(({ site, trees }) => (
                <div key={site.id} className="flex justify-between items-center bg-gray-800 px-3 py-2 rounded border border-gray-700">
                  <span className="text-gray-300 truncate">{site.name}</span>
                  <span className="text-blue-400 font-medium">{trees.length} trees</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Progress Bar */}
        {isGeneratingBulk && (
          <div className="mt-4 p-4 bg-amber-900/20 border border-amber-700/30 rounded-lg">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-amber-300">Generating PDFs...</span>
              <span className="text-sm text-amber-400">{generationProgress.current} / {generationProgress.total}</span>
            </div>
            <div className="w-full bg-amber-800 rounded-full h-2">
              <div 
                className="bg-amber-500 h-2 rounded-full transition-all duration-300"
                style={{ 
                  width: `${generationProgress.total > 0 ? (generationProgress.current / generationProgress.total) * 100 : 0}%` 
                }}
              ></div>
            </div>
          </div>
        )}
      </div>

      {/* Tree List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredTrees.map((tree) => {
          const site = sites.find(s => s.id === tree.siteId);
          
          return (
            <div key={tree.id} className="bg-gray-800 rounded-xl shadow-lg border border-gray-700 overflow-hidden hover:shadow-xl transition-shadow duration-200">
              <div className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <div className="bg-emerald-100 p-2 rounded-lg">
                      <TreePine className="h-5 w-5 text-emerald-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-100">Tree {tree.id}</h3>
                      <p className="text-sm text-gray-400 truncate max-w-[150px]" title={tree.species}>
                        {tree.species}
                      </p>
                    </div>
                  </div>
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${getHealthStatusColor(tree.healthStatus)}`}>
                    {tree.healthStatus}
                  </span>
                </div>

                <div className="space-y-2 mb-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">Site:</span>
                    <span className="text-gray-100 font-medium truncate max-w-[120px]" title={site?.name || tree.siteId}>
                      {site?.name || tree.siteId}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">Height:</span>
                    <span className="text-gray-100">{tree.height.toFixed(1)}m</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">Diameter:</span>
                    <span className="text-gray-100">{tree.diameter.toFixed(0)}cm</span>
                  </div>
                  {tree.age && (
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-400">Age:</span>
                      <span className="text-gray-100">{tree.age} years</span>
                    </div>
                  )}
                  {tree.ageClassification && (
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-400">Age Class:</span>
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${getAgeClassificationColor(tree.ageClassification)}`}>
                        {tree.ageClassification}
                      </span>
                    </div>
                  )}
                </div>

                <div className="flex space-x-2">
                  <button
                    onClick={() => handleViewReport(tree)}
                    className="flex-1 inline-flex items-center justify-center space-x-2 px-3 py-2 bg-gradient-to-r from-blue-500 to-blue-600 text-white text-sm font-medium rounded-lg hover:from-blue-600 hover:to-blue-700 transition-all duration-200"
                  >
                    <Eye className="h-4 w-4" />
                    <span>View</span>
                  </button>
                  
                  <button
                    onClick={() => handleGenerateIndividualPDF(tree)}
                    disabled={isGeneratingBulk}
                    className="flex-1 inline-flex items-center justify-center space-x-2 px-3 py-2 bg-gradient-to-r from-emerald-500 to-emerald-600 text-white text-sm font-medium rounded-lg hover:from-emerald-600 hover:to-emerald-700 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Download className="h-4 w-4" />
                    <span>PDF</span>
                  </button>
                </div>

                {/* Debug info for development */}
                {import.meta.env.DEV && (
                  <div className="mt-2 text-xs text-gray-500 border-t border-gray-700 pt-2">
                    Primary ID: {tree.id} | Tree ID: {tree.treeId || 'N/A'}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {filteredTrees.length === 0 && (
        <div className="bg-gray-800 rounded-xl shadow-lg border border-gray-700 p-8 text-center">
          <TreePine className="h-12 w-12 text-gray-500 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-100 mb-2">No Trees Found</h3>
          <p className="text-gray-400">
            {trees.length === 0 
              ? 'No trees available. Please check your data connection.'
              : 'No trees match your current filters. Try adjusting your search criteria.'
            }
          </p>
        </div>
      )}
    </div>
  );
};