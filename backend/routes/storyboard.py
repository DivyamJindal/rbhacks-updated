from flask import Blueprint, request, jsonify
import google.generativeai as genai
import os
import base64
import json
import re

storyboard_bp = Blueprint('storyboard', __name__, url_prefix='/api/storyboard')

# Model configuration
TEXT_MODEL = "gemini-3-flash-preview"
VISION_MODEL = "gemini-3-flash-preview"

def get_text_model():
    return genai.GenerativeModel(TEXT_MODEL)

def get_vision_model():
    return genai.GenerativeModel(VISION_MODEL)


# ============================================================
# AGENT 1: VISIONIZER
# Analyzes child's drawing and creates character description
# ============================================================
@storyboard_bp.route('/character', methods=['POST'])
def visionizer_agent():
    """
    Visionizer Agent - Analyzes a child's drawing and creates a character description.
    
    Input: 
        - image: Base64 encoded drawing image
        - name: Character name (string)
    
    Output:
        - characterDescription: Detailed description of the character
        - characterTraits: List of personality traits
        - visualDescription: Description for image generation
    """
    try:
        data = request.get_json()
        image_data = data.get('image')
        character_name = data.get('name', 'Hero')
        
        if not image_data:
            return jsonify({'error': 'Image is required'}), 400
        
        # Remove data URL prefix if present
        if 'base64,' in image_data:
            image_data = image_data.split('base64,')[1]
        
        # Create the prompt for Visionizer
        visionizer_prompt = f"""You are the Visionizer Agent - a friendly AI that helps bring children's drawings to life!

Analyze this drawing that a child made for their story character named "{character_name}".

Look at the drawing carefully and describe:
1. What the character looks like (colors, shapes, features)
2. What kind of creature/person it might be
3. Suggested personality traits based on the drawing style
4. Any special features or accessories

Be creative, encouraging, and age-appropriate. Make the character feel magical and special!

Respond in this JSON format:
{{
    "characterDescription": "A friendly paragraph describing the character for the child",
    "visualDescription": "A detailed visual description for generating story illustrations",
    "characterTraits": ["trait1", "trait2", "trait3"],
    "specialPowers": ["power1", "power2"],
    "catchphrase": "A fun catchphrase for the character"
}}"""

        # Use vision model to analyze the drawing
        model = get_vision_model()
        
        image_parts = [
            {
                "mime_type": "image/png",
                "data": image_data
            }
        ]
        
        response = model.generate_content([visionizer_prompt, image_parts[0]])
        
        # Parse the response
        response_text = response.text
        
        # Try to extract JSON from response
        json_match = re.search(r'\{[\s\S]*\}', response_text)
        if json_match:
            character_data = json.loads(json_match.group())
        else:
            # Fallback if JSON parsing fails
            character_data = {
                "characterDescription": f"{character_name} is a wonderful character you created! They look brave and ready for adventure.",
                "visualDescription": f"A colorful, child-drawn character named {character_name}",
                "characterTraits": ["brave", "friendly", "curious"],
                "specialPowers": ["super creativity", "making friends"],
                "catchphrase": f"Let's go on an adventure!"
            }
        
        character_data['name'] = character_name
        
        return jsonify({
            'success': True,
            'character': character_data
        })
        
    except Exception as e:
        print(f"Visionizer Agent Error: {str(e)}")
        return jsonify({'error': str(e)}), 500


