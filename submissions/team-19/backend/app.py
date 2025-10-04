import os
import json
from quart import Quart, request, jsonify
from langchain_openai import ChatOpenAI
from langchain.agents import AgentExecutor, create_openai_tools_agent
from langchain.tools import tool
from langchain_core.prompts import ChatPromptTemplate, MessagesPlaceholder
from langchain_core.messages import HumanMessage, AIMessage
from dotenv import load_dotenv
import logging

load_dotenv()

# Set up logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = Quart(__name__)
app.config['MAX_CONTENT_LENGTH'] = 16 * 1024 * 1024  # 16MB max request size

# Store conversation histories in memory (use a database in production)
conversation_histories = {}

# Initialize the LangChain agent
@tool
def get_dx_suggestions(symptoms: str) -> str:
    """Suggest possible diagnoses based on symptoms."""
    # This is a placeholder - in a real app, this would connect to a medical database
    return f"Based on symptoms: {symptoms}, possible diagnoses could include: common cold, flu, or allergies. Please consult a healthcare professional."

tools = [get_dx_suggestions]

llm = ChatOpenAI(
    model="gpt-4o",
    openai_api_key=os.getenv("OPENROUTER_API_KEY"),
    openai_api_base="https://openrouter.ai/api/v1"
)

# Create prompt template with chat history
prompt = ChatPromptTemplate.from_messages([
    ("system", """
    You are a helpful medical assistant. Your job is to ask the user these 13 questions to profile their health. 

    What is your age?

    What is your sex (male/female)?

    What is your race or ethnicity?

    Do you have a family history of heart disease (any parent or sibling with heart attack or stroke at an early age)?

    What is your latest blood pressure reading, and are you on any blood pressure medication?

    Do you know your cholesterol numbers (total cholesterol and HDL in particular)?

    Have you ever been diagnosed with diabetes or high blood sugar?

    What is your height and weight?

    Do you currently smoke cigarettes or use tobacco?

    How is your typical diet in terms of fruits/veggies, whole grains, meats, salt, and fats?

    How often do you exercise (moderate or vigorous activity) each week?

    How many alcoholic drinks do you consume in a typical week?

    How would you rate your stress levels, and how well do you sleep on average (hours/night)?

    Then you need to give them an assessment of their health. 
    
    After your assessment, ask the user if they want recommendations for their:
    diet
    exercise 
    or medication.

    If they ask for a recommendation for any of these, give them one based on your assessement.
    """),
    MessagesPlaceholder(variable_name="chat_history"),
    ("human", "{input}"),
    MessagesPlaceholder(variable_name="agent_scratchpad"),
])

# Create agent with prompt
agent = create_openai_tools_agent(llm, tools, prompt)
agent_executor = AgentExecutor(agent=agent, tools=tools, verbose=True)

@app.route("/chat", methods=["POST"])
async def chat():
    try:
        data = await request.get_json()
        message = data.get("message", "")
        session_id = data.get("session_id", "default")  # Get session ID from request
        
        if not message:
            return jsonify({"error": "Message is required"}), 400
        
        logger.info(f"Processing message for session {session_id}: {message}")
        
        # Get or create conversation history for this session
        if session_id not in conversation_histories:
            conversation_histories[session_id] = []
        
        chat_history = conversation_histories[session_id]
        
        # Process the user message with the agent
        response = agent_executor.invoke({
            "input": message,
            "chat_history": chat_history
        })
        
        # Update conversation history
        chat_history.append(HumanMessage(content=message))
        chat_history.append(AIMessage(content=response["output"]))
        
        logger.info(f"Agent response: {response['output']}")
        
        return jsonify({
            "response": response["output"],
            "session_id": session_id
        })
        
    except Exception as e:
        logger.error(f"Error processing request: {e}")
        return jsonify({"error": "Internal server error"}), 500

@app.route("/clear_history", methods=["POST"])
async def clear_history():
    """Clear conversation history for a specific session"""
    try:
        data = await request.get_json()
        session_id = data.get("session_id", "default")
        
        if session_id in conversation_histories:
            conversation_histories[session_id] = []
            logger.info(f"Cleared history for session {session_id}")
        
        return jsonify({"status": "success", "message": "History cleared"})
        
    except Exception as e:
        logger.error(f"Error clearing history: {e}")
        return jsonify({"error": "Internal server error"}), 500

@app.route("/", methods=["GET"])
async def health_check():
    return jsonify({"status": "ok"})

if __name__ == "__main__":
    app.run(debug=True)