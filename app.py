import os
import uuid
from flask import Flask, request, jsonify, send_file, render_template
from TTS.api import TTS
import torch

app = Flask(__name__)

# Initialize model
device = "cuda" if torch.cuda.is_available() else "cpu"
print(f"Loading TTS model on {device}...")
# fast_pitch is fast and does not require espeak on Windows
tts = TTS("tts_models/en/ljspeech/fast_pitch").to(device)
print("Model loaded successfully.")

# Setup basic outputs folder if missing
OUTPUT_DIR = os.path.join(os.path.dirname(__file__), "static", "outputs")
os.makedirs(OUTPUT_DIR, exist_ok=True)

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/api/tts', methods=['POST'])
def synthesize():
    data = request.json
    if not data or 'text' not in data:
        return jsonify({'error': 'No text provided'}), 400
    
    text = data['text'][:1000] # Limit length
    if not text.strip():
         return jsonify({'error': 'Empty text provided'}), 400

    # Generate a unique filename
    filename = f"tts_{uuid.uuid4().hex}.wav"
    output_path = os.path.join(OUTPUT_DIR, filename)

    try:
        # Generate speech
        tts.tts_to_file(text=text, file_path=output_path)
        
        # Return URL to the file
        file_url = f"/static/outputs/{filename}"
        return jsonify({'success': True, 'audio_url': file_url})
    except Exception as e:
        print(f"Error synthesizing speech: {e}")
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    app.run(debug=True, port=5000, host='0.0.0.0')
