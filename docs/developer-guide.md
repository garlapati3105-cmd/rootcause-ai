# 👨‍💻 Developer Guide

## Project Structure
- `backend/`: FastAPI Python backend.
  - `app/api/`: REST route controllers.
  - `app/services/`: Core business logic (AI Trace, cascadeflow routing, Hindsight Memory).
  - `app/schemas/`: Pydantic V2 models.
- `frontend/`: React + Vite frontend.
  - `src/components/`: Reusable UI components.
  - `src/pages/`: Top-level route views.

## Coding Standards
- **TypeScript**: Strict mode enabled. No implicit `any` allowed.
- **Python**: Type hints required. Use `ConfigDict` for Pydantic V2.

## Adding New Features
1. Define the Pydantic Schema in `backend/app/schemas/`.
2. Implement the FastAPI route in `backend/app/api/routes/`.
3. Update the frontend `api.ts` typed client.
4. Build the UI components.

## Testing
Run the backend pytest suite:
```bash
cd backend
pytest tests/ -v
```
