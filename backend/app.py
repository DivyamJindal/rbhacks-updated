from flask import Flask, request, jsonify
from flask_cors import CORS
import google.generativeai as genai
import os
import base64
from dotenv import load_dotenv
import tempfile
import time
from gtts import gTTS
import io

# Load environment variables
load_dotenv()

# Initialize Flask app
app = Flask(__name__)
CORS(app)

# Register blueprints
from routes.socratic import socratic_bp
from routes.difficulty import difficulty_bp
from routes.multimodal import multimodal_bp
from routes.interactive import interactive_bp
from routes.storyboard import storyboard_bp
app.register_blueprint(socratic_bp)
app.register_blueprint(difficulty_bp)
app.register_blueprint(multimodal_bp)
app.register_blueprint(interactive_bp)
app.register_blueprint(storyboard_bp)

# Initialize Google Gemini
genai.configure(api_key=os.getenv("GOOGLE_GEMINI_API_KEY"))

# Model configurations - Using standard model names
TEXT_MODEL = "gemini-3-flash-preview"
VISION_MODEL = "gemini-3-flash-preview"

def get_text_model():
    return genai.GenerativeModel(TEXT_MODEL)

def get_vision_model():
    return genai.GenerativeModel(VISION_MODEL)

@app.route('/api/explanation', methods=['POST'])
def get_explanation():
    try:
        data = request.get_json()
        prompt = data.get('prompt')
        
        if not prompt:
            return jsonify({'error': 'Prompt is required'}), 400

        model = get_text_model()
        
        system_prompt = """You are a helpful educational assistant that explains concepts clearly and concisely. 
Format your responses using LaTeX for mathematical expressions (enclosed in \\[ \\] for display mode or \\( \\) for inline mode) 
and markdown-style headers (# for main headers, ## for subheaders, etc.). 
Structure your explanations with clear sections, examples, and visual descriptions."""

        response = model.generate_content(
            f"{system_prompt}\n\nUser question: {prompt}",
            generation_config=genai.GenerationConfig(
                temperature=0.7,
                max_output_tokens=2048,
            )
        )
        
        message_content = response.text
        return jsonify({'response': message_content})

    except Exception as e:
        print(f"Error in explanation endpoint: {str(e)}")
        return jsonify({'error': str(e)}), 500

@app.route('/api/vision', methods=['POST'])
def analyze_image():
    try:
        data = request.get_json()
        prompt = data.get('prompt')
        image = data.get('image')

        if not prompt or not image:
            return jsonify({'error': 'Both prompt and image are required'}), 400

        try:
            image_data = base64.b64decode(image)
        except:
            return jsonify({'error': 'Invalid base64 image data'}), 400

        model = get_vision_model()
        
        system_prompt = """You are a helpful math tutor that analyzes handwritten mathematical expressions and provides step-by-step solutions. 
Format your responses using LaTeX for mathematical expressions (enclosed in \\[ \\] for display mode or \\( \\) for inline mode) 
and markdown-style headers (# for main headers, ## for subheaders, etc.)."""

        # Create image part for Gemini
        image_part = {
            "mime_type": "image/png",
            "data": image_data
        }

        response = model.generate_content(
            [f"{system_prompt}\n\n{prompt}", image_part],
            generation_config=genai.GenerationConfig(
                temperature=0.4,
                max_output_tokens=4096,
            )
        )

        message_content = response.text
        return jsonify({'response': message_content})

    except Exception as e:
        print(f"Error in vision endpoint: {str(e)}")
        return jsonify({'error': str(e)}), 500

@app.route('/api/speech', methods=['POST'])
def text_to_speech():
    try:
        data = request.get_json()
        prompt = data.get('prompt')

        if not prompt:
            return jsonify({'error': 'Prompt is required'}), 400

        # Use gTTS for text-to-speech (free alternative)
        tts = gTTS(text=prompt, lang='en', slow=False)
        
        # Save to bytes buffer
        audio_buffer = io.BytesIO()
        tts.write_to_fp(audio_buffer)
        audio_buffer.seek(0)
        
        audio_base64 = base64.b64encode(audio_buffer.read()).decode()
        return jsonify({'response': audio_base64})

    except Exception as e:
        print(f"Error in speech endpoint: {str(e)}")
        return jsonify({'error': str(e)}), 500

