import React, { useState, useMemo } from 'react';
import { ChevronUp, ChevronDown } from 'lucide-react';
import { Site, Tree } from '../../types';
import { format } from 'date-fns';

interface DataTableProps {
  sites: Site[];
  trees: Tree[];
}

type SortField = 'species' | 'height' | 'usefulLifeExpectancy' | 'ageClassification' | 'diameter' | 'healthStatus' | 'siteName';
type SortDirection = 'asc' | 'desc';

export const DataTable: React.FC<DataTableProps> = ({ sites, trees }) => {
  const [sortField, setSortField] = useState<SortField>('species');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Memoize enriched trees data
  const enrichedTrees = useMemo(() => 
    trees.map(tree => ({
      ...tree,
      siteName: sites.find(site => site.id === tree.siteId)?.name || 'Unknown Site'
    })), [trees, sites]
  );

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  // Memoize sorted and paginated data
  const { sortedTrees, totalPages, paginatedTrees } = useMemo(() => {
    const sorted = [...enrichedTrees].sort((a, b) => {
      let aValue: any, bValue: any;
      
      switch (sortField) {
        case 'species':
          aValue = a.species;
          bValue = b.species;
          break;
        case 'height':
          aValue = a.height;
          bValue = b.height;
          break;
        case 'usefulLifeExpectancy':
          aValue = a.usefulLifeExpectancy;
          bValue = b.usefulLifeExpectancy;
          break;
        case 'ageClassification':
          aValue = a.ageClassification || '';
          bValue = b.ageClassification || '';
          break;
        case 'diameter':
          aValue = a.diameter;
          bValue = b.diameter;
          break;
        case 'healthStatus':
          aValue = a.healthStatus;
          bValue = b.healthStatus;
          break;
        case 'siteName':
          aValue = a.siteName;
          bValue = b.siteName;
          break;
        default:
          aValue = a.species;
          bValue = b.species;
      }

      if (typeof aValue === 'string' && typeof bValue === 'string') {
        return sortDirection === 'asc' 
          ? aValue.localeCompare(bValue)
          : bValue.localeCompare(aValue);
      }

      return sortDirection === 'asc' ? aValue - bValue : bValue - aValue;
    });

    const totalPages = Math.ceil(sorted.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const paginated = sorted.slice(startIndex, startIndex + itemsPerPage);

    return { sortedTrees: sorted, totalPages, paginatedTrees: paginated };
  }, [enrichedTrees, sortField, sortDirection, currentPage, itemsPerPage]);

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

  const SortIcon = ({ field }: { field: SortField }) => {
    if (sortField !== field) {
      return <div className="w-4 h-4" />;
    }
    return sortDirection === 'asc' ? 
      <ChevronUp className="w-4 h-4" /> : 
      <ChevronDown className="w-4 h-4" />;
  };

  const startIndex = (currentPage - 1) * itemsPerPage;

  return (
    <div className="bg-gray-800 rounded-xl shadow-lg border border-gray-700 overflow-hidden">
      <div className="px-4 md:px-6 py-4 border-b border-gray-700">
        <h3 className="text-lg font-semibold text-gray-100">Tree Data Table</h3>
        <p className="text-sm text-gray-400 mt-1">
          Showing {startIndex + 1}-{Math.min(startIndex + itemsPerPage, sortedTrees.length)} of {sortedTrees.length} trees
        </p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-700">
            <tr>
              <th 
                className="px-4 md:px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider cursor-pointer hover:bg-gray-600 transition-colors duration-200"
                onClick={() => handleSort('siteName')}
              >
                <div className="flex items-center space-x-1">
                  <span>Site</span>
                  <SortIcon field="siteName" />
                </div>
              </th>
              <th 
                className="px-4 md:px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider cursor-pointer hover:bg-gray-600 transition-colors duration-200"
                onClick={() => handleSort('species')}
              >
                <div className="flex items-center space-x-1">
                  <span>Species</span>
                  <SortIcon field="species" />
                </div>
              </th>
              <th 
                className="px-4 md:px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider cursor-pointer hover:bg-gray-600 transition-colors duration-200"
                onClick={() => handleSort('height')}
              >
                <div className="flex items-center space-x-1">
                  <span>Height (m)</span>
                  <SortIcon field="height" />
                </div>
              </th>
              <th 
                className="px-4 md:px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider cursor-pointer hover:bg-gray-600 transition-colors duration-200"
                onClick={() => handleSort('diameter')}
              >
                <div className="flex items-center space-x-1">
                  <span>Diameter (cm)</span>
                  <SortIcon field="diameter" />
                </div>
              </th>
              <th 
                className="px-4 md:px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider cursor-pointer hover:bg-gray-600 transition-colors duration-200"
                onClick={() => handleSort('usefulLifeExpectancy')}
              >
                <div className="flex items-center space-x-1">
                  <span>Useful Life (years)</span>
                  <SortIcon field="usefulLifeExpectancy" />
                </div>
              </th>
              <th 
                className="px-4 md:px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider cursor-pointer hover:bg-gray-600 transition-colors duration-200"
                onClick={() => handleSort('ageClassification')}
              >
                <div className="flex items-center space-x-1">
                  <span>Age Class</span>
                  <SortIcon field="ageClassification" />
                </div>
              </th>
              <th 
                className="px-4 md:px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider cursor-pointer hover:bg-gray-600 transition-colors duration-200"
                onClick={() => handleSort('healthStatus')}
              >
                <div className="flex items-center space-x-1">
                  <span>Health Status</span>
                  <SortIcon field="healthStatus" />
                </div>
              </th>
              <th className="px-4 md:px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                Last Inspection
              </th>
            </tr>
          </thead>
          <tbody className="bg-gray-800 divide-y divide-gray-700">
            {paginatedTrees.map((tree) => (
              <tr key={tree.id} className="hover:bg-gray-700 transition-colors duration-200">
                <td className="px-4 md:px-6 py-4 whitespace-nowrap">
                  <div className="text-sm font-medium text-gray-100">{tree.siteName}</div>
                </td>
                <td className="px-4 md:px-6 py-4">
                  <div className="text-sm text-gray-100 max-w-xs">
                    <div className="truncate" title={tree.species}>{tree.species}</div>
                  </div>
                </td>
                <td className="px-4 md:px-6 py-4 whitespace-nowrap">
                  <div className="text-sm text-gray-100">{tree.height.toFixed(1)}</div>
                </td>
                <td className="px-4 md:px-6 py-4 whitespace-nowrap">
                  <div className="text-sm text-gray-100">{tree.diameter.toFixed(0)}</div>
                </td>
                <td className="px-4 md:px-6 py-4 whitespace-nowrap">
                  <div className="text-sm text-gray-100">{tree.usefulLifeExpectancy}</div>
                </td>
                <td className="px-4 md:px-6 py-4 whitespace-nowrap">
                  {tree.ageClassification ? (
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getAgeClassificationColor(tree.ageClassification)}`}>
                      {tree.ageClassification}
                    </span>
                  ) : (
                    <span className="text-gray-500 text-xs">Not specified</span>
                  )}
                </td>
                <td className="px-4 md:px-6 py-4 whitespace-nowrap">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${getHealthStatusColor(tree.healthStatus)}`}>
                    {tree.healthStatus}
                  </span>
                </td>
                <td className="px-4 md:px-6 py-4 whitespace-nowrap">
                  <div className="text-sm text-gray-100">
                    {format(new Date(tree.lastInspection), 'MMM dd, yyyy')}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="bg-gray-800 px-4 md:px-6 py-3 border-t border-gray-700 flex flex-col sm:flex-row items-center justify-between space-y-2 sm:space-y-0">
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
              disabled={currentPage === 1}
              className="px-3 py-1 text-sm text-gray-400 hover:text-gray-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Previous
            </button>
            
            <div className="flex items-center space-x-1">
              {[...Array(totalPages)].map((_, i) => {
                const page = i + 1;
                return (
                  <button
                    key={page}
                    onClick={() => setCurrentPage(page)}
                    className={`px-3 py-1 text-sm rounded-md transition-colors duration-200 ${
                      currentPage === page
                        ? 'bg-blue-600 text-white'
                        : 'text-gray-300 hover:bg-gray-700'
                    }`}
                  >
                    {page}
                  </button>
                );
              })}
            </div>
            
            <button
              onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
              disabled={currentPage === totalPages}
              className="px-3 py-1 text-sm text-gray-400 hover:text-gray-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
};