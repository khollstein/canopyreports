import React, { useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import { TrendingUp, TreePine, MapPin, Activity } from 'lucide-react';
import { Site, Tree, ChartDataPoint } from '../../types';

interface ReportVisualizationProps {
  sites: Site[];
  trees: Tree[];
}

export const ReportVisualization: React.FC<ReportVisualizationProps> = ({ sites, trees }) => {
  // Memoize expensive calculations
  const chartData = useMemo(() => {
    const speciesData: ChartDataPoint[] = trees.reduce((acc, tree) => {
      const existing = acc.find(item => item.name === tree.species);
      if (existing) {
        existing.value += 1;
      } else {
        acc.push({ name: tree.species, value: 1 });
      }
      return acc;
    }, [] as ChartDataPoint[]);

    const healthStatusData: ChartDataPoint[] = trees.reduce((acc, tree) => {
      const existing = acc.find(item => item.name === tree.healthStatus);
      if (existing) {
        existing.value += 1;
      } else {
        acc.push({ 
          name: tree.healthStatus, 
          value: 1,
          color: tree.healthStatus === 'excellent' ? '#059669' :
                 tree.healthStatus === 'good' ? '#3B82F6' :
                 tree.healthStatus === 'fair' ? '#D97706' : '#DC2626'
        });
      }
      return acc;
    }, [] as ChartDataPoint[]);

    const siteTreeCounts = sites.map(site => ({
      name: site.name,
      trees: trees.filter(tree => tree.siteId === site.id).length,
      avgHeight: trees.filter(tree => tree.siteId === site.id)
        .reduce((sum, tree) => sum + tree.height, 0) / 
        Math.max(1, trees.filter(tree => tree.siteId === site.id).length)
    }));

    return { speciesData, healthStatusData, siteTreeCounts };
  }, [sites, trees]);

  const stats = useMemo(() => ({
    avgHeight: trees.length > 0 ? trees.reduce((sum, tree) => sum + tree.height, 0) / trees.length : 0,
    avgUsefulLifeExpectancy: trees.length > 0 ? trees.reduce((sum, tree) => sum + tree.usefulLifeExpectancy, 0) / trees.length : 0,
    totalTrees: trees.length,
    activeSites: sites.filter(site => site.status === 'active').length
  }), [sites, trees]);

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        <div className="bg-gradient-to-br from-blue-900/20 to-blue-800/20 rounded-xl p-4 md:p-6 border border-blue-700/30">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-400 text-xs md:text-sm font-medium">Total Trees</p>
              <p className="text-xl md:text-2xl font-bold text-blue-300">{stats.totalTrees}</p>
            </div>
            <div className="bg-blue-500 p-2 md:p-3 rounded-lg">
              <TreePine className="h-4 w-4 md:h-6 md:w-6 text-white" />
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-emerald-900/20 to-emerald-800/20 rounded-xl p-4 md:p-6 border border-emerald-700/30">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-emerald-400 text-xs md:text-sm font-medium">Active Sites</p>
              <p className="text-xl md:text-2xl font-bold text-emerald-300">{stats.activeSites}</p>
            </div>
            <div className="bg-emerald-500 p-2 md:p-3 rounded-lg">
              <MapPin className="h-4 w-4 md:h-6 md:w-6 text-white" />
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-amber-900/20 to-amber-800/20 rounded-xl p-4 md:p-6 border border-amber-700/30">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-amber-400 text-xs md:text-sm font-medium">Avg Height</p>
              <p className="text-xl md:text-2xl font-bold text-amber-300">{stats.avgHeight.toFixed(1)}m</p>
            </div>
            <div className="bg-amber-500 p-2 md:p-3 rounded-lg">
              <TrendingUp className="h-4 w-4 md:h-6 md:w-6 text-white" />
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-purple-900/20 to-purple-800/20 rounded-xl p-4 md:p-6 border border-purple-700/30">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-purple-400 text-xs md:text-sm font-medium">Avg Useful Life</p>
              <p className="text-xl md:text-2xl font-bold text-purple-300">{stats.avgUsefulLifeExpectancy.toFixed(1)} years</p>
            </div>
            <div className="bg-purple-500 p-2 md:p-3 rounded-lg">
              <Activity className="h-4 w-4 md:h-6 md:w-6 text-white" />
            </div>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Species Distribution */}
        <div className="bg-gray-800 rounded-xl shadow-lg border border-gray-700 p-4 md:p-6">
          <h3 className="text-lg font-semibold text-gray-100 mb-4">Tree Species Distribution</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={chartData.speciesData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#9CA3AF' }} />
              <YAxis tick={{ fontSize: 12, fill: '#9CA3AF' }} />
              <Tooltip 
                contentStyle={{
                  backgroundColor: '#1F2937',
                  border: '1px solid #374151',
                  borderRadius: '8px',
                  boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                  color: '#F3F4F6'
                }}
              />
              <Bar dataKey="value" fill="#3B82F6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Health Status Distribution */}
        <div className="bg-gray-800 rounded-xl shadow-lg border border-gray-700 p-4 md:p-6">
          <h3 className="text-lg font-semibold text-gray-100 mb-4">Health Status Distribution</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={chartData.healthStatusData}
                cx="50%"
                cy="50%"
                outerRadius={100}
                dataKey="value"
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                labelStyle={{ fill: '#F3F4F6', fontSize: '12px' }}
              >
                {chartData.healthStatusData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip 
                contentStyle={{
                  backgroundColor: '#1F2937',
                  border: '1px solid #374151',
                  borderRadius: '8px',
                  boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                  color: '#F3F4F6'
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Site Comparison */}
        <div className="bg-gray-800 rounded-xl shadow-lg border border-gray-700 p-4 md:p-6 lg:col-span-2">
          <h3 className="text-lg font-semibold text-gray-100 mb-4">Trees per Site & Average Height</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={chartData.siteTreeCounts}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#9CA3AF' }} />
              <YAxis yAxisId="left" tick={{ fontSize: 12, fill: '#9CA3AF' }} />
              <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 12, fill: '#9CA3AF' }} />
              <Tooltip 
                contentStyle={{
                  backgroundColor: '#1F2937',
                  border: '1px solid #374151',
                  borderRadius: '8px',
                  boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                  color: '#F3F4F6'
                }}
              />
              <Bar yAxisId="left" dataKey="trees" fill="#059669" radius={[4, 4, 0, 0]} name="Tree Count" />
              <Bar yAxisId="right" dataKey="avgHeight" fill="#D97706" radius={[4, 4, 0, 0]} name="Avg Height (m)" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};