from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
import json

from database import get_db
from models.user import User
from models.monthly_report import MonthlyReport
from schemas.report import ReportResponse, ReportListResponse
from services.auth_service import get_current_user
from services.report_service import generate_monthly_report

router = APIRouter(prefix="/reports", tags=["Reports"])


def _report_to_response(report: MonthlyReport) -> ReportResponse:
    return ReportResponse(
        id=report.id,
        user_id=report.user_id,
        month=report.month,
        year=report.year,
        report_content=report.report_content,
        dreams_count=report.dreams_count,
        nightmare_count=report.nightmare_count,
        pleasant_count=report.pleasant_count,
        lucid_count=report.lucid_count,
        dominant_emotion=report.dominant_emotion,
        top_themes=json.loads(report.top_themes) if report.top_themes else None,
        top_symbols=json.loads(report.top_symbols) if report.top_symbols else None,
        notable_patterns=json.loads(report.notable_patterns) if report.notable_patterns else None,
        average_vividness=report.average_vividness,
        created_at=report.created_at,
    )


@router.get("", response_model=ReportListResponse)
def list_reports(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    reports = (
        db.query(MonthlyReport)
        .filter(MonthlyReport.user_id == current_user.id)
        .order_by(MonthlyReport.year.desc(), MonthlyReport.month.desc())
        .all()
    )
    return ReportListResponse(
        reports=[_report_to_response(r) for r in reports],
        total=len(reports),
    )


@router.post("/generate", response_model=ReportResponse)
def generate_report(
    month: int = Query(..., ge=1, le=12),
    year: int = Query(..., ge=2020),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    report = generate_monthly_report(db, current_user, month, year)
    if not report:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="You need at least 10 dreams this month to generate a meaningful report.",
        )
    return _report_to_response(report)


@router.get("/{month}/{year}", response_model=ReportResponse)
def get_report(
    month: int,
    year: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    report = (
        db.query(MonthlyReport)
        .filter(
            MonthlyReport.user_id == current_user.id,
            MonthlyReport.month == month,
            MonthlyReport.year == year,
        )
        .first()
    )
    if not report:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Report not found")
    return _report_to_response(report)
