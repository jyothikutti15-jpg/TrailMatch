import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Save, FlaskConical, ArrowLeft, Plus, X } from 'lucide-react';
import { getPatient, createPatient, updatePatient } from '../api/patients';
import type { PatientCreate } from '../types';

const CANCER_TYPES = [
  'Non-Small Cell Lung Cancer',
  'Small Cell Lung Cancer',
  'Breast Cancer',
  'Colorectal Cancer',
  'Melanoma',
  'Prostate Cancer',
  'Bladder Cancer',
  'Kidney Cancer',
  'Pancreatic Cancer',
  'Ovarian Cancer',
  'Head and Neck Cancer',
  'Liver Cancer',
  'Gastric Cancer',
  'Esophageal Cancer',
  'Lymphoma',
  'Leukemia',
  'Multiple Myeloma',
  'Thyroid Cancer',
  'Sarcoma',
  'Brain Cancer',
];

const STAGES = ['I', 'IA', 'IB', 'II', 'IIA', 'IIB', 'III', 'IIIA', 'IIIB', 'IIIC', 'IV', 'IVA', 'IVB'];

const BIOMARKER_SUGGESTIONS: Record<string, string[]> = {
  'Non-Small Cell Lung Cancer': ['EGFR mutation', 'ALK rearrangement', 'ROS1 rearrangement', 'PD-L1 TPS high', 'KRAS G12C', 'BRAF V600E', 'MET exon 14 skipping', 'RET fusion', 'NTRK fusion', 'HER2 mutation'],
  'Breast Cancer': ['ER positive', 'PR positive', 'HER2 positive', 'HER2 negative', 'Triple negative', 'BRCA1 mutation', 'BRCA2 mutation', 'PD-L1 CPS positive', 'PIK3CA mutation'],
  'Colorectal Cancer': ['KRAS wild-type', 'KRAS mutant', 'BRAF V600E', 'MSI-High', 'MSS', 'HER2 amplified', 'NTRK fusion'],
  'Melanoma': ['BRAF V600E', 'BRAF V600K', 'NRAS mutation', 'PD-L1 positive', 'KIT mutation', 'TMB high'],
  'Prostate Cancer': ['BRCA2 mutation', 'BRCA1 mutation', 'ATM mutation', 'MSI-High', 'AR-V7 positive'],
};

const ECOG_DESCRIPTIONS = [
  '0 — Fully active, no restrictions',
  '1 — Restricted in strenuous activity, ambulatory',
  '2 — Ambulatory, capable of self-care, unable to work',
  '3 — Limited self-care, confined to bed/chair >50% of waking hours',
  '4 — Completely disabled, confined to bed/chair',
];