@app.route('/api/magick', methods=['POST'])
def generate_math_video():
    data = request.get_json()
    prompt = data.get('prompt')
    
    if not prompt:
        return jsonify({'error': 'Prompt is required'}), 400

    temp_dir = None
    try:
        model = get_text_model()
        
        system_prompt = """You are an expert in creating educational videos using Manim Community Edition. 
Generate a Python script that uses Manim to visualize the user's concept.

STRICT CODE REQUIREMENTS:
1. Start with `from manim import *`
2. Define a class named `MathScene` that inherits from `Scene`.
3. Implement the `construct(self)` method.
4. Use ONLY standard Manim Community methods.
5. DO NOT use `if __name__ == "__main__":` or `scene.render()`. The script will be run via command line.
6. Use `MathTex` for equations (using LaTeX syntax) and `Text` for regular text.
7. Keep animations simple and clear: `Write`, `FadeIn`, `Transform`, `Create`.
8. Position elements using `.to_edge()`, `.next_to()`, `.move_to()`.
9. Ensure the animation lasts between 10-30 seconds.

STRICT RESPONSE FORMAT:
NARRATION:
[Write a short, engaging narration script (max 4 sentences) explaining the concept]

ANIMATION:
[Python code for Manim]
"""

        response = model.generate_content(
            f"{system_prompt}\n\nUser Concept: {prompt}",
            generation_config=genai.GenerationConfig(
                temperature=0.2, # Lower temperature for more stable code
                max_output_tokens=4096,
            )
        )
        
        response_content = response.text
        
        # Parse response
        narration_start = response_content.find('NARRATION:')
        animation_start = response_content.find('ANIMATION:')
        
        if narration_start == -1 or animation_start == -1:
            return jsonify({'error': 'Failed to generate valid script format'}), 500
            
        narration_script = response_content[narration_start + 10:animation_start].strip()
        animation_code = response_content[animation_start + 10:].strip()
        
        # Strip markdown code blocks if present
        if animation_code.startswith("```python"):
            animation_code = animation_code[9:]
        if animation_code.startswith("```"):
            animation_code = animation_code[3:]
        if animation_code.endswith("```"):
            animation_code = animation_code[:-3]
        
        animation_code = animation_code.strip()

        # Generate audio narration
        try:
            tts = gTTS(text=narration_script, lang='en', slow=False)
            temp_dir = tempfile.mkdtemp()
            audio_path = os.path.join(temp_dir, "narration.mp3")
            tts.save(audio_path)
        except Exception as e:
            print(f"TTS Error: {e}")
            narration_script = "Audio generation failed, but here is the script: " + narration_script
            # Continue without audio if TTS fails for some reason
            audio_path = None

        # Write Manim script to file
        script_path = os.path.join(temp_dir, "scene.py")
        with open(script_path, "w") as f:
            f.write(animation_code)

        # Run Manim via subprocess
        # -ql = pure low quality (faster)
        # --media_dir = output directory
        cmd = [
            "manim", 
            "-ql", 
            "--media_dir", temp_dir,
            "-o", "output",
            "--format", "mp4",
            script_path, 
            "MathScene"
        ]
        
        print(f"Running command: {' '.join(cmd)}")
        
        import subprocess
        process = subprocess.run(
            cmd, 
            cwd=temp_dir,
            check=False,
            capture_output=True,
            text=True
        )

        if process.returncode != 0:
            print(f"Manim failed:\nSTDOUT:\n{process.stdout}\nSTDERR:\n{process.stderr}")
            return jsonify({
                'error': 'Video generation failed', 
                'details': process.stderr,
                'script': narration_script,
                'code': animation_code
            }), 500

        # Find the output video
        # Manim outputs to media_dir/videos/scene/quality/output.mp4 usually
        # But we specified -o output, so we need to find it exactly
        video_path = None
        for root, dirs, files in os.walk(temp_dir):
            if "output.mp4" in files:
                video_path = os.path.join(root, "output.mp4")
                break
        
        if not video_path:
            print("Video output not found in temp dir")
            return jsonify({
                'error': 'Video output not found',
                'details': process.stdout,
                'script': narration_script,
                'code': animation_code
            }), 500

        # Combine video and audio
        final_video_path = os.path.join(temp_dir, "final.mp4")
        
        try:
            from moviepy.editor import VideoFileClip, AudioFileClip, CompositeVideoClip
            video_clip = VideoFileClip(video_path)
            
            if audio_path and os.path.exists(audio_path):
                audio_clip = AudioFileClip(audio_path)
                # Loop video if audio is longer, or cut audio if video is longer?
                # Usually better to let video play out or loop logic. 
                # For simplicity, we just set audio. If video is shorter, audio cuts off.
                # Let's make sure video is at least as long as audio?
                # Actually, Manim video length is determined by the script.
                # We'll just set the audio and let it be.
                
                final_clip = video_clip.set_audio(audio_clip)
                final_clip.write_videofile(final_video_path, codec='libx264', audio_codec='aac', logger=None)
            else:
                final_video_path = video_path

            # Read result
            with open(final_video_path, 'rb') as f:
                video_data = f.read()
                
            video_base64 = base64.b64encode(video_data).decode()
            
            return jsonify({
                'response': {
                    'video': video_base64,
                    'type': 'video/mp4',
                    'script': narration_script
                }
            })

        except ImportError:
             # Fallback if moviepy fails
            with open(video_path, 'rb') as f:
                video_data = f.read()
            video_base64 = base64.b64encode(video_data).decode()
            return jsonify({
                'response': {
                    'video': video_base64,
                    'type': 'video/mp4',
                    'script': narration_script,
                    'note': 'Audio merging failed'
                }
            })

    except Exception as e:
        import traceback
        traceback.print_exc()
        return jsonify({'error': str(e)}), 500
        
    finally:
        # cleanup
        try:
            import shutil
            if temp_dir and os.path.exists(temp_dir):
                shutil.rmtree(temp_dir)
        except:
            pass

@app.route('/api/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy',
        'version': '2.0.0',
        'ai_provider': 'Google Gemini'
    })

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5001, debug=True)