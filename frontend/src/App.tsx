import { Routes, Route } from 'react-router-dom';
import AppShell from './components/layout/AppShell';
import Dashboard from './pages/Dashboard';
import PatientList from './pages/PatientList';
import PatientProfile from './pages/PatientProfile';
import MatchResults from './pages/MatchResults';
import TrialSearch from './pages/TrialSearch';

export default function App() {
  return (
    <AppShell>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/patients" element={<PatientList />} />
        <Route path="/patients/new" element={<PatientProfile />} />
        <Route path="/patients/:id" element={<PatientProfile />} />
        <Route path="/patients/:id/matches" element={<MatchResults />} />
        <Route path="/trials" element={<TrialSearch />} />
      </Routes>
    </AppShell>
  );
}
