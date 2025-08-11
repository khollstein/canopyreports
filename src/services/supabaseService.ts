import { supabase } from '../lib/supabase';
import { createClient } from '@supabase/supabase-js';
import { Site, Tree, ReportFilters } from '../types';

class SupabaseService {
  // Helper function to parse numeric values safely
  private parseNumeric(value: any): number | undefined {
    if (value === null || value === undefined || value === '') return undefined;
    const parsed = parseFloat(value);
    if (isNaN(parsed) || !isFinite(parsed)) return undefined;
    return parsed;
  }

  // Helper function to parse coordinates safely
  private parseCoordinate(value: any): number | undefined {
    if (value === null || value === undefined || value === '') return undefined;
    const parsed = parseFloat(value);
    if (isNaN(parsed) || !isFinite(parsed)) return undefined;
    
    // Validate coordinate ranges
    if (parsed < -180 || parsed > 180) return undefined;
    
    return parsed;
  }

  // Helper function to parse boolean values from various formats
  private parseBoolean(value: any): boolean {
    if (typeof value === 'boolean') return value;
    if (typeof value === 'string') {
      const lower = value.toLowerCase();
      return lower === 'yes' || lower === 'true' || lower === '1' || value === 'TRUE';
    }
    if (typeof value === 'number') return value === 1;
    return false;
  }

  // Helper to calculate condition rating from health status
  private calculateConditionRating(healthStatus: string): number {
    switch (healthStatus) {
      case 'excellent': return 9;
      case 'good': return 7;
      case 'fair': return 5;
      case 'poor': return 3;
      default: return 7;
    }
  }

  // Map health status to standardized values
  private mapHealthStatus(health: string | null): 'excellent' | 'good' | 'fair' | 'poor' {
    if (!health) return 'good';
    const healthLower = health.toLowerCase();
    if (healthLower.includes('excellent') || healthLower.includes('very good')) return 'excellent';
    if (healthLower.includes('good')) return 'good';
    if (healthLower.includes('fair') || healthLower.includes('moderate')) return 'fair';
    if (healthLower.includes('poor') || healthLower.includes('bad') || healthLower.includes('declining')) return 'poor';
    return 'good';
  }

  // Calculate age classification based on useful life expectancy
  private calculateAgeClassification(usefulLife: number): string {
    if (usefulLife > 50) return 'Young';
    if (usefulLife > 30) return 'Juvenile';
    if (usefulLife > 20) return 'Semi-mature';
    if (usefulLife > 10) return 'Mature';
    return 'Senescent';
  }

  // Helper function to normalize client site names for consistent matching
  private normalizeClientSiteName(name: string | null): string {
    if (!name) return 'unknown-site';
    return name.trim().toLowerCase();
  }

  // Helper function to map database row to Site interface
  private mapSiteData(row: any): Site {
    return {
      id: this.normalizeClientSiteName(row.client_site_name),
      name: row.client_site_name,
      location: row.address || row.description || 'Location not specified',
      manager: row.site_manager_name || 'Manager not specified',
      createdAt: row.date_added || new Date().toISOString().split('T')[0],
      status: this.parseBoolean(row.archived) ? 'inactive' : 'active',
      latitude: this.parseCoordinate(row.lat),
      longitude: this.parseCoordinate(row.lon)
    };
  }

