import os
import json
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from dotenv import load_dotenv
from openai import OpenAI
from fastapi.middleware.cors import CORSMiddleware

from agent_skills.market_tools import get_stock_performance

load_dotenv()

app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Temporary for development, will change to ["http://localhost:3000"] in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))

class ChatRequest(BaseModel):
    message: str

# Read the content of SKILL.md to serve as the System Prompt
# This is the essence of "Agent Skills": using documentation to define AI behavior
def load_skill_instruction():
    skill_path = os.path.join(os.path.dirname(__file__), "agent_skills", "SKILL.md")
    try:
        with open(skill_path, "r", encoding="utf-8") as f:
            return f.read()
    except FileNotFoundError:
        return "You are a helpful financial assistant."

SYSTEM_INSTRUCTION = load_skill_instruction()

# Define tools (tell OpenAI what capabilities we have)
# Note: The definition here corresponds to the logic in market_tools.py
tools = [
    {
        "type": "function",
        "function": {
            "name": "get_stock_performance",
            "description": "Get real-time stock prices and profit/loss analysis for US stocks or ETFs",
            "parameters": {
                "type": "object",
                "properties": {
                    "ticker": {
                        "type": "string",
                        "description": "Stock ticker symbol (e.g. GOOGL, GLD)"
                    },
                    "avg_cost": {
                        "type": "number",
                        "description": "User's average cost price (optional)"
                    }
                },
                "required": ["ticker"]
            }
        }
    }
]

@app.post("/api/chat")
async def chat_endpoint(request: ChatRequest):
    try:
        # 1. First stage: Send the user's question to the AI, attaching the toolkit
        messages = [
            {"role": "system", "content": SYSTEM_INSTRUCTION},
            {"role": "user", "content": request.message}
        ]
        
        response = client.chat.completions.create(
            model="gpt-4o-mini",  # Use a cheap and fast model
            messages=messages,
            tools=tools,
            tool_choice="auto"  # Let the AI decide whether to use tools
        )
        
        response_message = response.choices[0].message
        tool_calls = response_message.tool_calls

        # 2. Second stage: If the AI decides to call a tool (Function Calling)
        if tool_calls:
            # Add the AI's intent to call a tool to the conversation history
            messages.append(response_message)
            
            for tool_call in tool_calls:
                function_name = tool_call.function.name
                function_args = json.loads(tool_call.function.arguments)
                
                if function_name == "get_stock_performance":
                    # The place where Python code is actually executed!
                    function_response = get_stock_performance(
                        ticker=function_args.get("ticker"),
                        avg_cost=function_args.get("avg_cost")
                    )
                    
                    # Convert the execution result to a JSON string and feed it back to the AI
                    messages.append({
                        "tool_call_id": tool_call.id,
                        "role": "tool",
                        "name": function_name,
                        "content": json.dumps(function_response, ensure_ascii=False)
                    })
            
            # 3. Third stage: After the AI gets data, generate the final natural language response
            final_response = client.chat.completions.create(
                model="gpt-4o-mini",
                messages=messages
            )
            return {"reply": final_response.choices[0].message.content}
        
        # If the AI thinks there's no need to check stock prices, reply directly
        return {"reply": response_message.content}

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)