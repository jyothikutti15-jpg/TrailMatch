import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { UserPlus, Search, Users, Activity } from 'lucide-react';
import { listPatients } from '../api/patients';

export default function Dashboard() {
  const { data: patients } = useQuery({ queryKey: ['patients'], queryFn: listPatients });

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">TrailMatch</h1>
        <p className="mt-2 text-lg text-gray-600">
          AI-powered clinical trial matching for cancer patients
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary-50 rounded-lg">
              <Users className="h-6 w-6 text-primary-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Patient Profiles</p>
              <p className="text-2xl font-bold text-gray-900">{patients?.length ?? 0}</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-green-50 rounded-lg">
              <Activity className="h-6 w-6 text-green-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Powered By</p>
              <p className="text-lg font-semibold text-gray-900">Claude AI</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-purple-50 rounded-lg">
              <Search className="h-6 w-6 text-purple-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Data Source</p>
              <p className="text-lg font-semibold text-gray-900">ClinicalTrials.gov</p>
            </div>
          </div>
        </div>
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <Link
          to="/patients/new"
          className="bg-white rounded-xl border border-gray-200 p-6 hover:border-primary-300 hover:shadow-md transition-all group"
        >
          <div className="flex items-center gap-4">
            <div className="p-3 bg-primary-50 rounded-xl group-hover:bg-primary-100 transition-colors">
              <UserPlus className="h-8 w-8 text-primary-600" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">New Patient Profile</h3>
              <p className="text-sm text-gray-500">Enter patient details to find matching trials</p>
            </div>
          </div>
        </Link>
        <Link
          to="/trials"
          className="bg-white rounded-xl border border-gray-200 p-6 hover:border-primary-300 hover:shadow-md transition-all group"
        >
          <div className="flex items-center gap-4">
            <div className="p-3 bg-purple-50 rounded-xl group-hover:bg-purple-100 transition-colors">
              <Search className="h-8 w-8 text-purple-600" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Search Trials</h3>
              <p className="text-sm text-gray-500">Browse clinical trials on ClinicalTrials.gov</p>
            </div>
          </div>
        </Link>
      </div>

      {/* How it works */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">How It Works</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-primary-100 text-primary-700 font-bold text-lg mb-3">1</div>
            <h3 className="font-medium text-gray-900 mb-1">Create Profile</h3>
            <p className="text-sm text-gray-500">Enter the patient's cancer type, stage, biomarkers, and treatment history</p>
          </div>
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-primary-100 text-primary-700 font-bold text-lg mb-3">2</div>
            <h3 className="font-medium text-gray-900 mb-1">AI Matching</h3>
            <p className="text-sm text-gray-500">Claude AI analyzes eligibility criteria from real clinical trials</p>
          </div>
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-primary-100 text-primary-700 font-bold text-lg mb-3">3</div>
            <h3 className="font-medium text-gray-900 mb-1">Review Matches</h3>
            <p className="text-sm text-gray-500">Get ranked matches with explanations to discuss with your oncologist</p>
          </div>
        </div>
      </div>

      {/* Disclaimer */}
      <div className="mt-6 p-4 bg-amber-50 border border-amber-200 rounded-lg">
        <p className="text-sm text-amber-800">
          <strong>Important:</strong> TrailMatch is an informational tool only. Always discuss clinical trial options with your healthcare provider. AI analysis may not capture all nuances of eligibility criteria.
        </p>
      </div>
    </div>
  );
}
