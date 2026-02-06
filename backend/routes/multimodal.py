from flask import Blueprint, request, jsonify
import google.generativeai as genai
import os
import base64

multimodal_bp = Blueprint('multimodal', __name__)

# Configure Gemini API
genai.configure(api_key=os.environ.get('GEMINI_API_KEY'))
model = genai.GenerativeModel('gemini-2.0-flash')

def process_base64_image(data_url: str) -> bytes:
    """Extract image bytes from base64 data URL"""
    if ',' in data_url:
        header, data = data_url.split(',', 1)
        return base64.b64decode(data)
    return base64.b64decode(data_url)

def get_mime_type(data_url: str) -> str:
    """Extract MIME type from data URL"""
    if data_url.startswith('data:'):
        # Format: data:image/png;base64,...
        mime_part = data_url.split(';')[0]
        return mime_part.replace('data:', '')
    return 'image/png'  # Default


@multimodal_bp.route('/api/multimodal/analyze', methods=['POST'])
def analyze_multimodal():
    """Analyze multi-modal input (text + images + audio transcription)"""
    data = request.json
    text = data.get('text', '')
    attachments = data.get('attachments', [])
    context = data.get('context', '')  # Additional context like current topic
    
    if not text and not attachments:
        return jsonify({'success': False, 'error': 'No input provided'}), 400
    
    # Build the prompt with all modalities
    parts = []
    
    # Add system context
    system_prompt = """You are a helpful educational AI tutor analyzing student input.
The student may provide text questions, images (like homework problems, diagrams, or whiteboard drawings), 
or voice recordings (transcribed to text).

Analyze all provided inputs together and provide:
1. A clear, educational explanation
2. Step-by-step solutions if applicable
3. Related concepts the student should understand

Be encouraging and supportive while maintaining accuracy."""
    
    if context:
        system_prompt += f"\n\nCurrent topic context: {context}"
    
    # Process text input
    full_prompt = system_prompt + "\n\n"
    if text:
        full_prompt += f"Student's question: {text}\n\n"
    
    # Process attachments
    image_parts = []
    for attachment in attachments:
        att_type = attachment.get('type')
        att_data = attachment.get('data', '')
        att_name = attachment.get('name', '')
        
        if att_type in ['image', 'screenshot']:
            try:
                image_bytes = process_base64_image(att_data)
                mime_type = get_mime_type(att_data)
                image_parts.append({
                    'mime_type': mime_type,
                    'data': base64.b64encode(image_bytes).decode()
                })
                full_prompt += f"[Image attached: {att_name}]\n"
            except Exception as e:
                full_prompt += f"[Failed to process image: {att_name}]\n"
        
        elif att_type == 'audio':
            # For audio, we'll note that transcription would be handled client-side
            # In a full implementation, we'd use speech-to-text here
            full_prompt += f"[Audio recording attached: {att_name} - Please ask student to describe their question verbally or in text]\n"
        
        elif att_type == 'file':
            full_prompt += f"[File attached: {att_name}]\n"
    
    try:
        # Build content for Gemini
        content = [full_prompt]
        
        # Add images to content (for vision model)
        for img in image_parts:
            content.append({
                'mime_type': img['mime_type'],
                'data': img['data']
            })
        
        response = model.generate_content(content)
        
        return jsonify({
            'success': True,
            'response': response.text,
            'processed_attachments': len(attachments),
            'has_images': len(image_parts) > 0
        })
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500


@multimodal_bp.route('/api/multimodal/transcribe', methods=['POST'])
def transcribe_audio():
    """Transcribe audio recording to text"""
    data = request.json
    audio_data = data.get('audio', '')
    
    if not audio_data:
        return jsonify({'success': False, 'error': 'No audio data provided'}), 400
    
    # In a full implementation, we'd use a speech-to-text service like Google Cloud Speech-to-Text
    # For now, return a placeholder indicating the feature requires additional setup
    return jsonify({
        'success': True,
        'transcription': '',
        'message': 'Audio transcription requires Google Cloud Speech-to-Text API setup. Please type your question for now.'
    })


@multimodal_bp.route('/api/multimodal/extract-text', methods=['POST'])
def extract_text_from_image():
    """Extract text/equations from an image using OCR"""
    data = request.json
    image_data = data.get('image', '')
    
    if not image_data:
        return jsonify({'success': False, 'error': 'No image data provided'}), 400
    
    try:
        image_bytes = process_base64_image(image_data)
        mime_type = get_mime_type(image_data)
        
        prompt = """Analyze this image and extract any text, mathematical equations, or diagrams you see.
Format the output as:
- Text: [extracted text]
- Equations: [mathematical equations in LaTeX format]
- Diagrams: [description of any diagrams or visual elements]"""
        
        content = [
            prompt,
            {
                'mime_type': mime_type,
                'data': base64.b64encode(image_bytes).decode()
            }
        ]
        
        response = model.generate_content(content)
        
        return jsonify({
            'success': True,
            'extracted': response.text
        })
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500
