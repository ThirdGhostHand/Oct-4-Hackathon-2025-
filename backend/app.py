import os
import asyncio
import json
from quart import Quart, websocket
from langchain_openai import ChatOpenAI
from langchain.agents import AgentExecutor, create_openai_tools_agent
from langchain.tools import tool
from dotenv import load_dotenv
import logging

load_dotenv()

# Set up logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = Quart(__name__)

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

# Create agent
agent = create_openai_tools_agent(llm, tools)
agent_executor = AgentExecutor(agent=agent, tools=tools, verbose=True)

# Store active connections
connections = set()

async def handle_websocket():
    """Handle incoming websocket connections"""
    connections.add(websocket._get_current_object())
    try:
        while True:
            data = await websocket.receive()
            message = json.loads(data)
            
            if message["type"] == "message":
                # Process the user message with the agent
                response = agent_executor.invoke({"input": message["content"]})
                
                # Stream the response back
                await websocket.send(json.dumps({
                    "type": "response",
                    "content": response["output"]
                }))
    except Exception as e:
        logger.error(f"WebSocket error: {e}")
    finally:
        connections.discard(websocket._get_current_object())

@app.websocket("/ws")
async def ws():
    await handle_websocket()

if __name__ == "__main__":
    app.run(debug=True)
