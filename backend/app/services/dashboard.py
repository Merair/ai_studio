import random

from app.models.dashboard import DashboardStats
from app.mcp.registry import mcp_registry


def get_dashboard_stats() -> DashboardStats:
    return DashboardStats(
        todayTasks=5,
        completed=2,
        agents=3,
        runningWorkflows=1,
        prompts=28,
        memories=156,
        mcpServers=len(mcp_registry.list_servers()),
        tokenUsed=15234,
        cpuUsage=round(random.uniform(12, 45), 1),
        modelStatus="ready",
    )