# ============================================================
# AGENT 2: QUEST CREATOR
# Generates an 8-scene story with choices and Q&A
# ============================================================
@storyboard_bp.route('/story', methods=['POST'])
def quest_creator_agent():
    """
    Quest Creator Agent - Generates an interactive 8-scene story.
    
    Input:
        - character: Character object from Visionizer
        - theme: Story theme (space, ocean, jungle, magic, dinosaur, superhero)
        - educationalFocus: Optional educational topic to weave in
    
    Output:
        - story: Array of 8 scene objects with text, choices, and questions
    """
    try:
        data = request.get_json()
        character = data.get('character', {})
        theme = data.get('theme', 'magic')
        educational_focus = data.get('educationalFocus', 'general learning')
        
        character_name = character.get('name', 'Hero')
        character_desc = character.get('characterDescription', 'a brave adventurer')
        traits = character.get('characterTraits', ['brave', 'curious'])
        powers = character.get('specialPowers', ['creativity'])
        
        # Theme descriptions
        theme_settings = {
            'space': 'outer space with planets, stars, rockets, and friendly aliens',
            'ocean': 'the deep ocean with colorful fish, coral reefs, and underwater kingdoms',
            'jungle': 'a magical jungle with talking animals, ancient temples, and hidden treasures',
            'magic': 'a magical kingdom with wizards, dragons, and enchanted forests',
            'dinosaur': 'prehistoric times with friendly dinosaurs and ancient volcanoes',
            'superhero': 'a colorful city where superheroes protect everyone'
        }
        
        setting = theme_settings.get(theme, theme_settings['magic'])
        
        quest_prompt = f"""You are the Quest Creator Agent - a master storyteller for children aged 5-10!

Create an exciting 8-scene interactive story featuring:
- Character: {character_name}
- Description: {character_desc}
- Traits: {', '.join(traits)}
- Special Powers: {', '.join(powers)}
- Setting: {setting}
- Educational Focus: {educational_focus}

IMPORTANT GUIDELINES:
1. Each scene should be 2-3 sentences, easy for children to understand
2. Include 2-3 scenes with CHOICES (let the child decide what happens)
3. Include 2-3 scenes with QUESTIONS (simple educational questions)
4. Make it fun, positive, and age-appropriate
5. The story should have a happy, encouraging ending
6. Weave in simple educational content naturally

Return ONLY valid JSON in this exact format:
{{
    "title": "The Adventure of {character_name}",
    "scenes": [
        {{
            "sceneNumber": 1,
            "text": "Story text here...",
            "backgroundPrompt": "Description for background image",
            "choices": [
                {{"text": "Choice 1 text", "nextScene": 2}},
                {{"text": "Choice 2 text", "nextScene": 2}}
            ]
        }},
        {{
            "sceneNumber": 2,
            "text": "Story text with a question...",
            "backgroundPrompt": "Description for background image",
            "question": {{
                "prompt": "A simple question about the story or educational topic",
                "options": ["Option A", "Option B", "Option C", "Option D"],
                "correctIndex": 0,
                "explanation": "Brief explanation of the answer"
            }}
        }}
    ]
}}

Generate all 8 scenes now. Make it magical!"""

        model = get_text_model()
        response = model.generate_content(quest_prompt)
        response_text = response.text
        
        # Parse JSON from response
        json_match = re.search(r'\{[\s\S]*\}', response_text)
        if json_match:
            story_data = json.loads(json_match.group())
        else:
            return jsonify({'error': 'Failed to generate story'}), 500
        
        return jsonify({
            'success': True,
            'story': story_data
        })
        
    except json.JSONDecodeError as e:
        print(f"JSON Parse Error: {str(e)}")
        return jsonify({'error': 'Failed to parse story data'}), 500
    except Exception as e:
        print(f"Quest Creator Agent Error: {str(e)}")
        return jsonify({'error': str(e)}), 500


# ============================================================
# AGENT 3: ILLUSTRATOR
# Generates background images for each scene
# ============================================================
@storyboard_bp.route('/scene-image', methods=['POST'])
def illustrator_agent():
    """
    Illustrator Agent - Generates a background image description for a scene.
    
    Note: Actual image generation requires Imagen API or similar.
    This returns a detailed prompt that can be used with image generation.
    
    Input:
        - sceneDescription: Description of the scene
        - characterVisual: Visual description of the character
        - style: Art style (default: "colorful children's book illustration")
    
    Output:
        - imagePrompt: Detailed prompt for image generation
        - placeholderColor: Suggested background color
    """
    try:
        data = request.get_json()
        scene_description = data.get('sceneDescription', '')
        character_visual = data.get('characterVisual', '')
        style = data.get('style', "colorful children's book illustration, whimsical, friendly")
        
        illustrator_prompt = f"""You are the Illustrator Agent - creating beautiful artwork for children's stories!

Create a detailed image generation prompt for this scene:
- Scene: {scene_description}
- Character: {character_visual}
- Style: {style}

The image should be:
1. Child-friendly and colorful
2. Whimsical and magical
3. Safe and positive
4. Clear and not too complex

Respond in JSON format:
{{
    "imagePrompt": "Detailed prompt for image generation...",
    "dominantColors": ["color1", "color2"],
    "mood": "happy/adventurous/mysterious/etc",
    "keyElements": ["element1", "element2", "element3"]
}}"""

        model = get_text_model()
        response = model.generate_content(illustrator_prompt)
        response_text = response.text
        
        json_match = re.search(r'\{[\s\S]*\}', response_text)
        if json_match:
            image_data = json.loads(json_match.group())
        else:
            image_data = {
                "imagePrompt": f"A colorful children's illustration of {scene_description}",
                "dominantColors": ["blue", "green"],
                "mood": "happy",
                "keyElements": ["character", "background"]
            }
        
        return jsonify({
            'success': True,
            'imageData': image_data
        })
        
    except Exception as e:
        print(f"Illustrator Agent Error: {str(e)}")
        return jsonify({'error': str(e)}), 500


