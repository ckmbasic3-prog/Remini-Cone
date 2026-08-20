# Photo Enhancer

GitHub-ready MVP for an AI photo enhancement web app.

## Stack
- Next.js frontend
- FastAPI backend
- Pillow image pipeline
- Optional Real-ESRGAN / CodeFormer integration point

## Run

### Backend
```bash
cd backend
python -m venv .venv
# Windows: .venv\Scripts\activate
# macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:3000.

The MVP includes a working upload/enhance/download flow. Replace the enhancement service with GPU inference when deploying the AI models.
