export interface Site {
  id: string; // Now represents client_site_name (normalized)
  name: string;
  location: string;
  manager: string;
  createdAt: string;
  status: 'active' | 'inactive';
  latitude?: number;
  longitude?: number;
}

export interface Tree {
  id: string; // primary_id from trees table
  treeId?: number | null; // Human readable tree number
  siteId: string; // Now represents client_site_name (normalized)
  species: string;
  height: number;
  diameter: number; // Now in cm instead of meters
  usefulLifeExpectancy: number; // Changed from age to useful_life_expectancy
  ageClassification?: 'Young' | 'Juvenile' | 'Semi-mature' | 'Mature' | 'Senescent'; // Age classification
  healthStatus: 'excellent' | 'good' | 'fair' | 'poor';
  plantedDate: string;
  lastInspection: string;
  age?: number; // Optional numerical age if available
  // Extended properties for detailed reports
  latitude?: number;
  longitude?: number;
  photos?: string[];
  photosUrl?: string; // New field for photos_url from API
  observations?: string;
  recommendedWorks?: string;
  riskRating?: string;
  structuralCondition?: string;
  canopySpread?: number;
  inspectionCycle?: string;
  nextInspectionDate?: string;
  estimatedCostOfWorks?: number;
  targets?: string;
  ownership?: string;
  origin?: string;
  habitat?: string;
  form?: string;
  dbhCm?: number;
  heightRange?: string;
  canopySpreadRange?: string;
  treeAge?: number; // Keep this for backward compatibility if needed
  assessedTreePart?: string;
  consequenceOfFailure?: string;
  likelihoodOfFailure?: string;
  likelihoodOfImpactingTarget?: string;
  monitor?: boolean;
  observationComments?: string;
  workPruning?: boolean;
  workRemoval?: boolean;
  workTesting?: boolean;
  workExclusion?: boolean;
  workMonitoring?: boolean;
  workComments?: string;
  locationDetails?: string;
  stemType?: string;
  numberOfStems?: number;
  srzRadiusM?: number;
  nrzRadiusM?: number;
  starsLandscapeRating?: string;
  starsRetentionValue?: string;
  status?: string;
  targetType?: string;
  massPercent?: number;
  sizeProperty?: string;
  diameterRootButtressM?: number;
  linearGroup?: string;
  dcpStatus?: string;
  projectArboristStatus?: string;
  assessmentType?: string;
  userField?: string;
  daysSinceModified?: number;
  qtraCompositeKey?: string;
  qtraTor?: string;
  mxTargets?: string;
  qtraAssessedPart?: string;
  qtraAssessedTarget?: string;
  qtraRiskAssessmentOf?: string;
  qtraManual?: boolean;
  qtraProcess?: string;
  residualAssessedPart?: string;
  residualLikelihoodOfFailure?: string;
  residualLikelihoodOfImpactingTarget?: string;
  residualLikelihood?: string;
  residualConsequence?: string;
  residualRiskRating?: string;
  residualTargets?: string;
  manualOverride?: boolean;
  riskAssessment?: string;
  qtra?: string;
  treeData?: string;
  workPhc?: boolean;
  treeQty?: number;
  pohRating?: string;
  rohRating?: string;
  likelihoodRating?: string;
  riskOfHarm?: string;
  address?: string;
  location?: string;
}

export interface ReportData {
  id: string;
  title: string;
  description: string;
  createdAt: string;
  filters: ReportFilters;
  data: {
    sites: Site[];
    trees: Tree[];
  };
}

export interface ReportFilters {
  siteIds: string[];
  treeSpecies: string[];
  healthStatus: string[];
  dateRange: {
    start: string;
    end: string;
  };
}

export interface ChartDataPoint {
  name: string;
  value: number;
  color?: string;
}

export interface IndividualTreeReport {
  tree: Tree;
  site: Site;
  reportDate: string;
  reportId: string;
  assessor?: string;
  weatherConditions?: string;
  inspectionMethod?: string;
  equipment?: string;
  recommendations?: string[];
  urgency?: 'low' | 'medium' | 'high' | 'urgent';
  followUpRequired?: boolean;
  followUpDate?: string;
  certificationLevel?: string;
  companyName?: string;
  companyLogo?: string;
  reportTemplate?: 'standard' | 'detailed' | 'summary';
}