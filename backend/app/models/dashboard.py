from pydantic import BaseModel


class DashboardStats(BaseModel):
    todayTasks: int
    completed: int
    agentCount: int
    workflowCount: int
    tokenUsed: int
    promptCount: int
    memoryCount: int
