import React, { useState, useMemo } from 'react';
import { ArrowLeft, Download, Printer, Share2, TreePine, BarChart3, MapPin, Calendar, DollarSign, Activity, AlertTriangle, CheckCircle, Clock, Target, Scissors, Eye, Shield, FileText, Building, Navigation, Camera, ExternalLink } from 'lucide-react';
import { Site, Tree } from '../../types';
import { format } from 'date-fns';
import { exportToPDF } from '../../utils/pdfExport';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';

interface SiteReportProps {
  site: Site;
  trees: Tree[];
  onClose: () => void;
}

export const SiteReport: React.FC<SiteReportProps> = ({ site, trees, onClose }) => {
  const [isExporting, setIsExporting] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const treesPerPage = 50; // Manageable chunk size for performance

  // Calculate site statistics
  const siteStats = useMemo(() => {
    const totalTrees = trees.length;
    
    // Health distribution
    const healthDistribution = {
      excellent: trees.filter(t => t.healthStatus === 'excellent').length,
      good: trees.filter(t => t.healthStatus === 'good').length,
      fair: trees.filter(t => t.healthStatus === 'fair').length,
      poor: trees.filter(t => t.healthStatus === 'poor').length
    };
    
    // Species distribution
    const speciesCount = trees.reduce((acc, tree) => {
      acc[tree.species] = (acc[tree.species] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    
    const topSpecies = Object.entries(speciesCount)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 10)
      .map(([name, value]) => ({ name, value }));
    
    // Risk distribution
    const riskDistribution = {
      high: trees.filter(t => t.riskRating?.toLowerCase().includes('high')).length,
      medium: trees.filter(t => t.riskRating?.toLowerCase().includes('medium')).length,
      low: trees.filter(t => t.riskRating?.toLowerCase().includes('low')).length
    };
    
    // Work requirements
    const workRequired = {
      pruning: trees.filter(t => t.workPruning).length,
      removal: trees.filter(t => t.workRemoval).length,
      testing: trees.filter(t => t.workTesting).length,
      monitoring: trees.filter(t => t.workMonitoring).length
    };
    
    // Financial summary
    const totalEstimatedCost = trees.reduce((sum, tree) => sum + (tree.estimatedCostOfWorks || 0), 0);
    
    // Age and size statistics
    const avgAge = totalTrees > 0 ? trees.reduce((sum, tree) => sum + tree.age, 0) / totalTrees : 0;
    const avgHeight = totalTrees > 0 ? trees.reduce((sum, tree) => sum + tree.height, 0) / totalTrees : 0;
    const avgDiameter = totalTrees > 0 ? trees.reduce((sum, tree) => sum + tree.diameter, 0) / totalTrees : 0;
    
    // Most recent inspection
    const lastInspection = trees.reduce((latest, tree) => {
      const treeDate = new Date(tree.lastInspection);
      return treeDate > latest ? treeDate : latest;
    }, new Date(0));
    
    return {
      totalTrees,
      healthDistribution,
      topSpecies,
      riskDistribution,
      workRequired,
      totalEstimatedCost,
      avgAge,
      avgHeight,
      avgDiameter,
      lastInspection: lastInspection.getTime() > 0 ? lastInspection : null
    };
  }, [trees]);

  // Paginated trees for performance
  const paginatedTrees = useMemo(() => {
    const startIndex = (currentPage - 1) * treesPerPage;
    return trees.slice(startIndex, startIndex + treesPerPage);
  }, [trees, currentPage, treesPerPage]);

  const totalPages = Math.ceil(trees.length / treesPerPage);

  const handleExportPDF = async () => {
    try {
      setIsExporting(true);
      const filename = `site-report-${site.id}-${Date.now()}.pdf`;
      await exportToPDF('site-report-content', filename);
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

  const handleShare = () => {
    const url = `${window.location.origin}/site/${site.id}`;
    navigator.clipboard.writeText(url);
    alert('Site report URL copied to clipboard!');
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

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-AU', {
      style: 'currency',
      currency: 'AUD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  const formatDate = (date: Date) => {
    return format(date, 'dd MMM yyyy');
  };

  // Chart data
  const healthChartData = [
    { name: 'Excellent', value: siteStats.healthDistribution.excellent, color: '#059669' },
    { name: 'Good', value: siteStats.healthDistribution.good, color: '#3B82F6' },
    { name: 'Fair', value: siteStats.healthDistribution.fair, color: '#D97706' },
    { name: 'Poor', value: siteStats.healthDistribution.poor, color: '#DC2626' }
  ].filter(item => item.value > 0);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-emerald-50">
      {/* Header Actions */}
      <div className="bg-white/80 backdrop-blur-md border-b border-gray-200/50 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <button
              onClick={onClose}
              className="inline-flex items-center space-x-2 px-4 py-2 text-gray-700 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors duration-200"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back to Site Reports</span>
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
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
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
      <div id="site-report-content" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="space-y-8">
          {/* Report Header */}
          <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
            <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-8 py-6 text-white">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-3xl font-bold">Site Tree Assessment Report</h1>
                  <p className="text-blue-100 mt-2">{site.name}</p>
                </div>
                <div className="text-right">
                  <p className="text-blue-100">Report Date</p>
                  <p className="text-xl font-semibold">{formatDate(new Date())}</p>
                </div>
              </div>
            </div>
            
            <div className="px-8 py-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="flex items-center space-x-3">
                  <div className="bg-blue-100 p-3 rounded-lg">
                    <Building className="h-6 w-6 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Site Location</p>
                    <p className="font-semibold text-gray-900">{site.location}</p>
                  </div>
                </div>
                
                <div className="flex items-center space-x-3">
                  <div className="bg-emerald-100 p-3 rounded-lg">
                    <TreePine className="h-6 w-6 text-emerald-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Total Trees</p>
                    <p className="font-semibold text-gray-900">{siteStats.totalTrees}</p>
                  </div>
                </div>
                
                <div className="flex items-center space-x-3">
                  <div className="bg-amber-100 p-3 rounded-lg">
                    <DollarSign className="h-6 w-6 text-amber-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Estimated Works Cost</p>
                    <p className="font-semibold text-gray-900">{formatCurrency(siteStats.totalEstimatedCost)}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Summary Statistics */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-6 border border-blue-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-blue-600 text-sm font-medium">Average Age</p>
                  <p className="text-2xl font-bold text-blue-900">{siteStats.avgAge.toFixed(1)} years</p>
                </div>
                <div className="bg-blue-500 p-3 rounded-lg">
                  <Clock className="h-6 w-6 text-white" />
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-br from-emerald-50 to-emerald-100 rounded-xl p-6 border border-emerald-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-emerald-600 text-sm font-medium">Average Height</p>
                  <p className="text-2xl font-bold text-emerald-900">{siteStats.avgHeight.toFixed(1)}m</p>
                </div>
                <div className="bg-emerald-500 p-3 rounded-lg">
                  <TreePine className="h-6 w-6 text-white" />
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-br from-amber-50 to-amber-100 rounded-xl p-6 border border-amber-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-amber-600 text-sm font-medium">Average Diameter</p>
                  <p className="text-2xl font-bold text-amber-900">{siteStats.avgDiameter.toFixed(1)}m</p>
                </div>
                <div className="bg-amber-500 p-3 rounded-lg">
                  <Target className="h-6 w-6 text-white" />
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl p-6 border border-purple-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-purple-600 text-sm font-medium">Last Inspection</p>
                  <p className="text-lg font-bold text-purple-900">
                    {siteStats.lastInspection ? formatDate(siteStats.lastInspection) : 'N/A'}
                  </p>
                </div>
                <div className="bg-purple-500 p-3 rounded-lg">
                  <Calendar className="h-6 w-6 text-white" />
                </div>
              </div>
            </div>
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Health Status Distribution */}
            <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Health Status Distribution</h3>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={healthChartData}
                    cx="50%"
                    cy="50%"
                    outerRadius={100}
                    dataKey="value"
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  >
                    {healthChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>

            {/* Top Species */}
            <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Top Tree Species</h3>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={siteStats.topSpecies}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="name" tick={{ fontSize: 12 }} angle={-45} textAnchor="end" height={80} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="value" fill="#3B82F6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Work Requirements Summary */}
          <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-6">Work Requirements Summary</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-blue-600 text-sm font-medium">Pruning Required</p>
                    <p className="text-2xl font-bold text-blue-900">{siteStats.workRequired.pruning}</p>
                  </div>
                  <div className="bg-blue-500 p-2 rounded-lg">
                    <Scissors className="h-5 w-5 text-white" />
                  </div>
                </div>
              </div>

              <div className="bg-red-50 rounded-lg p-4 border border-red-200">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-red-600 text-sm font-medium">Removal Required</p>
                    <p className="text-2xl font-bold text-red-900">{siteStats.workRequired.removal}</p>
                  </div>
                  <div className="bg-red-500 p-2 rounded-lg">
                    <AlertTriangle className="h-5 w-5 text-white" />
                  </div>
                </div>
              </div>

              <div className="bg-amber-50 rounded-lg p-4 border border-amber-200">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-amber-600 text-sm font-medium">Testing Required</p>
                    <p className="text-2xl font-bold text-amber-900">{siteStats.workRequired.testing}</p>
                  </div>
                  <div className="bg-amber-500 p-2 rounded-lg">
                    <Shield className="h-5 w-5 text-white" />
                  </div>
                </div>
              </div>

              <div className="bg-emerald-50 rounded-lg p-4 border border-emerald-200">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-emerald-600 text-sm font-medium">Monitoring Required</p>
                    <p className="text-2xl font-bold text-emerald-900">{siteStats.workRequired.monitoring}</p>
                  </div>
                  <div className="bg-emerald-500 p-2 rounded-lg">
                    <Eye className="h-5 w-5 text-white" />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Tree Inventory Table */}
          <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Tree Inventory</h3>
                <p className="text-sm text-gray-500 mt-1">
                  Showing {((currentPage - 1) * treesPerPage) + 1}-{Math.min(currentPage * treesPerPage, trees.length)} of {trees.length} trees
                </p>
              </div>
              
              {totalPages > 1 && (
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                    disabled={currentPage === 1}
                    className="px-3 py-1 text-sm text-gray-500 hover:text-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Previous
                  </button>
                  
                  <span className="text-sm text-gray-700">
                    Page {currentPage} of {totalPages}
                  </span>
                  
                  <button
                    onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                    disabled={currentPage === totalPages}
                    className="px-3 py-1 text-sm text-gray-500 hover:text-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Next
                  </button>
                </div>
              )}
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tree ID</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Species</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Height (m)</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Diameter (m)</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Age</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Health</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Risk</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Est. Cost</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {paginatedTrees.map((tree) => (
                    <tr key={tree.id} className="hover:bg-gray-50 transition-colors duration-200">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">{tree.id}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-gray-900 max-w-xs truncate" title={tree.species}>
                          {tree.species}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{tree.height.toFixed(1)}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{tree.diameter.toFixed(1)}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{tree.age}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${getHealthStatusColor(tree.healthStatus)}`}>
                          {tree.healthStatus}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{tree.riskRating || 'N/A'}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          {tree.estimatedCostOfWorks ? formatCurrency(tree.estimatedCostOfWorks) : 'N/A'}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Report Footer */}
          <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6">
            <div className="text-center text-gray-500 text-sm">
              <p>This report was generated on {formatDate(new Date())} using AppSheet Report Builder</p>
              <p className="mt-1">Site: {site.name} | Report ID: {`SITE-${site.id}-${Date.now()}`}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};