# ============================================================
# FULL PIPELINE - Run all 3 agents in sequence
# ============================================================
@storyboard_bp.route('/generate', methods=['POST'])
def full_storyboard_pipeline():
    """
    Full Storyboard Pipeline - Runs all 3 agents to create a complete story.
    
    Input:
        - image: Base64 encoded character drawing
        - name: Character name
        - theme: Story theme (or 'custom' for custom topic)
        - customTopic: Custom topic/lesson from parents
        - educationalFocus: Educational topic to weave in
    
    Output:
        - character: Character data from Visionizer
        - story: Complete story from Quest Creator with morals
    """
    try:
        data = request.get_json()
        image_data = data.get('image')
        character_name = data.get('name', 'Hero')
        theme = data.get('theme', 'magic')
        custom_topic = data.get('customTopic', '')
        educational_focus = data.get('educationalFocus', '')
        
        # Determine the lesson/moral focus
        if custom_topic:
            lesson_focus = custom_topic
            theme_desc = f"a magical adventure that teaches about: {custom_topic}"
        else:
            lesson_focus = educational_focus if educational_focus else 'kindness and being a good friend'
            theme_settings = {
                'space': 'outer space with planets, stars, rockets, and friendly aliens. Teach about curiosity and exploration.',
                'ocean': 'the deep ocean with colorful fish, coral reefs, and underwater kingdoms. Teach about protecting nature.',
                'jungle': 'a magical jungle with talking animals and ancient temples. Teach about respecting animals and nature.',
                'magic': 'a magical kingdom with wizards, dragons, and enchanted forests. Teach about believing in yourself.',
                'dinosaur': 'prehistoric times with friendly dinosaurs. Teach about being brave and trying new things.',
                'superhero': 'a colorful city where heroes help others. Teach about kindness and helping those in need.'
            }
            theme_desc = theme_settings.get(theme, theme_settings['magic'])
        
        # Step 1: Run Visionizer (analyze drawing)
        if image_data and 'base64,' in image_data:
            image_data = image_data.split('base64,')[1]
        
        visionizer_prompt = f"""You are a friendly AI that brings children's drawings to life!

Analyze this drawing of a character named "{character_name}" drawn by a child.

Look at the colors, shapes, and style. Describe what you see in an encouraging, positive way.
Make the child feel proud of their creation!

Return ONLY valid JSON:
{{
    "characterDescription": "A warm, encouraging 2-sentence description of the character for the child to hear",
    "visualDescription": "A detailed visual description for story illustrations",
    "characterTraits": ["trait1", "trait2", "trait3"],
    "specialPowers": ["power1", "power2"],
    "catchphrase": "A fun, kid-friendly catchphrase"
}}"""

        vision_model = get_vision_model()
        
        if image_data:
            try:
                image_parts = [{"mime_type": "image/png", "data": image_data}]
                vision_response = vision_model.generate_content([visionizer_prompt, image_parts[0]])
            except Exception as vision_error:
                print(f"Vision error: {vision_error}")
                # Fallback without image
                vision_response = vision_model.generate_content(
                    f"Create a fun description for a child's character named {character_name}. Return JSON with characterDescription, visualDescription, characterTraits, specialPowers, and catchphrase."
                )
        else:
            vision_response = vision_model.generate_content(
                f"Create a fun description for a child's character named {character_name}. Return JSON with characterDescription, visualDescription, characterTraits, specialPowers, and catchphrase."
            )
        
        # Parse character data
        json_match = re.search(r'\{[\s\S]*?\}', vision_response.text)
        if json_match:
            try:
                character = json.loads(json_match.group())
            except json.JSONDecodeError:
                character = None
        else:
            character = None
            
        if not character:
            character = {
                "characterDescription": f"{character_name} is an amazing character you created! They look brave, creative, and ready for adventure!",
                "visualDescription": f"A colorful, lovable character named {character_name} with a big heart",
                "characterTraits": ["brave", "kind", "curious"],
                "specialPowers": ["super creativity", "making friends smile"],
                "catchphrase": "Let's go on an adventure!"
            }
        character['name'] = character_name
        
        # Step 2: Generate Story with Morals
        quest_prompt = f"""You are a master children's storyteller creating ORIGINAL stories for kids aged 5-10.

CREATE A UNIQUE 8-SCENE STORY with these elements:
- Hero: {character_name}
- Character Description: {character.get('characterDescription', 'a brave young hero')}
- Traits: {', '.join(character.get('characterTraits', ['brave', 'kind']))}
- Setting: {theme_desc}
- Main Lesson: {lesson_focus}

CRITICAL REQUIREMENTS:
1. Create a COMPLETELY ORIGINAL story - not retelling any existing fairy tale
2. Each scene should be 2-3 simple sentences that a child can understand
3. Include a clear MORAL LESSON that relates to: {lesson_focus}
4. Scene 4 and Scene 6 should have CHOICES for the child
5. Scene 3 and Scene 7 should have simple QUESTIONS with 4 options
6. Scene 8 should be the happy ending that clearly states the moral
7. Make it exciting, positive, and age-appropriate
8. Add a "moral" field to the final scene summarizing the lesson

Return ONLY valid JSON in this EXACT format:
{{
    "title": "A creative, engaging title for the story",
    "moral": "The main life lesson of this story in one sentence",
    "scenes": [
        {{
            "sceneNumber": 1,
            "text": "Opening scene that introduces {character_name} and the beginning of the adventure...",
            "backgroundPrompt": "Description of what the scene looks like"
        }},
        {{
            "sceneNumber": 2,
            "text": "The adventure continues...",
            "backgroundPrompt": "Scene description"
        }},
        {{
            "sceneNumber": 3,
            "text": "Scene with a question...",
            "backgroundPrompt": "Scene description",
            "question": {{
                "prompt": "A simple question related to the story or lesson",
                "options": ["Correct answer", "Wrong answer 1", "Wrong answer 2", "Wrong answer 3"],
                "correctIndex": 0,
                "explanation": "Why this is the right answer"
            }}
        }},
        {{
            "sceneNumber": 4,
            "text": "A scene where the child makes a choice...",
            "backgroundPrompt": "Scene description",
            "choices": [
                {{"text": "First choice option", "nextScene": 5}},
                {{"text": "Second choice option", "nextScene": 5}}
            ]
        }},
        {{
            "sceneNumber": 5,
            "text": "The result of the choice...",
            "backgroundPrompt": "Scene description"
        }},
        {{
            "sceneNumber": 6,
            "text": "Another moment of decision...",
            "backgroundPrompt": "Scene description",
            "choices": [
                {{"text": "First option", "nextScene": 7}},
                {{"text": "Second option", "nextScene": 7}}
            ]
        }},
        {{
            "sceneNumber": 7,
            "text": "Scene approaching the conclusion with a question...",
            "backgroundPrompt": "Scene description",
            "question": {{
                "prompt": "Question about the lesson learned",
                "options": ["Right answer", "Wrong 1", "Wrong 2", "Wrong 3"],
                "correctIndex": 0,
                "explanation": "Explanation"
            }}
        }},
        {{
            "sceneNumber": 8,
            "text": "Happy ending that wraps up the story and clearly shows the moral...",
            "backgroundPrompt": "Celebratory scene",
            "moral": "The key lesson in one sentence"
        }}
    ]
}}

Generate an ORIGINAL, CREATIVE story now!"""

        text_model = get_text_model()
        story_response = text_model.generate_content(quest_prompt)
        
        # Parse story data
        story_match = re.search(r'\{[\s\S]*\}', story_response.text)
        if story_match:
            try:
                story = json.loads(story_match.group())
            except json.JSONDecodeError as je:
                print(f"JSON decode error: {je}")
                story = None
        else:
            story = None
        
        if not story or 'scenes' not in story or len(story.get('scenes', [])) < 3:
            # Generate a meaningful fallback story
            moral_message = f"Always remember: {lesson_focus}" if lesson_focus else "Being kind and brave makes the world a better place."
            story = {
                "title": f"The Amazing Adventure of {character_name}",
                "moral": moral_message,
                "scenes": [
                    {
                        "sceneNumber": 1,
                        "text": f"Once upon a time, {character_name} woke up to find a magical rainbow leading into an enchanted forest. It sparkled with beautiful colors!",
                        "backgroundPrompt": "A magical rainbow leading into a sparkly forest"
                    },
                    {
                        "sceneNumber": 2,
                        "text": f"{character_name} followed the rainbow and discovered a little bunny who was crying. 'Oh no!' said {character_name}. 'What's wrong, little friend?'",
                        "backgroundPrompt": "A sad bunny in a forest clearing"
                    },
                    {
                        "sceneNumber": 3,
                        "text": f"The bunny sniffled and said, 'I lost my way home.' {character_name} smiled kindly and said, 'Don't worry, I'll help you find it!'",
                        "backgroundPrompt": "Character comforting the bunny",
                        "question": {
                            "prompt": "What's the kindest thing to do when someone is sad?",
                            "options": ["Help them feel better", "Ignore them", "Laugh at them", "Walk away"],
                            "correctIndex": 0,
                            "explanation": "Being kind to others when they're sad helps everyone feel better!"
                        }
                    },
                    {
                        "sceneNumber": 4,
                        "text": f"{character_name} and the bunny set off together. They came to a fork in the path. Which way should they go?",
                        "backgroundPrompt": "A fork in the forest path",
                        "choices": [
                            {"text": "🌸 Take the path with pretty flowers", "nextScene": 5},
                            {"text": "🍄 Take the path with colorful mushrooms", "nextScene": 5}
                        ]
                    },
                    {
                        "sceneNumber": 5,
                        "text": f"The path led them to a wise old owl! 'Hello travelers,' hooted the owl. 'The bunny's home is just past the sparkling stream. But be careful - you'll need to work together!'",
                        "backgroundPrompt": "A wise owl on a tree branch"
                    },
                    {
                        "sceneNumber": 6,
                        "text": f"They reached the stream, but it was too wide to jump! {character_name} had an idea. What should they do?",
                        "backgroundPrompt": "A gentle stream in the forest",
                        "choices": [
                            {"text": "🪵 Find stepping stones together", "nextScene": 7},
                            {"text": "🌉 Build a small bridge with sticks", "nextScene": 7}
                        ]
                    },
                    {
                        "sceneNumber": 7,
                        "text": f"Working together, {character_name} and the bunny crossed the stream! The bunny's cozy burrow was right there. 'Thank you so much!' said the bunny happily.",
                        "backgroundPrompt": "A happy bunny at home",
                        "question": {
                            "prompt": "What helped them solve the problem?",
                            "options": ["Working together", "Giving up", "Being mean", "Running away"],
                            "correctIndex": 0,
                            "explanation": "When we work together with our friends, we can solve any problem!"
                        }
                    },
                    {
                        "sceneNumber": 8,
                        "text": f"{character_name} felt so happy inside. Helping the bunny made the whole day wonderful! Sometimes the best adventures are the ones where we help others. The End!",
                        "backgroundPrompt": "Happy character with rainbow and friends",
                        "moral": moral_message
                    }
                ]
            }
        
        return jsonify({
            'success': True,
            'character': character,
            'story': story
        })
        
    except Exception as e:
        print(f"Full Pipeline Error: {str(e)}")
        import traceback
        traceback.print_exc()
        return jsonify({'error': str(e)}), 500

