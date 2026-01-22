import os
import json
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from dotenv import load_dotenv
from openai import OpenAI
from fastapi.middleware.cors import CORSMiddleware

from agent_skills.market_tools import get_stock_performance
from agent_skills.portfolio_tools import get_user_portfolio
from conversation_memory import ConversationMemory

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

# Initialize conversation memory
memory = ConversationMemory()

class ChatRequest(BaseModel):
    message: str
    user_id: str = "default_user"  # Add user_id field with default value for backward compatibility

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
    },
    {
        "type": "function",
        "function": {
            "name": "get_user_portfolio",
            "description": "Get user's portfolio holdings and cost basis",
            "parameters": {
                "type": "object",
                "properties": {
                    "user_id": {
                        "type": "string", 
                        "description": "User ID (default: 'default_user')"
                    }
                },
                "required": []
            }
        }
    }
]

@app.post("/api/chat")
async def chat_endpoint(request: ChatRequest):
    try:
        # Store current user ID for function calling
        current_user_id = request.user_id

        # Load conversation history for this user
        history = memory.get_conversation_history(
            user_id=current_user_id,
            max_messages=20,  # Keep last 20 messages for context
            include_system=False  # System prompt is always fresh
        )

        # 1. First stage: Send the user's question to the AI, attaching the toolkit
        # Build messages: system prompt + history + new user message
        messages = [
            {"role": "system", "content": SYSTEM_INSTRUCTION}
        ]
        messages.extend(history)  # Add conversation history
        messages.append({"role": "user", "content": request.message})

        # Save user's new message to memory
        memory.add_message(
            user_id=current_user_id,
            role="user",
            content=request.message
        )
        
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
            messages.append(response_message)
            
            # Process all tool calls
            for tool_call in tool_calls:
                function_name = tool_call.function.name
                function_args = json.loads(tool_call.function.arguments)
                
                function_response = None
                
                # Route: Determine which Python function to call
                if function_name == "get_stock_performance":
                    function_response = get_stock_performance(
                        ticker=function_args.get("ticker"),
                        avg_cost=function_args.get("avg_cost")
                    )
                elif function_name == "get_user_portfolio":
                    # Key change: use real user_id from frontend
                    function_response = get_user_portfolio(
                        user_id=current_user_id
                    )
                
                messages.append({
                    "tool_call_id": tool_call.id,
                    "role": "tool",
                    "name": function_name,
                    "content": json.dumps(function_response, ensure_ascii=False)
                })
            
            # Key: Let the LLM use the tool's response to decide whether to "call another tool" or "respond"
            # Example: First get_user_portfolio returns {"GLD": 364}, LLM realizes profit/loss hasn't been calculated,
            # It will automatically make another request to call get_stock_performance("GLD", 364)
            
            second_response = client.chat.completions.create(
                model="gpt-4o-mini",
                messages=messages,
                tools=tools, # Pass tools again to allow sequential calls
                tool_choice="auto"
            )
            
            # Simple handling: If the second response is still a tool call (e.g., checking portfolio then prices), we might need a loop
            # But for simplicity, we assume GPT-4o is smart enough to chain calls if one thought isn't enough
            # (Note: Real production agents typically use a while loop to handle multiple rounds of tool calls)
            
            # Simple loop check to ensure it finishes calculating prices before responding
            if second_response.choices[0].message.tool_calls:
                # Process second round (check prices)
                tool_calls_2 = second_response.choices[0].message.tool_calls
                messages.append(second_response.choices[0].message)
                
                for tool_call in tool_calls_2:
                    f_name = tool_call.function.name
                    f_args = json.loads(tool_call.function.arguments)
                    if f_name == "get_stock_performance":
                         res = get_stock_performance(f_args.get("ticker"), f_args.get("avg_cost"))
                         messages.append({
                            "tool_call_id": tool_call.id,
                            "role": "tool",
                            "name": f_name,
                            "content": json.dumps(res, ensure_ascii=False)
                        })
                
                # Third round: final summary
                final_response = client.chat.completions.create(
                    model="gpt-4o-mini", messages=messages
                )

                # Save assistant's final response to memory
                assistant_reply = final_response.choices[0].message.content
                memory.add_message(
                    user_id=current_user_id,
                    role="assistant",
                    content=assistant_reply
                )

                return {"reply": assistant_reply}
            else:
                # Save assistant's response to memory
                assistant_reply = second_response.choices[0].message.content
                memory.add_message(
                    user_id=current_user_id,
                    role="assistant",
                    content=assistant_reply
                )

                return {"reply": assistant_reply}
        
        # No tool calls - direct response
        # Save assistant's response to memory
        assistant_reply = response_message.content
        memory.add_message(
            user_id=current_user_id,
            role="assistant",
            content=assistant_reply
        )

        return {"reply": assistant_reply}
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)