  // Helper function to map database row to Tree interface
  private mapTreeData(row: any): Tree {
    // Parse photos if they exist
    let photos: string[] = [];
    if (row.photos) {
      try {
        photos = typeof row.photos === 'string' ? JSON.parse(row.photos) : row.photos;
        if (!Array.isArray(photos)) {
          photos = [row.photos];
        }
      } catch {
        photos = [row.photos];
      }
    }
    if (row.photo_url && !photos.includes(row.photo_url)) {
      photos.push(row.photo_url);
    }

    // Parse numeric values with proper fallbacks
    const usefulLifeExpectancy = this.parseNumeric(row.useful_life_expectancy_yrs) || 30;
    const height = this.parseNumeric(row.tree_height_est_m) || 0;
    const diameter = this.parseNumeric(row.dbh_cm) || this.parseNumeric(row.dbh_cm_total) || 0;
    const age = this.parseNumeric(row.tree_age) || Math.max(1, Math.floor(Math.random() * 20) + 5);

    const healthStatus = this.mapHealthStatus(row.health);

    // Parse coordinates with validation
    const latitude = this.parseCoordinate(row.latitude);
    const longitude = this.parseCoordinate(row.longitude);

    // Validate coordinate ranges
    const isValidLat = latitude !== undefined && latitude >= -90 && latitude <= 90;
    const isValidLng = longitude !== undefined && longitude >= -180 && longitude <= 180;

    return {
      id: row.primary_id, // Primary key for trees
      treeId: row.tree_id, // Human readable tree number
      siteId: this.normalizeClientSiteName(row.client_site_name), // Normalized key for consistent matching
      species: row.species || row.common_name || row.latin_name || 'Unknown Species',
      height: height,
      diameter: diameter,
      usefulLifeExpectancy: usefulLifeExpectancy,
      ageClassification: this.calculateAgeClassification(usefulLifeExpectancy),
      healthStatus: healthStatus,
      plantedDate: row.date_added || new Date().toISOString().split('T')[0],
      lastInspection: row.last_inspection_date || row.date_added || new Date().toISOString().split('T')[0],
      age: age,
      latitude: isValidLat ? latitude : undefined,
      longitude: isValidLng ? longitude : undefined,
      photos: photos,
      observations: row.observations || row.observation_comments || '',
      recommendedWorks: row.recommended_works || row.work_comments || '',
      riskRating: row.risk_rating || 'Low',
      structuralCondition: row.structure || 'Good',
      canopySpread: this.parseNumeric(row.canopy_spread_est_m),
      inspectionCycle: row.inspection_cycle || 'Annual',
      nextInspectionDate: row.next_inspection_date || '',
      estimatedCostOfWorks: this.parseNumeric(row.estimated_cost_of_works),
      targets: row.targets || row.target || '',
      ownership: row.ownership || '',
      origin: row.origin || '',
      habitat: row.habitat || '',
      form: row.form || '',
      dbhCm: diameter,
      heightRange: row.height_range || '',
      canopySpreadRange: row.canopy_spread_range_m || '',
      assessedTreePart: row.assessed_tree_part || '',
      consequenceOfFailure: row.consequence_of_failure || '',
      likelihoodOfFailure: row.likelihood_of_failure || '',
      likelihoodOfImpactingTarget: row.likelihood_of_impacting_target || '',
      monitor: this.parseBoolean(row.monitor),
      observationComments: row.observation_comments || '',
      workPruning: this.parseBoolean(row.work_pruning),
      workRemoval: this.parseBoolean(row.work_removal),
      workTesting: this.parseBoolean(row.work_testing),
      workExclusion: this.parseBoolean(row.work_exclusion),
      workMonitoring: this.parseBoolean(row.work_monitoring),
      workComments: row.work_comments || '',
      locationDetails: row.location_details || row.location || '',
      stemType: row.stem_type || '',
      numberOfStems: this.parseNumeric(row.number_of_stems),
      srzRadiusM: this.parseNumeric(row.srz_radius_m),
      nrzRadiusM: this.parseNumeric(row.nrz_radius_m),
      // Add assessment date for reports
      assessmentDate: row.last_inspection_date || row.date_added || new Date().toISOString().split('T')[0],
      // Add condition rating for reports
      conditionRating: this.calculateConditionRating(healthStatus)
    };
  }

