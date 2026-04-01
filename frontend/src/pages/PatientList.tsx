import { Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { UserPlus, Trash2, FlaskConical } from 'lucide-react';
import { listPatients, deletePatient } from '../api/patients';

export default function PatientList() {
  const queryClient = useQueryClient();
  const { data: patients, isLoading } = useQuery({ queryKey: ['patients'], queryFn: listPatients });

  const deleteMutation = useMutation({
    mutationFn: deletePatient,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['patients'] }),
  });

  if (isLoading) {
    return <div className="text-center py-12 text-gray-500">Loading patients...</div>;
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Patient Profiles</h1>
        <Link
          to="/patients/new"
          className="inline-flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors font-medium text-sm"
        >
          <UserPlus className="h-4 w-4" />
          New Patient
        </Link>
      </div>

      {!patients?.length ? (
        <div className="text-center py-16 bg-white rounded-xl border border-gray-200">
          <UserPlus className="h-12 w-12 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-1">No patients yet</h3>
          <p className="text-gray-500 mb-4">Create a patient profile to start matching trials.</p>
          <Link
            to="/patients/new"
            className="inline-flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors font-medium text-sm"
          >
            <UserPlus className="h-4 w-4" />
            Create First Patient
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {patients.map((patient) => (
            <div key={patient.id} className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-md transition-shadow">
              <Link to={`/patients/${patient.id}`}>
                <h3 className="font-semibold text-gray-900 text-lg">
                  {patient.first_name} {patient.last_name}
                </h3>
                <p className="text-sm text-gray-500 mt-1">
                  {patient.cancer_type} {patient.cancer_subtype ? `(${patient.cancer_subtype})` : ''} — Stage {patient.stage}
                </p>
                <div className="flex flex-wrap gap-1.5 mt-3">
                  {patient.biomarkers.slice(0, 3).map((b, i) => (
                    <span key={i} className="px-2 py-0.5 bg-blue-50 text-blue-700 rounded text-xs font-medium">
                      {b}
                    </span>
                  ))}
                  {patient.biomarkers.length > 3 && (
                    <span className="px-2 py-0.5 bg-gray-100 text-gray-500 rounded text-xs">
                      +{patient.biomarkers.length - 3} more
                    </span>
                  )}
                </div>
                <p className="text-xs text-gray-400 mt-3">Age {patient.age} | {patient.sex}</p>
              </Link>
              <div className="flex items-center gap-2 mt-4 pt-3 border-t border-gray-100">
                <Link
                  to={`/patients/${patient.id}/matches`}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 bg-green-50 text-green-700 rounded-lg hover:bg-green-100 transition-colors text-sm font-medium"
                >
                  <FlaskConical className="h-3.5 w-3.5" />
                  Find Trials
                </Link>
                <button
                  onClick={() => {
                    if (confirm('Delete this patient profile?')) {
                      deleteMutation.mutate(patient.id);
                    }
                  }}
                  className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
