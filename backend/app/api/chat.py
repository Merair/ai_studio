from fastapi import APIRouter
from app.agents.base import BaseAgent
from app.prompts.chat import CHAT_PROMPT

router = APIRouter()

# 创建一个 Agent（模拟）
chat_agent = BaseAgent(
    name="chat-agent-v2",
    prompt=CHAT_PROMPT
)

@router.post("/chat")
def chat(data: dict):
    message = data.get("message", "")
    result = chat_agent.run(message)
    return result