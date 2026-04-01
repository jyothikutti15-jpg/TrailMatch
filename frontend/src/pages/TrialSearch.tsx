import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { Search, ExternalLink, Loader2 } from 'lucide-react';
import { searchTrials } from '../api/trials';
import type { Trial } from '../types';

export default function TrialSearch() {
  const [condition, setCondition] = useState('');
  const [terms, setTerms] = useState('');
  const [results, setResults] = useState<Trial[] | null>(null);

  const searchMutation = useMutation({
    mutationFn: () => searchTrials(condition || undefined, terms || undefined),
    onSuccess: setResults,
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!condition && !terms) return;
    searchMutation.mutate();
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Search Clinical Trials</h1>

      <form onSubmit={handleSearch} className="bg-white rounded-xl border border-gray-200 p-5 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Condition / Disease</label>
            <input
              type="text"
              value={condition}
              onChange={(e) => setCondition(e.target.value)}
              placeholder="e.g., Non-Small Cell Lung Cancer"
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:ring-1 focus:ring-primary-500 outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Keywords</label>
            <input
              type="text"
              value={terms}
              onChange={(e) => setTerms(e.target.value)}
              placeholder="e.g., EGFR, immunotherapy, stage IV"
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:ring-1 focus:ring-primary-500 outline-none"
            />
          </div>
        </div>
        <button
          type="submit"
          disabled={searchMutation.isPending || (!condition && !terms)}
          className="mt-4 inline-flex items-center gap-2 px-5 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 transition-colors font-medium text-sm"
        >
          {searchMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
          Search Trials
        </button>
      </form>

      {results && (
        <div>
          <p className="text-sm text-gray-500 mb-4">{results.length} trials found</p>
          <div className="space-y-3">
            {results.map((trial) => (
              <div key={trial.nct_id} className="bg-white rounded-xl border border-gray-200 p-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900">{trial.title}</h3>
                    <div className="flex items-center gap-2 mt-1 flex-wrap">
                      <span className="text-xs text-gray-500 font-mono">{trial.nct_id}</span>
                      <span className="px-2 py-0.5 bg-green-50 text-green-700 rounded text-xs font-medium">{trial.status}</span>
                      {trial.phase && <span className="px-2 py-0.5 bg-purple-50 text-purple-700 rounded text-xs font-medium">{trial.phase}</span>}
                    </div>
                    {trial.brief_summary && (
                      <p className="mt-2 text-sm text-gray-600 line-clamp-3">{trial.brief_summary}</p>
                    )}
                    {trial.conditions.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-2">
                        {trial.conditions.map((c, i) => (
                          <span key={i} className="px-2 py-0.5 bg-gray-100 text-gray-600 rounded text-xs">{c}</span>
                        ))}
                      </div>
                    )}
                    {trial.interventions.length > 0 && (
                      <p className="mt-1 text-xs text-gray-500">
                        Interventions: {trial.interventions.map(iv => iv.name).filter(Boolean).join(', ')}
                      </p>
                    )}
                  </div>
                  <a
                    href={trial.study_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-shrink-0 inline-flex items-center gap-1 text-sm text-primary-600 hover:text-primary-800 font-medium"
                  >
                    <ExternalLink className="h-4 w-4" />
                    View
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
