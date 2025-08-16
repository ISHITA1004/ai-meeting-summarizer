```bash
cd backend
python -m venv .venv && .venv\Scripts\activate 
# source .venv/bin/activate  
pip install -r requirements.txt
cp .env.example .env  # fill values
uvicorn app:app --reload --port 8000


# --- Run: uvicorn app:app --reload --port 8000 ---
