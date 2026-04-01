export interface Patient {
  id: string;
  first_name: string;
  last_name: string;
  date_of_birth: string;
  sex: string;
  zip_code?: string;
  cancer_type: string;
  cancer_subtype?: string;
  stage: string;
  diagnosis_date?: string;
  biomarkers: string[];
  prior_treatments: string[];
  ecog_status?: number;
  comorbidities: string[];
  additional_notes?: string;
  age: number;
  created_at: string;
  updated_at: string;
}

export interface PatientCreate {
  first_name: string;
  last_name: string;
  date_of_birth: string;
  sex: string;
  zip_code?: string;
  cancer_type: string;
  cancer_subtype?: string;
  stage: string;
  diagnosis_date?: string;
  biomarkers: string[];
  prior_treatments: string[];
  ecog_status?: number;
  comorbidities: string[];
  additional_notes?: string;
}

export interface TrialLocation {
  facility?: string;
  city?: string;
  state?: string;
  country?: string;
}

export interface Intervention {
  type?: string;
  name?: string;
  description?: string;
}

export interface Trial {
  nct_id: string;
  title: string;
  status: string;
  phase?: string;
  conditions: string[];
  brief_summary?: string;
  eligibility_criteria?: string;
  min_age?: string;
  max_age?: string;
  sex?: string;
  locations: TrialLocation[];
  interventions: Intervention[];
  sponsor?: string;
  study_url: string;
}

export interface CriterionAnalysis {
  criterion: string;
  met: boolean | null;
  reasoning: string;
}

export interface TrialMatch {
  trial: Trial;
  score: number;
  eligibility_assessment: string;
  explanation: string;
  qualifying_factors: string[];
  potential_concerns: string[];
  criteria_analysis: CriterionAnalysis[];
}

export interface MatchResponse {
  patient_id: string;
  matches: TrialMatch[];
  search_summary: string;
  total_trials_found: number;
  total_trials_analyzed: number;
}
