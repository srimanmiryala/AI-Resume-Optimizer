# Resume-Optimizer

## Backend

- Create virtual environment and install dependencies:
  - `python -m venv .venv`
  - `.venv\Scripts\activate`
  - `pip install -r backend/requirements.txt`
- Run API:
  - `uvicorn backend.app:app --reload`

## Frontend

- Initialize dependencies:
  - `cd frontend`
  - `npm install`
- Define dev server and build scripts in `package.json` or add Vite.

## Environment

- Set `OPENAI_API_KEY` in your environment before calling LLM features.
