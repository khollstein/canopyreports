import { useMemo } from 'react';
import { Site, Tree } from '../types';

export const useDashboardStats = (sites: Site[], trees: Tree[]) => {
  const stats = useMemo(() => ({
    totalTrees: trees.length,
    activeSites: sites.filter(site => site.status === 'active').length,
    treesNeedingWork: trees.filter(tree =>
      tree.workPruning || tree.workRemoval || tree.workTesting || tree.workMonitoring
    ).length,
    healthDistribution: {
      excellent: trees.filter(t => t.healthStatus === 'excellent').length,
      good: trees.filter(t => t.healthStatus === 'good').length,
      fair: trees.filter(t => t.healthStatus === 'fair').length,
      poor: trees.filter(t => t.healthStatus === 'poor').length
    }
  }), [sites, trees]);

  return stats;
};
