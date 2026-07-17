from fastapi import APIRouter

from app.models.dashboard import DashboardStats
from app.services.dashboard import get_dashboard_stats

router = APIRouter()


@router.get("/dashboard", response_model=DashboardStats)
def dashboard():
    return get_dashboard_stats()
