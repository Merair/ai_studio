from app.models.dashboard import DashboardStats


def get_dashboard_stats() -> DashboardStats:
    return DashboardStats(
        todayTasks=12,
        completed=3,
        agentCount=3,
        workflowCount=1,
        tokenUsed=15234,
        promptCount=28,
        memoryCount=156,
    )
