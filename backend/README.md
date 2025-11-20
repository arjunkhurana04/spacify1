# Spacify Backend

Flask API server for Spacify room design application.

## Quick Start

1. Create virtual environment:
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

2. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```

3. Create `.env` file with your OpenAI API key:
   ```
   OPENAI_API_KEY=sk-...your-key-here
   FLASK_ENV=development
   ```

4. Run server:
   ```bash
   python app.py
   ```

Server will start on `http://localhost:5000`

## API Endpoints

- `GET /api/health` - Health check
- `POST /api/analyze-floor-plan` - Analyze floor plan image
- `POST /api/chat` - Process chat commands

## Environment Variables

Required:
- `OPENAI_API_KEY` - Your OpenAI API key

Optional:
- `FLASK_ENV` - Set to `development` for debug mode