  async getSites(): Promise<Site[]> {
    try {
      const { data, error } = await supabase
        .from('client_site_data')
        .select(`
          client_site_name,
          address,
          description,
          site_manager_name,
          lat,
          lon,
          date_added,
          archived
        `)
        .order('client_site_name');

      if (error) {
        console.error('❌ Error fetching sites:', error);
        throw error;
      }

      const sites = data?.map(row => this.mapSiteData(row)) || [];
      
      return sites;
    } catch (error) {
      console.error('❌ Failed to fetch sites:', error);
      throw new Error(`Failed to fetch sites: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async getTrees(filters: ReportFilters): Promise<Tree[]> {
    try {
      let query = supabase
        .from('trees')
        .select(`
          primary_id,
          tree_id,
          species,
          latin_name,
          common_name,
          dbh_cm,
          dbh_cm_total,
          tree_height_est_m,
          height_range,
          health,
          structure,
          tree_age,
          useful_life_expectancy_yrs,
          client_site_name,
          latitude,
          longitude,
          photos,
          photo_url,
          observations,
          observation_comments,
          recommended_works,
          work_comments,
          risk_rating,
          canopy_spread_est_m,
          inspection_cycle,
          last_inspection_date,
          next_inspection_date,
          estimated_cost_of_works,
          targets,
          target,
          ownership,
          origin,
          habitat,
          form,
          canopy_spread_range_m,
          assessed_tree_part,
          consequence_of_failure,
          likelihood_of_failure,
          likelihood_of_impacting_target,
          monitor,
          work_pruning,
          work_removal,
          work_testing,
          work_exclusion,
          work_monitoring,
          location_details,
          stem_type,
          number_of_stems,
          srz_radius_m,
          nrz_radius_m,
          date_added
        `)
        .order('primary_id');

      // Apply server-side filters
      if (filters.siteIds && filters.siteIds.length > 0) {
        query = query.in('client_site_name', filters.siteIds);
      }
      if (filters.treeSpecies && filters.treeSpecies.length > 0) {
        query = query.in('species', filters.treeSpecies);
      }
      if (filters.healthStatus && filters.healthStatus.length > 0) {
        query = query.in('health', filters.healthStatus);
      }
      if (filters.dateRange?.start) {
        query = query.gte('last_inspection_date', filters.dateRange.start);
      }
      if (filters.dateRange?.end) {
        query = query.lte('last_inspection_date', filters.dateRange.end);
      }

      if (filters.searchTerm) {
        const searchTerm = `%${filters.searchTerm}%`;
        query = query.or(`species.ilike.${searchTerm},common_name.ilike.${searchTerm},latin_name.ilike.${searchTerm},client_site_name.ilike.${searchTerm}`);
      }

      const { data, error } = await query;

      if (error) {
        console.error('❌ Error fetching trees:', error);
        throw error;
      }

      const trees = data?.map(row => this.mapTreeData(row)) || [];
      
      return trees;
    } catch (error) {
      console.error('❌ Failed to fetch trees:', error);
      throw new Error(`Failed to fetch trees: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async getTreeById(treeId: string): Promise<Tree | null> {
    console.log(`🌳 Fetching tree ${treeId} from Supabase...`);
    
    try {
      const { data, error } = await supabase
        .from('trees')
        .select('*')
        .eq('primary_id', treeId)
        .single();

      if (error) {
        if (error.code === 'PGRST116') {
          return null;
        }
        console.error('❌ Error fetching tree:', error);
        throw error;
      }

      console.log(`✅ Retrieved tree ${treeId} from Supabase`);
      return data ? this.mapTreeData(data) : null;
    } catch (error) {
      console.error(`❌ Failed to fetch tree ${treeId}:`, error);
      throw new Error(`Failed to fetch tree: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async getSiteById(siteId: string): Promise<Site | null> {
    console.log(`🏢 Fetching site ${siteId} from Supabase...`);
    
    try {
      const { data, error } = await supabase
        .from('client_site_data')
        .select('*')
        .eq('client_site_name', siteId)
        .single();

      if (error) {
        if (error.code === 'PGRST116') {
          return null;
        }
        console.error('❌ Error fetching site:', error);
        throw error;
      }

      console.log(`✅ Retrieved site ${siteId} from Supabase`);
      return data ? this.mapSiteData(data) : null;
    } catch (error) {
      console.error(`❌ Failed to fetch site ${siteId}:`, error);
      throw new Error(`Failed to fetch site: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async getFilteredData(filters: ReportFilters): Promise<{ sites: Site[]; trees: Tree[] }> {
    try {
      // Get all sites for the filter panel
      const sites = await this.getSites();
      
      // Get trees with server-side filtering
      const trees = await this.getTrees(filters);

      return { sites, trees };
    } catch (error) {
      console.error('❌ Error in getFilteredData:', error);
      throw error;
    }
  }

  async testConnection(supabaseUrl: string, supabaseAnonKey: string): Promise<{ success: boolean; message: string; tables?: any[] }> {
    try {
      if (!supabaseUrl || !supabaseAnonKey ||
          supabaseUrl.includes('your-project-id') ||
          supabaseAnonKey.includes('your-anon-public-key')) {
        return {
          success: false,
          message: 'Supabase credentials are not properly configured. Please provide valid Supabase credentials.'
        };
      }

      const testSupabase = createClient(supabaseUrl, supabaseAnonKey);

      console.log('🔍 Testing Supabase connection...');

      // Test connection by fetching a small amount of data
      const [sitesResult, treesResult, treesCountResult] = await Promise.allSettled([
        testSupabase.from('client_site_data').select('client_site_id, client_site_name, address, lat, lon').limit(5),
        testSupabase.from('trees').select('primary_id, tree_id, species, client_site_name, latitude, longitude, tree_height_est_m, dbh_cm, health').limit(5),
        testSupabase.from('trees').select('primary_id', { count: 'exact', head: true })
      ]);

      const tables = [];
      let successCount = 0;

      if (sitesResult.status === 'fulfilled' && !sitesResult.value.error) {
        tables.push({
          name: 'client_site_data',
          recordCount: sitesResult.value.data?.length || 0,
          columns: ['client_site_id', 'client_site_name', 'address', 'lat', 'lon', 'site_manager_name', 'description'],
          sampleData: sitesResult.value.data?.slice(0, 3)
        });
        successCount++;
      }

      if (treesResult.status === 'fulfilled' && !treesResult.value.error) {
        const totalCount = treesCountResult.status === 'fulfilled' && !treesCountResult.value.error
          ? treesCountResult.value.count || 0
          : treesResult.value.data?.length || 0;

        tables.push({
          name: 'trees',
          recordCount: totalCount,
          columns: ['primary_id', 'species', 'client_site_name', 'latitude', 'longitude', 'tree_height_est_m', 'dbh_cm', 'health', '...and many more'],
          sampleData: treesResult.value.data?.slice(0, 3).map(tree => ({
            id: tree.primary_id,
            species: tree.species,
            site: tree.client_site_name,
            coordinates: tree.latitude && tree.longitude ? `${tree.latitude}, ${tree.longitude}` : 'No coordinates',
            height: tree.tree_height_est_m ? `${tree.tree_height_est_m}m` : 'N/A',
            diameter: tree.dbh_cm ? `${tree.dbh_cm}cm` : 'N/A',
            health: tree.health || 'N/A'
          }))
        });
        successCount++;
      }

      if (successCount > 0) {
        return {
          success: true,
          message: `Supabase connection successful! Found ${tables.find(t => t.name === 'client_site_data')?.recordCount || 0} sites and ${tables.find(t => t.name === 'trees')?.recordCount || 0} trees`,
          tables: tables
        };
      } else {
        const sitesError = sitesResult.status === 'fulfilled' ? sitesResult.value.error : sitesResult.reason;
        const treesError = treesResult.status === 'fulfilled' ? treesResult.value.error : treesResult.reason;
        return {
          success: false,
          message: `Supabase connection failed. Error: ${sitesError?.message || treesError?.message || 'Unknown error'}`
        };
      }

    } catch (error) {
      return {
        success: false,
        message: `Supabase connection failed: ${error instanceof Error ? error.message : 'Unknown error'}`
      };
    }
  }
}

export const supabaseService = new SupabaseService();