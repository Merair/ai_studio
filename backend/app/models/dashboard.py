from pydantic import BaseModel


class DashboardStats(BaseModel):
    todayTasks: int
    completed: int
    agents: int
    runningWorkflows: int
    prompts: int
    memories: int
    mcpServers: int
    tokenUsed: int
    cpuUsage: float = 0.0
    modelStatus: str = "ready"
