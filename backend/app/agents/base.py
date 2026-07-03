class BaseAgent:
    def __init__(self, name: str, prompt: str):
        self.name = name
        self.prompt = prompt

    def run(self, message: str):
        # Sprint 3: 实现 Agent 的运行逻辑
        return {
            "agent": self.name,
            "prompt": self.prompt,
            "input": message,
            "output": f"[{self.name}] 基于Promput回答: {message}",
        }