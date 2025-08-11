import { useState, useEffect } from 'react';
import { Site, Tree, ReportFilters } from '../types';
import { supabaseService } from '../services/supabaseService';
import { useMemo } from 'react';

export const useReportData = (filters: ReportFilters) => {
  const [sites, setSites] = useState<Site[]>([]);
  const [trees, setTrees] = useState<Tree[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Memoize filters to prevent unnecessary re-renders
  const memoizedFilters = useMemo(() => JSON.stringify(filters), [filters]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);
        
        const data = await supabaseService.getFilteredData(filters);
        
        setSites(data.sites);
        setTrees(data.trees);
        
        console.log(`✅ useReportData: Loaded ${data.sites.length} sites, ${data.trees.length} trees`);
      } catch (err) {
        console.error('❌ useReportData: Error fetching data:', err);
        setError(err instanceof Error ? err.message : 'Failed to fetch data');
        
        // Set empty arrays on error to prevent infinite loading
        setSites([]);
        setTrees([]);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [memoizedFilters]);

  return { sites, trees, loading, error };
};