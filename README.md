# 🏠 Spacify - AI-Powered Room Design

A web application that transforms 2D floor plan images into interactive 3D room layouts using OpenAI's Vision and GPT-4 APIs. Chat with AI to modify furniture placement in real-time!

## ⚡ Quick Start

```bash
# 1. Clone and navigate to the project
cd spacify1

# 2. Create .env file in backend folder with your OpenAI API key
# backend/.env
OPENAI_API_KEY=your_openai_api_key_here
FLASK_ENV=development

# 3. Install Python dependencies
cd backend
python -m venv venv
venv\Scripts\activate          # On Windows
# source venv/bin/activate     # On Mac/Linux
pip install -r requirements.txt

# 4. Start backend (Terminal 1 - keep running)
python app.py

# 5. Start frontend (Terminal 2 - keep running)
cd ../frontend
python -m http.server 8000

# 6. Open browser
# Navigate to http://localhost:8000
```

That's it! The app should now be running with the backend on port 5000 and frontend on port 8000.

## 🌟 Features

- **Image Analysis**: Upload a floor plan image and AI extracts furniture, doors, and windows
- **3D Visualization**: Interactive Three.js scene with orbit controls
- **Natural Language Commands**: Modify room layout using plain English
  - "Move the sofa to the left wall"
  - "Add a plant in the corner"
  - "Make the bed blue"
  - "Rotate the desk 90 degrees"
- **Real-time Updates**: See changes instantly in the 3D view

## 🏗️ Architecture

- **Backend**: Python Flask API with OpenAI integration
- **Frontend**: Vanilla HTML/CSS/JavaScript with Three.js
- **AI**: OpenAI GPT-4o (Vision + Chat)

## 📋 Prerequisites

- Python 3.8+
- Node.js (for serving frontend)
- OpenAI API Key ([Get one here](https://platform.openai.com/api-keys))

## 🚀 Setup Instructions

### Backend Setup

1. **Navigate to backend directory**:
   ```bash
   cd backend
   ```

2. **Create virtual environment** (recommended):
   ```bash
   python -m venv venv
   
   # On Windows:
   venv\Scripts\activate
   
   # On Mac/Linux:
   source venv/bin/activate
   ```

3. **Install dependencies**:
   ```bash
   pip install -r requirements.txt
   ```

4. **Create `.env` file**:
   ```bash
   # Create a .env file in the backend directory
   OPENAI_API_KEY=your_openai_api_key_here
   FLASK_ENV=development
   ```
   
   Replace `your_openai_api_key_here` with your actual OpenAI API key.

5. **Run the Flask server**:
   ```bash
   python app.py
   ```
   
   The backend should now be running on `http://localhost:5000`

### Frontend Setup

1. **Navigate to frontend directory**:
   ```bash
   cd frontend
   ```

2. **Serve the frontend** using any static file server:

   **Option 1: Python built-in server**:
   ```bash
   python -m http.server 8000
   ```

   **Option 2: Node.js http-server**:
   ```bash
   npx http-server -p 8000
   ```

   **Option 3: VS Code Live Server extension** (recommended):
   - Install "Live Server" extension
   - Right-click on `index.html` and select "Open with Live Server"

3. **Open your browser**:
   - Navigate to `http://localhost:8000` (or the port shown by your server)

## 🔄 Running the App (After Setup)

Once you've completed the initial setup, you only need to start the servers:

**Terminal 1 - Backend:**
```bash
cd backend
venv\Scripts\activate          # On Windows
# source venv/bin/activate     # On Mac/Linux
python app.py
```

**Terminal 2 - Frontend:**
```bash
cd frontend
python -m http.server 8000
```

**Browser:**
```
http://localhost:8000
```

**To Stop:** Press `Ctrl + C` in both terminal windows.

## 📖 Usage

1. **Upload Floor Plan**:
   - Drag and drop a floor plan image or click to browse
   - Click "Analyze Floor Plan" button
   - Wait for AI to process the image

2. **View 3D Scene**:
   - Use mouse to orbit, pan, and zoom
   - Left click + drag: Rotate view
   - Right click + drag: Pan view
   - Scroll: Zoom in/out

3. **Chat to Modify**:
   - Type natural language commands in the chat
   - Examples:
     - "Move the sofa closer to the window"
     - "Add a chair next to the desk"
     - "Change the table color to blue"
     - "Remove the lamp"
     - "Rotate the bed 90 degrees"

## 🎨 Example Floor Plans

For testing, you can use:
- Simple hand-drawn floor plans
- CAD software exports (AutoCAD, SketchUp)
- Online floor plan tools
- Photos of architectural drawings

**Tip**: Clear, high-contrast images with labeled furniture work best!

## 🔧 Troubleshooting

### Backend Issues

**"Cannot connect to backend server"**:
- Make sure Flask server is running on port 5000
- Check if `OPENAI_API_KEY` is set in `.env` file
- Verify firewall isn't blocking port 5000

**"OpenAI API Error"**:
- Verify your API key is valid
- Check your OpenAI account has credits
- Ensure you're using GPT-4o model access

### Frontend Issues

**"CORS Error"**:
- Make sure Flask CORS is enabled (already configured in `app.py`)
- Try accessing frontend from `localhost` not `127.0.0.1`

**"Three.js not loading"**:
- Check internet connection (CDN required)
- Try refreshing the page

## 📁 Project Structure

```
spacify1/
├── backend/
│   ├── app.py              # Flask server with API endpoints
│   ├── prompts.py          # OpenAI prompt templates
│   ├── requirements.txt    # Python dependencies
│   ├── .env               # Environment variables (create this)
│   └── .gitignore         # Git ignore rules
├── frontend/
│   ├── index.html         # Main HTML page
│   ├── css/
│   │   └── style.css      # Styling
│   └── js/
│       ├── main.js        # Application logic
│       ├── scene.js       # Three.js 3D rendering
│       └── api.js         # Backend API calls
└── README.md              # This file
```

## 🛠️ Technology Stack

### Backend
- **Flask**: Web framework
- **OpenAI Python SDK**: API integration
- **python-dotenv**: Environment management
- **flask-cors**: CORS handling

### Frontend
- **Three.js**: 3D graphics library
- **OrbitControls**: Camera controls
- **Vanilla JavaScript**: No framework dependencies

## 🎯 API Endpoints

### `GET /api/health`
Health check endpoint

### `POST /api/analyze-floor-plan`
- **Input**: Multipart form data with `image` file
- **Output**: JSON with room dimensions, furniture objects, doors, windows

### `POST /api/chat`
- **Input**: JSON with `message` (string) and `scene` (object)
- **Output**: Updated scene JSON

## 🔐 Security Notes

- **Never commit `.env` file** to version control
- Keep your OpenAI API key secret
- In production, use proper authentication
- Add rate limiting for API endpoints

## 🚧 Future Enhancements

- [ ] Load actual 3D furniture models
- [ ] Export scene to common 3D formats (OBJ, GLB)
- [ ] Multi-room support
- [ ] Texture and material selection
- [ ] Measurement tools
- [ ] Save/load projects
- [ ] Collaborative editing

## 📄 License

MIT License - feel free to use this project for learning and development!

## 🙏 Credits

Inspired by the [Spacify Framework](https://papers.cumincad.org/data/works/att/acadia23_v2_430.pdf) research paper from Harvard University.

## 📞 Support

If you encounter issues:
1. Check the troubleshooting section
2. Verify all setup steps were completed
3. Check browser console for errors (F12)
4. Review Flask server logs

---

**Built with ❤️ using OpenAI, Three.js, and Flask**

