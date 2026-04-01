import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery, useMutation } from '@tanstack/react-query';
import {
  ArrowLeft, FlaskConical, ExternalLink, ChevronDown, ChevronUp,
  CheckCircle2, XCircle, HelpCircle, AlertTriangle, Loader2
} from 'lucide-react';
import clsx from 'clsx';
import { getPatient } from '../api/patients';
import { runMatching } from '../api/matching';
import type { MatchResponse, TrialMatch } from '../types';

function ScoreBadge({ score }: { score: number }) {
  const color = score >= 70 ? 'bg-green-100 text-green-800' : score >= 50 ? 'bg-yellow-100 text-yellow-800' : 'bg-red-100 text-red-800';
  return <span className={clsx('px-2.5 py-1 rounded-full text-sm font-bold', color)}>{score}</span>;
}

function AssessmentBadge({ assessment }: { assessment: string }) {
  const config: Record<string, { bg: string; label: string }> = {
    LIKELY_ELIGIBLE: { bg: 'bg-green-100 text-green-800', label: 'Likely Eligible' },
    POSSIBLY_ELIGIBLE: { bg: 'bg-yellow-100 text-yellow-800', label: 'Possibly Eligible' },
    LIKELY_INELIGIBLE: { bg: 'bg-red-100 text-red-800', label: 'Likely Ineligible' },
    INSUFFICIENT_INFO: { bg: 'bg-gray-100 text-gray-800', label: 'Insufficient Info' },
  };
  const c = config[assessment] ?? config.INSUFFICIENT_INFO;
  return <span className={clsx('px-2.5 py-0.5 rounded-full text-xs font-medium', c.bg)}>{c.label}</span>;
}

function CriterionIcon({ met }: { met: boolean | null }) {
  if (met === true) return <CheckCircle2 className="h-4 w-4 text-green-600 flex-shrink-0" />;
  if (met === false) return <XCircle className="h-4 w-4 text-red-600 flex-shrink-0" />;
  return <HelpCircle className="h-4 w-4 text-gray-400 flex-shrink-0" />;
}

