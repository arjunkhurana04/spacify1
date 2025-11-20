# 🚀 Quick Setup Guide

Follow these steps to get Spacify running on your machine.

## Step 1: Get OpenAI API Key

1. Go to https://platform.openai.com/api-keys
2. Create an account or sign in
3. Click "Create new secret key"
4. Copy the key (starts with `sk-`)
5. Keep it safe - you'll need it in Step 3

## Step 2: Install Python Dependencies

Open terminal in the `backend` folder:

```bash
cd backend

# Create virtual environment
python -m venv venv

# Activate it
# Windows:
venv\Scripts\activate
# Mac/Linux:
source venv/bin/activate

# Install packages
pip install -r requirements.txt
```

## Step 3: Configure Environment

In the `backend` folder, create a file named `.env`:

```
OPENAI_API_KEY=sk-your-actual-key-here
FLASK_ENV=development
```

**Important**: Replace `sk-your-actual-key-here` with your real API key from Step 1!

## Step 4: Start Backend Server

In the `backend` folder (with venv activated):

```bash
python app.py
```

You should see:
```
* Running on http://127.0.0.1:5000
```

**Keep this terminal window open!**

## Step 5: Start Frontend Server

Open a **new terminal** window in the `frontend` folder:

```bash
cd frontend

# Choose one of these options:

# Option A: Python
python -m http.server 8000

# Option B: Node.js
npx http-server -p 8000 --yes

# Option C: Use VS Code "Live Server" extension
# (Right-click index.html → Open with Live Server)
```

## Step 6: Open in Browser

Navigate to:
```
http://localhost:8000
```

## Step 7: Test It!

1. Upload a floor plan image (you can draw a simple one or find online)
2. Click "Analyze Floor Plan"
3. Wait for AI to process it (~5-10 seconds)
4. Try chat commands like:
   - "Move the sofa to the left"
   - "Add a chair"
   - "Make the bed blue"

## ✅ Verification Checklist

- [ ] Backend server running on port 5000
- [ ] Frontend server running on port 8000
- [ ] `.env` file created with valid API key
- [ ] Browser opened to http://localhost:8000
- [ ] No errors in browser console (press F12)
- [ ] No errors in backend terminal

## ❌ Common Issues

### "Cannot connect to backend server"
→ Make sure backend is running on port 5000

### "OpenAI API error" 
→ Check your API key in `.env` file
→ Verify you have credits in your OpenAI account

### "Module not found"
→ Make sure you activated venv and ran `pip install -r requirements.txt`

### "Port already in use"
→ Choose a different port number (e.g., 8001, 8080)

## 💡 Tips

- Use clear, simple floor plan images for best results
- The AI works better with labeled furniture
- Keep commands simple and specific
- Wait for each operation to complete before sending another

## 🎯 Next Steps

Once everything works:
1. Try different floor plan layouts
2. Experiment with various chat commands
3. Explore the 3D controls (rotate, pan, zoom)
4. Check out the code to understand how it works!

---

Need help? Check the main README.md for more details.