function TagInput({
  tags,
  onAdd,
  onRemove,
  suggestions,
  placeholder,
}: {
  tags: string[];
  onAdd: (tag: string) => void;
  onRemove: (index: number) => void;
  suggestions?: string[];
  placeholder: string;
}) {
  const [input, setInput] = useState('');

  const addTag = () => {
    const val = input.trim();
    if (val && !tags.includes(val)) {
      onAdd(val);
      setInput('');
    }
  };

  const unusedSuggestions = suggestions?.filter(s => !tags.includes(s)) ?? [];

  return (
    <div>
      <div className="flex flex-wrap gap-1.5 mb-2">
        {tags.map((tag, i) => (
          <span key={i} className="inline-flex items-center gap-1 px-2.5 py-1 bg-blue-50 text-blue-700 rounded-md text-sm">
            {tag}
            <button onClick={() => onRemove(i)} className="hover:text-blue-900">
              <X className="h-3 w-3" />
            </button>
          </span>
        ))}
      </div>
      <div className="flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addTag(); } }}
          placeholder={placeholder}
          className="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:ring-1 focus:ring-primary-500 outline-none"
        />
        <button
          type="button"
          onClick={addTag}
          className="px-3 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
        >
          <Plus className="h-4 w-4" />
        </button>
      </div>
      {unusedSuggestions.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mt-2">
          {unusedSuggestions.map((s, i) => (
            <button
              key={i}
              type="button"
              onClick={() => onAdd(s)}
              className="px-2 py-0.5 bg-gray-100 text-gray-600 rounded text-xs hover:bg-blue-50 hover:text-blue-700 transition-colors"
            >
              + {s}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default function PatientProfile() {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const isEditing = !!id;

  const { data: existing } = useQuery({
    queryKey: ['patient', id],
    queryFn: () => getPatient(id!),
    enabled: isEditing,
  });

  const [form, setForm] = useState<PatientCreate>({
    first_name: '',
    last_name: '',
    date_of_birth: '',
    sex: 'Male',
    cancer_type: '',
    stage: '',
    biomarkers: [],
    prior_treatments: [],
    comorbidities: [],
  });

  useEffect(() => {
    if (existing) {
      setForm({
        first_name: existing.first_name,
        last_name: existing.last_name,
        date_of_birth: existing.date_of_birth,
        sex: existing.sex,
        zip_code: existing.zip_code,
        cancer_type: existing.cancer_type,
        cancer_subtype: existing.cancer_subtype,
        stage: existing.stage,
        diagnosis_date: existing.diagnosis_date,
        biomarkers: existing.biomarkers,
        prior_treatments: existing.prior_treatments,
        ecog_status: existing.ecog_status,
        comorbidities: existing.comorbidities,
        additional_notes: existing.additional_notes,
      });
    }
  }, [existing]);

  const createMutation = useMutation({
    mutationFn: createPatient,
    onSuccess: (patient) => {
      queryClient.invalidateQueries({ queryKey: ['patients'] });
      navigate(`/patients/${patient.id}/matches`);
    },
  });

  const updateMutation = useMutation({
    mutationFn: (data: PatientCreate) => updatePatient(id!, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['patients'] });
      queryClient.invalidateQueries({ queryKey: ['patient', id] });
    },
  });

  const setField = (field: string, value: unknown) => {
    setForm(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isEditing) {
      updateMutation.mutate(form);
    } else {
      createMutation.mutate(form);
    }
  };

  const saving = createMutation.isPending || updateMutation.isPending;
  const biomarkerSuggestions = BIOMARKER_SUGGESTIONS[form.cancer_type] ?? [];

  return (
    <div className="max-w-3xl mx-auto">
      <button onClick={() => navigate(-1)} className="flex items-center gap-1 text-gray-500 hover:text-gray-900 mb-4 text-sm">
        <ArrowLeft className="h-4 w-4" /> Back
      </button>

      <h1 className="text-2xl font-bold text-gray-900 mb-6">
        {isEditing ? 'Edit Patient Profile' : 'New Patient Profile'}
      </h1>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Demographics */}
        <section className="bg-white rounded-xl border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Demographics</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">First Name *</label>
              <input
                required
                type="text"
                value={form.first_name}
                onChange={(e) => setField('first_name', e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:ring-1 focus:ring-primary-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Last Name *</label>
              <input
                required
                type="text"
                value={form.last_name}
                onChange={(e) => setField('last_name', e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:ring-1 focus:ring-primary-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Date of Birth *</label>
              <input
                required
                type="date"
                value={form.date_of_birth}
                onChange={(e) => setField('date_of_birth', e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:ring-1 focus:ring-primary-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Sex *</label>
              <select
                value={form.sex}
                onChange={(e) => setField('sex', e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:ring-1 focus:ring-primary-500 outline-none"
              >
                <option>Male</option>
                <option>Female</option>
                <option>Other</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Zip Code</label>
              <input
                type="text"
                value={form.zip_code ?? ''}
                onChange={(e) => setField('zip_code', e.target.value || undefined)}
                placeholder="Optional — for location filtering"
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:ring-1 focus:ring-primary-500 outline-none"
              />
            </div>
          </div>
        </section>

        {/* Cancer Diagnosis */}
        <section className="bg-white rounded-xl border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Cancer Diagnosis</h2>
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Cancer Type *</label>
              <select
                required
                value={form.cancer_type}
                onChange={(e) => setField('cancer_type', e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:ring-1 focus:ring-primary-500 outline-none"
              >
                <option value="">Select cancer type...</option>
                {CANCER_TYPES.map(ct => (
                  <option key={ct} value={ct}>{ct}</option>
                ))}
                <option value="Other">Other (specify in notes)</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Subtype</label>
              <input
                type="text"
                value={form.cancer_subtype ?? ''}
                onChange={(e) => setField('cancer_subtype', e.target.value || undefined)}
                placeholder="e.g., Adenocarcinoma"
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:ring-1 focus:ring-primary-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Stage *</label>
              <select
                required
                value={form.stage}
                onChange={(e) => setField('stage', e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:ring-1 focus:ring-primary-500 outline-none"
              >
                <option value="">Select stage...</option>
                {STAGES.map(s => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Diagnosis Date</label>
              <input
                type="date"
                value={form.diagnosis_date ?? ''}
                onChange={(e) => setField('diagnosis_date', e.target.value || undefined)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:ring-1 focus:ring-primary-500 outline-none"
              />
            </div>
          </div>
        </section>

        {/* Biomarkers */}
        <section className="bg-white rounded-xl border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-2">Biomarkers</h2>
          <p className="text-sm text-gray-500 mb-4">Add known biomarker results (mutations, expression levels, etc.)</p>
          <TagInput
            tags={form.biomarkers}
            onAdd={(tag) => setField('biomarkers', [...form.biomarkers, tag])}
            onRemove={(i) => setField('biomarkers', form.biomarkers.filter((_, idx) => idx !== i))}
            suggestions={biomarkerSuggestions}
            placeholder="Type a biomarker and press Enter"
          />
        </section>

        {/* Treatment History */}
        <section className="bg-white rounded-xl border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-2">Treatment History</h2>
          <p className="text-sm text-gray-500 mb-4">List prior treatments with optional dates</p>
          <TagInput
            tags={form.prior_treatments}
            onAdd={(tag) => setField('prior_treatments', [...form.prior_treatments, tag])}
            onRemove={(i) => setField('prior_treatments', form.prior_treatments.filter((_, idx) => idx !== i))}
            placeholder="e.g., Carboplatin/Pemetrexed (2024)"
          />
        </section>

        {/* Clinical Status */}
        <section className="bg-white rounded-xl border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Clinical Status</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">ECOG Performance Status</label>
              <select
                value={form.ecog_status ?? ''}
                onChange={(e) => setField('ecog_status', e.target.value ? parseInt(e.target.value) : undefined)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:ring-1 focus:ring-primary-500 outline-none"
              >
                <option value="">Select ECOG status...</option>
                {ECOG_DESCRIPTIONS.map((desc, i) => (
                  <option key={i} value={i}>{desc}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Comorbidities</label>
              <TagInput
                tags={form.comorbidities}
                onAdd={(tag) => setField('comorbidities', [...form.comorbidities, tag])}
                onRemove={(i) => setField('comorbidities', form.comorbidities.filter((_, idx) => idx !== i))}
                placeholder="e.g., Diabetes, Hypertension"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Additional Notes</label>
              <textarea
                value={form.additional_notes ?? ''}
                onChange={(e) => setField('additional_notes', e.target.value || undefined)}
                rows={3}
                placeholder="Any additional clinical context..."
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:ring-1 focus:ring-primary-500 outline-none"
              />
            </div>
          </div>
        </section>

        {/* Actions */}
        <div className="flex items-center gap-3">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-6 py-2.5 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 transition-colors font-medium"
          >
            <Save className="h-4 w-4" />
            {saving ? 'Saving...' : isEditing ? 'Save Changes' : 'Save & Find Trials'}
          </button>
          {isEditing && (
            <button
              type="button"
              onClick={() => navigate(`/patients/${id}/matches`)}
              className="inline-flex items-center gap-2 px-6 py-2.5 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium"
            >
              <FlaskConical className="h-4 w-4" />
              Find Matching Trials
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
