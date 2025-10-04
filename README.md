# PredictDX - This project is a healthcare AI chatbot designed to help adults aged 40â€“55 assess and reduce their risk of heart disease. It uses validated scoring models like the Framingham Risk Score and ASCVD guidelines to generate personalized recommendations based on user-submitted data including blood work, vitals, and lifestyle habits. The chatbot delivers tailored guidance on diet, exercise, and behavior change to improve cardiovascular outcomes. It also supports strategic monetization through subscriptions, employer wellness programs, insurer partnerships, and data licensing. The tool is built to scale responsibly while aligning with clinical standards and privacy regulations.

## Architecture

- **Backend**: Python Flask/Quart API with LangChain integration
- **Frontend**: React.js web application
- **AI**: OpenAI GPT-4 via OpenRouter API

## Prerequisites

Before running the application, ensure you have the following installed:

- **Python 3.8+** with pip
- **Node.js 16+** with npm
- **OpenRouter API Key** (for AI functionality)

## Setup Instructions

### 1. Clone and Navigate to Project

```bash
cd /home/philbert/Code/PredictDX
```

### 2. Backend Setup

1. **Navigate to backend directory:**

   ```bash
   cd backend
   ```

2. **Create a virtual environment (recommended):**

   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

3. **Install Python dependencies:**

   ```bash
   pip install -r requirements.txt
   ```

4. **Set up environment variables:**
   Create a `.env` file in the backend directory:

   ```bash
   touch .env
   ```

   Add your OpenRouter API key to the `.env` file:

   ```
   OPENROUTER_API_KEY=your_openrouter_api_key_here
   ```

5. **Run the backend server:**

   ```bash
   python app.py
   ```

   The backend will start on `http://localhost:5000`

### 3. Frontend Setup

1. **Open a new terminal and navigate to frontend directory:**

   ```bash
   cd /home/philbert/Code/PredictDX/frontend
   ```

2. **Install Node.js dependencies:**

   ```bash
   npm install
   ```

3. **Start the React development server:**

   ```bash
   npm start
   ```

   The frontend will start on `http://localhost:3000`

## Running the Application

### Option 1: Run Both Services Separately (Recommended for Development)

1. **Terminal 1 - Backend:**

   ```bash
   cd /home/philbert/Code/PredictDX/backend
   source venv/bin/activate  # If using virtual environment
   python app.py
   ```

2. **Terminal 2 - Frontend:**
   ```bash
   cd /home/philbert/Code/PredictDX/frontend
   npm start
   ```

### Option 2: Using Background Processes

1. **Start backend in background:**

   ```bash
   cd /home/philbert/Code/PredictDX/backend
   source venv/bin/activate
   python app.py &
   ```

2. **Start frontend:**
   ```bash
   cd /home/philbert/Code/PredictDX/frontend
   npm start
   ```

## Accessing the Application

- **Frontend**: Open your browser and go to `http://localhost:3000`
- **Backend API**: Available at `http://localhost:5000`

## API Endpoints

- `GET /` - Health check endpoint
- `POST /chat` - Send messages to the AI assistant
- `POST /clear_history` - Clear conversation history for a session

## Features

- **Health Assessment**: AI asks 13 comprehensive health questions
- **Personalized Recommendations**: Get diet, exercise, and medication advice
- **Session Management**: Maintains conversation history per session
- **Responsive UI**: Modern React interface with chat functionality

## Troubleshooting

### Common Issues

1. **Backend won't start:**

   - Ensure Python 3.8+ is installed
   - Check that all dependencies are installed: `pip install -r requirements.txt`
   - Verify your `.env` file has the correct OpenRouter API key

2. **Frontend won't start:**

   - Ensure Node.js 16+ is installed
   - Clear npm cache: `npm cache clean --force`
   - Delete `node_modules` and reinstall: `rm -rf node_modules && npm install`

3. **API connection issues:**

   - Verify backend is running on port 5000
   - Check that the proxy setting in `package.json` points to `http://localhost:5000`
   - Ensure no firewall is blocking the connection

4. **AI responses not working:**
   - Verify your OpenRouter API key is correct
   - Check that you have sufficient API credits
   - Ensure the backend logs show successful API calls

### Port Conflicts

If you encounter port conflicts:

- **Backend (port 5000)**: Modify `app.py` line 149 to use a different port
- **Frontend (port 3000)**: Use `PORT=3001 npm start` to run on a different port

## Development Notes

- The app uses in-memory storage for conversation histories (not suitable for production)
- CORS is handled by the proxy configuration in `package.json`
- The AI model is configured to use GPT-4 via OpenRouter API
- All API calls are logged for debugging purposes

## Production Deployment

For production deployment, consider:

1. Using a proper database for conversation storage
2. Implementing proper authentication and session management
3. Adding rate limiting and security measures
4. Using environment-specific configuration files
5. Setting up proper logging and monitoring

## Support

If you encounter any issues, check the console logs for both frontend and backend services. The backend provides detailed logging for debugging API calls and errors.