function MatchCard({ match, rank }: { match: TrialMatch; rank: number }) {
  const [expanded, setExpanded] = useState(false);
  const { trial } = match;

  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
      <div className="p-5">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3 flex-1">
            <span className="flex-shrink-0 w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-sm font-bold text-gray-600">
              {rank}
            </span>
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-gray-900 leading-tight">{trial.title}</h3>
              <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                <span className="text-xs text-gray-500 font-mono">{trial.nct_id}</span>
                {trial.phase && <span className="px-2 py-0.5 bg-purple-50 text-purple-700 rounded text-xs font-medium">{trial.phase}</span>}
                <AssessmentBadge assessment={match.eligibility_assessment} />
              </div>
            </div>
          </div>
          <ScoreBadge score={match.score} />
        </div>

        <p className="mt-3 text-sm text-gray-700 leading-relaxed">{match.explanation}</p>

        {/* Qualifying factors & concerns */}
        <div className="flex gap-4 mt-3">
          {match.qualifying_factors.length > 0 && (
            <div className="flex-1">
              <p className="text-xs font-medium text-green-700 mb-1">Qualifying Factors</p>
              <ul className="space-y-0.5">
                {match.qualifying_factors.map((f, i) => (
                  <li key={i} className="text-xs text-gray-600 flex items-start gap-1">
                    <CheckCircle2 className="h-3 w-3 text-green-500 mt-0.5 flex-shrink-0" />
                    {f}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {match.potential_concerns.length > 0 && (
            <div className="flex-1">
              <p className="text-xs font-medium text-amber-700 mb-1">Potential Concerns</p>
              <ul className="space-y-0.5">
                {match.potential_concerns.map((c, i) => (
                  <li key={i} className="text-xs text-gray-600 flex items-start gap-1">
                    <AlertTriangle className="h-3 w-3 text-amber-500 mt-0.5 flex-shrink-0" />
                    {c}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="flex items-center gap-3 mt-4">
          <a
            href={trial.study_url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-sm text-primary-600 hover:text-primary-800 font-medium"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            View on ClinicalTrials.gov
          </a>
          <button
            onClick={() => setExpanded(!expanded)}
            className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700"
          >
            {expanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
            {expanded ? 'Hide' : 'Show'} Criteria Analysis
          </button>
        </div>
      </div>

      {expanded && match.criteria_analysis.length > 0 && (
        <div className="border-t border-gray-100 bg-gray-50 p-5">
          <h4 className="text-sm font-medium text-gray-700 mb-3">Eligibility Criteria Analysis</h4>
          <div className="space-y-2">
            {match.criteria_analysis.map((ca, i) => (
              <div key={i} className="flex items-start gap-2">
                <CriterionIcon met={ca.met} />
                <div>
                  <p className="text-sm font-medium text-gray-800">{ca.criterion}</p>
                  <p className="text-xs text-gray-500">{ca.reasoning}</p>
                </div>
              </div>
            ))}
          </div>

          {trial.sponsor && (
            <p className="mt-4 text-xs text-gray-400">Sponsor: {trial.sponsor}</p>
          )}
          {trial.locations.length > 0 && (
            <div className="mt-2">
              <p className="text-xs text-gray-400 mb-1">Locations ({trial.locations.length}):</p>
              <div className="flex flex-wrap gap-1">
                {trial.locations.slice(0, 5).map((loc, i) => (
                  <span key={i} className="text-xs bg-white px-2 py-0.5 rounded border border-gray-200 text-gray-600">
                    {[loc.facility, loc.city, loc.state].filter(Boolean).join(', ')}
                  </span>
                ))}
                {trial.locations.length > 5 && (
                  <span className="text-xs text-gray-400">+{trial.locations.length - 5} more</span>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function MatchResults() {
  const { id } = useParams<{ id: string }>();
  const { data: patient } = useQuery({
    queryKey: ['patient', id],
    queryFn: () => getPatient(id!),
    enabled: !!id,
  });

  const [results, setResults] = useState<MatchResponse | null>(null);

  const matchMutation = useMutation({
    mutationFn: () => runMatching(id!),
    onSuccess: setResults,
  });

  // Auto-run matching on mount
  const [autoStarted, setAutoStarted] = useState(false);
  if (id && !autoStarted && !results && !matchMutation.isPending) {
    setAutoStarted(true);
    matchMutation.mutate();
  }

  return (
    <div className="max-w-4xl mx-auto">
      <Link to="/patients" className="flex items-center gap-1 text-gray-500 hover:text-gray-900 mb-4 text-sm">
        <ArrowLeft className="h-4 w-4" /> Back to Patients
      </Link>

      {/* Patient summary */}
      {patient && (
        <div className="bg-white rounded-xl border border-gray-200 p-5 mb-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl font-bold text-gray-900">
                {patient.first_name} {patient.last_name}
              </h1>
              <p className="text-sm text-gray-500 mt-1">
                {patient.cancer_type} {patient.cancer_subtype ? `(${patient.cancer_subtype})` : ''} — Stage {patient.stage} | Age {patient.age} | {patient.sex}
              </p>
              {patient.biomarkers.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {patient.biomarkers.map((b, i) => (
                    <span key={i} className="px-2 py-0.5 bg-blue-50 text-blue-700 rounded text-xs font-medium">{b}</span>
                  ))}
                </div>
              )}
            </div>
            <Link to={`/patients/${id}`} className="text-sm text-primary-600 hover:text-primary-800 font-medium">
              Edit Profile
            </Link>
          </div>
        </div>
      )}

      {/* Loading state */}
      {matchMutation.isPending && (
        <div className="text-center py-16">
          <Loader2 className="h-12 w-12 text-primary-600 mx-auto mb-4 animate-spin" />
          <h2 className="text-lg font-semibold text-gray-900 mb-2">Finding Matching Trials</h2>
          <div className="space-y-2 text-sm text-gray-500">
            <p>Searching ClinicalTrials.gov...</p>
            <p>Analyzing eligibility criteria with AI...</p>
            <p>This usually takes 15-30 seconds</p>
          </div>
        </div>
      )}

      {/* Error state */}
      {matchMutation.isError && (
        <div className="text-center py-16">
          <XCircle className="h-12 w-12 text-red-400 mx-auto mb-4" />
          <h2 className="text-lg font-semibold text-gray-900 mb-2">Matching Failed</h2>
          <p className="text-sm text-gray-500 mb-4">
            {(matchMutation.error as Error)?.message ?? 'An error occurred during matching.'}
          </p>
          <button
            onClick={() => matchMutation.mutate()}
            className="inline-flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors font-medium text-sm"
          >
            <FlaskConical className="h-4 w-4" />
            Try Again
          </button>
        </div>
      )}

      {/* Results */}
      {results && !matchMutation.isPending && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-semibold text-gray-900">Match Results</h2>
              <p className="text-sm text-gray-500">{results.search_summary}</p>
            </div>
            <button
              onClick={() => matchMutation.mutate()}
              className="inline-flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors font-medium text-sm"
            >
              <FlaskConical className="h-4 w-4" />
              Re-run
            </button>
          </div>

          {results.matches.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-xl border border-gray-200">
              <AlertTriangle className="h-12 w-12 text-amber-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-1">No Matching Trials Found</h3>
              <p className="text-sm text-gray-500">Try updating the patient profile with more details or different criteria.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {results.matches.map((match, i) => (
                <MatchCard key={match.trial.nct_id} match={match} rank={i + 1} />
              ))}
            </div>
          )}

          <div className="mt-6 p-4 bg-amber-50 border border-amber-200 rounded-lg">
            <p className="text-sm text-amber-800">
              <strong>Disclaimer:</strong> These results are generated by AI for informational purposes only.
              Always discuss clinical trial options with your oncologist or healthcare provider before making any decisions.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
