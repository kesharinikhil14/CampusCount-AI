import sys
import subprocess

try:
    import pptx
except ImportError:
    print("Installing python-pptx...")
    subprocess.check_call([sys.executable, "-m", "pip", "install", "python-pptx"])
    import pptx

from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.dml.color import RGBColor

# Create presentation
prs = Presentation()

def set_dark_bg(slide):
    background = slide.background
    fill = background.fill
    fill.solid()
    fill.fore_color.rgb = RGBColor(10, 10, 15)

def add_title_slide(title_text, subtitle_text):
    slide_layout = prs.slide_layouts[0]
    slide = prs.slides.add_slide(slide_layout)
    set_dark_bg(slide)
    
    title = slide.shapes.title
    subtitle = slide.placeholders[1]
    
    title.text = title_text
    title.text_frame.paragraphs[0].font.color.rgb = RGBColor(0, 212, 255)
    title.text_frame.paragraphs[0].font.bold = True
    
    subtitle.text = subtitle_text
    subtitle.text_frame.paragraphs[0].font.color.rgb = RGBColor(200, 200, 220)

def add_bullet_slide(title_text, bullet_points):
    slide_layout = prs.slide_layouts[1]
    slide = prs.slides.add_slide(slide_layout)
    set_dark_bg(slide)
    
    title = slide.shapes.title
    title.text = title_text
    title.text_frame.paragraphs[0].font.color.rgb = RGBColor(217, 70, 239)
    title.text_frame.paragraphs[0].font.bold = True
    
    body_shape = slide.shapes.placeholders[1]
    tf = body_shape.text_frame
    tf.text = bullet_points[0]
    tf.paragraphs[0].font.color.rgb = RGBColor(200, 200, 220)
    
    for point in bullet_points[1:]:
        p = tf.add_paragraph()
        p.text = point
        p.font.color.rgb = RGBColor(200, 200, 220)

print("Building PPTX Matrix...")

add_title_slide("CampusCount AI", "Autonomous Optical Attendance via Edge-Client Processing\n\nCapstone Project")

add_bullet_slide("The Core Problem", [
    "Time Drain: Manual roll calls consume up to 10% of valuable teaching time per lecture.",
    "Proxy Vulnerability: Traditional paper or verbal systems are highly susceptible to proxy attendance.",
    "Cost Barrier: Existing biometric or RFID systems require massive infrastructure budgets."
])

add_bullet_slide("The Edge-Client Solution", [
    "Autonomous Sentry: Instantly scans visual telemetry to compute exact headcount in real-time.",
    "GPU WebGL Processing: Runs object-detection (TensorFlow.js) natively inside the browser.",
    "Zero Server Dependency: Does not require a proprietary backend or external database."
])

add_bullet_slide("Real-Time Bounding Box Mechanics", [
    "Extracts raw HD video stream via navigator.mediaDevices.",
    "Overlays mathematical [x, y, width, height] coordinates at 60 FPS.",
    "Continuously tracks moving entities using COCO-SSD Neural Matrix."
])

add_bullet_slide("Data Privacy & Security", [
    "No Footage Stored: The visual canvas is wiped every millisecond.",
    "0% Cloud Rendering: HD streams never legally leave the hardware of the local laptop.",
    "Absolute Compliance: Achieves total compliance with student data privacy laws."
])

add_bullet_slide("The 'Export Payload' Integration", [
    "Native Interfacing: Bridges DOM inference exactly with desktop OS handler protocols.",
    "Clipboard Security: Extracts the mathematical snapshot into OS memory secretly.",
    "Direct Handoff: Pre-populates targeted WhatsApp chats and Gmail Subject lines."
])

add_bullet_slide("Tech Stack & Architecture", [
    "Framework: Next.js 14 utilizing isolated Client-side machine learning state components.",
    "Machine Learning: @tensorflow/tfjs operating via pure GPU WebGL bindings.",
    "UI/UX Aesthetics: Tailwind CSS v4 powering 3D hardware-accelerated animations (translateZ(0))."
])

add_title_slide("Conclusion & Live Demonstration", "Redefining Classroom Telemetry\n\nDemo: localhost:3000")

# Save file directly to project root
prs.save("c:/Users/kesha/OneDrive/Desktop/nilp/CampusCount_Presentation.pptx")
print("SUCCESS: PPTX saved to c:/Users/kesha/OneDrive/Desktop/nilp/CampusCount_Presentation.pptx")
