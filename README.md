# TrailMatch — AI Clinical Trial Matching for Cancer Patients

Over 80% of cancer patients are unaware of clinical trials they qualify for. TrailMatch uses AI to bridge this gap by automatically matching patients with relevant trials from ClinicalTrials.gov.

## How It Works

1. **Create a Patient Profile** — Enter cancer type, stage, biomarkers, treatment history, and demographics
2. **AI Matching** — TrailMatch searches ClinicalTrials.gov for recruiting trials, then uses Claude AI to analyze each trial's eligibility criteria against the patient's profile
3. **Review Ranked Results** — Get scored matches with plain-language explanations of why a patient qualifies (or doesn't)

## Tech Stack

- **Backend**: Python FastAPI + SQLite + SQLAlchemy
- **AI**: Claude (Anthropic SDK) for eligibility analysis
- **Data**: ClinicalTrials.gov API v2 (free, public, real trials)
- **Frontend**: React 18 + TypeScript + Vite + Tailwind CSS

## Setup

### Prerequisites
- Python 3.11+
- Node.js 18+
- Anthropic API key ([get one here](https://console.anthropic.com/))

### 1. Backend

```bash
cd backend
python -m venv venv

# Windows (Git Bash)
source venv/Scripts/activate
# macOS/Linux
source venv/bin/activate

pip install -r requirements.txt
```

Create `backend/.env`:
```
ANTHROPIC_API_KEY=sk-ant-your-key-here
```

Start the server:
```bash
uvicorn app.main:app --reload --port 8000
```

API docs available at http://localhost:8000/docs

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173

## Usage

1. Navigate to **New Patient Profile**
2. Fill in the patient's details:
   - Cancer type and stage
   - Biomarkers (use the suggestions or type custom)
   - Prior treatments
   - ECOG status
3. Click **Save & Find Trials**
4. Wait 15-30 seconds while AI analyzes matching trials
5. Review scored results with eligibility explanations

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/patients` | Create patient profile |
| GET | `/api/patients` | List all patients |
| GET | `/api/patients/{id}` | Get patient by ID |
| PUT | `/api/patients/{id}` | Update patient |
| DELETE | `/api/patients/{id}` | Delete patient |
| GET | `/api/trials/search` | Search ClinicalTrials.gov |
| GET | `/api/trials/{nct_id}` | Get trial details |
| POST | `/api/matching/{patient_id}` | Run AI matching |

## Important Disclaimer

TrailMatch is an informational tool for research purposes. It is **not** a substitute for medical advice. Always discuss clinical trial options with a qualified healthcare provider.

## License

MIT
