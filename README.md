# Real Estate Tutor Bot

An AI-powered web application built with Flask and OpenRouter to help users master real estate concepts through interactive quizzes and detailed feedback.

## Features
- **AI-Generated Questions**: Create dynamic quiz questions on various real estate topics (mortgages, property law, valuation, etc.).
- **Multiple Difficulties**: Choose between Easy, Medium, and Hard, adapting the complexity of scenarios.
- **Detailed Feedback**: Provides a comprehensive breakdown of user answers, including a score, the ideal answer, detailed explanations, mistakes made, and suggestions for improvement.
- **Premium UI**: A sleek, modern dark-mode interface with glassmorphism effects and clean typography.
- **Progress Tracking**: Tracks your recent quiz attempts so you can monitor your learning journey.

## Setup Instructions

### Prerequisites
- Python 3.9+
- An [OpenRouter](https://openrouter.ai/) API key

### Installation

1. Clone this repository (or download the source).
2. Navigate to the project directory:
   ```bash
   cd real_estate_bot
   ```
3. Create a virtual environment:
   ```bash
   python -m venv venv
   ```
4. Activate the virtual environment:
   - **Windows PowerShell**: `.\venv\Scripts\activate`
   - **macOS/Linux**: `source venv/bin/activate`
5. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
6. Set up your `.env` file:
   Create a file named `.env` in the root folder and add your OpenRouter key:
   ```env
   OPENROUTER_API_KEY=your_actual_key_here
   OPENROUTER_MODEL=google/gemini-2.5-flash
   ```

### Running the App
1. Ensure your virtual environment is activated.
2. Run the application:
   ```bash
   python app.py
   ```
3. Open your browser and navigate to `http://127.0.0.1:5000`.
