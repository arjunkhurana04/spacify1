"""
Spacify Backend - Flask API with OpenAI Integration
"""

import os
import json
import base64
from flask import Flask, request, jsonify
from flask_cors import CORS
from openai import OpenAI
from dotenv import load_dotenv
import prompts

# Load environment variables
load_dotenv()

app = Flask(__name__)
CORS(app)  # Enable CORS for frontend communication

# Initialize OpenAI client
client = OpenAI(api_key=os.getenv('OPENAI_API_KEY'))

@app.route('/api/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({"status": "healthy", "message": "Spacify backend is running"})

@app.route('/api/analyze-floor-plan', methods=['POST'])
def analyze_floor_plan():
    """
    Analyze uploaded floor plan image using OpenAI Vision API
    Expects: multipart/form-data with 'image' file
    Returns: JSON with 3D scene data
    """
    try:
        # Check if image is in request
        if 'image' not in request.files:
            return jsonify({"error": "No image file provided"}), 400
        
        image_file = request.files['image']
        
        if image_file.filename == '':
            return jsonify({"error": "Empty filename"}), 400
        
        # Read and encode image to base64
        image_data = image_file.read()
        base64_image = base64.b64encode(image_data).decode('utf-8')
        
        # Determine image format
        image_format = image_file.content_type.split('/')[-1]
        if image_format not in ['jpeg', 'jpg', 'png', 'gif', 'webp']:
            image_format = 'jpeg'  # default
        
        # Call OpenAI Vision API
        response = client.chat.completions.create(
            model="gpt-4o",  # Updated model with vision capabilities
            messages=[
                {
                    "role": "user",
                    "content": [
                        {
                            "type": "text",
                            "text": prompts.get_vision_prompt()
                        },
                        {
                            "type": "image_url",
                            "image_url": {
                                "url": f"data:image/{image_format};base64,{base64_image}"
                            }
                        }
                    ]
                }
            ],
            max_tokens=2000,
            temperature=0.3  # Lower temperature for more consistent structured output
        )
        
        # Extract the response content
        content = response.choices[0].message.content
        
        # Parse JSON from response (remove markdown formatting if present)
        if '```json' in content:
            content = content.split('```json')[1].split('```')[0].strip()
        elif '```' in content:
            content = content.split('```')[1].split('```')[0].strip()
        
        scene_data = json.loads(content)
        
        # Validate basic structure
        if 'room' not in scene_data or 'objects' not in scene_data:
            return jsonify({"error": "Invalid scene structure returned from AI"}), 500
        
        return jsonify(scene_data)
    
    except json.JSONDecodeError as e:
        return jsonify({"error": f"Failed to parse AI response as JSON: {str(e)}"}), 500
    except Exception as e:
        return jsonify({"error": f"Error analyzing floor plan: {str(e)}"}), 500

@app.route('/api/chat', methods=['POST'])
def chat():
    """
    Process chat message and modify 3D scene
    Expects: JSON with 'message' (string) and 'scene' (object)
    Returns: Updated scene JSON
    """
    try:
        data = request.get_json()
        
        if not data or 'message' not in data or 'scene' not in data:
            return jsonify({"error": "Missing 'message' or 'scene' in request"}), 400
        
        user_message = data['message']
        current_scene = data['scene']
        
        # Call OpenAI Chat API
        response = client.chat.completions.create(
            model="gpt-4o",
            messages=[
                {
                    "role": "system",
                    "content": prompts.get_chat_system_message()
                },
                {
                    "role": "user",
                    "content": f"Current scene:\n{json.dumps(current_scene, indent=2)}\n\nUser command: {user_message}"
                }
            ],
            temperature=0.3,
            max_tokens=2000
        )
        
        # Extract the response content
        content = response.choices[0].message.content
        
        # Parse JSON from response (remove markdown formatting if present)
        if '```json' in content:
            content = content.split('```json')[1].split('```')[0].strip()
        elif '```' in content:
            content = content.split('```')[1].split('```')[0].strip()
        
        updated_scene = json.loads(content)
        
        # Validate basic structure
        if 'room' not in updated_scene or 'objects' not in updated_scene:
            return jsonify({"error": "Invalid scene structure returned from AI"}), 500
        
        return jsonify(updated_scene)
    
    except json.JSONDecodeError as e:
        return jsonify({"error": f"Failed to parse AI response as JSON: {str(e)}"}), 500
    except Exception as e:
        return jsonify({"error": f"Error processing chat message: {str(e)}"}), 500

if __name__ == '__main__':
    # Check if API key is set
    if not os.getenv('OPENAI_API_KEY'):
        print("WARNING: OPENAI_API_KEY not found in environment variables!")
        print("Please create a .env file with your API key")
    
    app.run(debug=True, port=5000)

