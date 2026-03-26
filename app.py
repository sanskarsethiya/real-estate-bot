from flask import Flask, render_template
from dotenv import load_dotenv
from database import init_db
from routes.api import api_bp
import os

# Load environment variables from .env
load_dotenv()

app = Flask(__name__)

# Initialize database
init_db(app)

# Register API Blueprint
app.register_blueprint(api_bp, url_prefix='/api')

@app.route('/')
def index():
    """Render the main single page application."""
    return render_template('index.html')

if __name__ == '__main__':
    # Run server locally on 5000
    app.run(host='0.0.0.0', port=5000, debug=True)
