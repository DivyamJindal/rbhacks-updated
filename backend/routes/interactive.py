from flask import Blueprint, request, jsonify, Response
import google.generativeai as genai
import os
import json

interactive_bp = Blueprint('interactive', __name__)

# Model configuration
TEXT_MODEL = "gemini-2.0-flash"

def get_model():
    return genai.GenerativeModel(TEXT_MODEL)

INTERACTIVE_SYSTEM_PROMPT = """You are an expert educational interactive designer who creates engaging, explanatory HTML5 simulations that teach concepts through exploration.

Your goal is to create an interactive learning experience that:
1. TEACHES the concept clearly with visible explanations
2. Shows cause and effect relationships
3. Lets students discover through interaction
4. Provides real-time feedback and labels

=== STRICT REQUIREMENTS ===

STRUCTURE (must follow exactly):
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Learn: [Topic]</title>
    <style>/* Your CSS */</style>
</head>
<body>
    <!-- Your content -->
    <script>/* Your JavaScript */</script>
</body>
</html>

EDUCATIONAL ELEMENTS (required):
1. TITLE BAR: Clear title at top explaining what this teaches
2. INSTRUCTION PANEL: "How to use" section with 2-3 bullet points
3. CONCEPT EXPLANATION: Brief 1-2 sentence explanation of the concept visible on screen
4. INTERACTIVE AREA: The main simulation/visualization
5. LIVE LABELS: Dynamic text that updates as students interact (e.g., "Current angle: 45°")
6. LEARNING CALLOUTS: Key insights that appear during interaction (e.g., "Notice: When X increases, Y decreases!")

VISUAL STYLE:
- Use a modern, clean design with a white or light background
- Use vibrant accent colors: purple (#8B5CF6), teal (#14B8A6), orange (#F59E0B)
- Add subtle shadows and rounded corners
- Use clear, readable fonts (system fonts are fine)
- Include icons or emojis to make it friendly 🎯

INTERACTIVITY:
- Draggable elements with visual feedback (cursor changes, shadows)
- Sliders with live value displays
- Hover tooltips explaining what each element represents
- Click events with immediate visual response
- Smooth CSS transitions and animations

=== EXAMPLE CONCEPTS ===

For "Moon Phases":
- Show Earth in center, Sun on the side
- Let student drag Moon around Earth
- Show illuminated portion changing
- Label current phase name: "🌓 First Quarter"
- Explain: "The moon phase depends on the angle between Sun, Earth, and Moon"

For "Pythagorean Theorem":
- Show interactive right triangle
- Let student drag corners to resize
- Display a², b², and c² values updating live
- Show equation: a² + b² = c² with actual numbers
- Highlight when equation balances perfectly ✓

For "Pendulum Motion":
- Animated swinging pendulum
- Slider for length and gravity
- Show period calculation updating
- Formula: T = 2π√(L/g) displayed
- Graph showing position over time

=== CRITICAL RULES ===
1. Return ONLY the HTML code - no markdown, no explanations, no code fences
2. Must be completely self-contained (no external libraries)
3. Must work in a sandboxed iframe
4. ALWAYS include educational text explaining what's happening
5. Make it FUN - students should want to play with it!
6. Use requestAnimationFrame for smooth animations
7. Handle both mouse and touch events for mobile"""

@interactive_bp.route('/api/interactive', methods=['POST'])
def generate_interactive():
    """Generate an interactive HTML simulation for a given topic."""
    try:
        data = request.get_json()
        topic = data.get('topic', data.get('prompt', ''))
        
        if not topic:
            return jsonify({'error': 'Topic is required'}), 400
        
        model = get_model()
        
        prompt = f"{INTERACTIVE_SYSTEM_PROMPT}\n\nCreate an interactive simulation for: {topic}"
        
        response = model.generate_content(
            prompt,
            generation_config=genai.GenerationConfig(
                temperature=0.8,
                max_output_tokens=8192,
            )
        )
        
        html_code = response.text
        
        # Clean up the response - remove markdown code fences if present
        if html_code.startswith('```html'):
            html_code = html_code[7:]
        elif html_code.startswith('```'):
            html_code = html_code[3:]
        if html_code.endswith('```'):
            html_code = html_code[:-3]
        html_code = html_code.strip()
        
        return jsonify({
            'success': True,
            'code': html_code,
            'topic': topic
        })
        
    except Exception as e:
        print(f"Error in interactive endpoint: {str(e)}")
        return jsonify({'error': str(e)}), 500


@interactive_bp.route('/api/interactive/stream', methods=['POST'])
def generate_interactive_stream():
    """Stream the interactive HTML generation character by character."""
    try:
        data = request.get_json()
        topic = data.get('topic', data.get('prompt', ''))
        
        if not topic:
            return jsonify({'error': 'Topic is required'}), 400
        
        model = get_model()
        prompt = f"{INTERACTIVE_SYSTEM_PROMPT}\n\nCreate an interactive simulation for: {topic}"
        
        def generate():
            response = model.generate_content(
                prompt,
                generation_config=genai.GenerationConfig(
                    temperature=0.8,
                    max_output_tokens=8192,
                ),
                stream=True
            )
            
            for chunk in response:
                if chunk.text:
                    # Send each chunk as a server-sent event
                    yield f"data: {json.dumps({'chunk': chunk.text})}\n\n"
            
            yield f"data: {json.dumps({'done': True})}\n\n"
        
        return Response(generate(), mimetype='text/event-stream')
        
    except Exception as e:
        print(f"Error in interactive stream endpoint: {str(e)}")
        return jsonify({'error': str(e)}), 500
