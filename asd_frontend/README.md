# NeuroLens frontend

Next.js App Router + Tailwind CSS v4 frontend for the ASD fMRI research prototype.

## Requirements
- Node.js 20.9+
- Django backend running at http://127.0.0.1:8000

## Setup (Windows PowerShell)
```powershell
npm install
copy .env.local.example .env.local
npm run dev
```
Open http://localhost:3000.

Set `.env.local` to:
```env
NEXT_PUBLIC_API_BASE_URL=http://127.0.0.1:8000
```

The analyzer calls `GET /api/models/` and `POST /api/predict/` using multipart fields `fmri_file` and `model_name`. It only enables models that the backend reports as available.

The current backend exposes sklearn model artifacts (Logistic Regression, SVM, Random Forest, Extra Trees, KNN). GAT is not shown until its PyTorch Geometric inference endpoint is implemented. Linear Regression is not shown because the supplied notebooks do not contain a trained Linear Regression classifier.

The backend expects compatible preprocessed 4D resting-state fMRI, not arbitrary structural MRI. This is a research prototype, not a clinical diagnostic tool.
