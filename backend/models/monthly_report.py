from sqlalchemy import Column, Integer, String, Text, Float, DateTime, ForeignKey, UniqueConstraint
from sqlalchemy.orm import relationship
from datetime import datetime, timezone

from database import Base


class MonthlyReport(Base):
    __tablename__ = "monthly_reports"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    month = Column(Integer, nullable=False)  # 1-12
    year = Column(Integer, nullable=False)
    report_content = Column(Text, nullable=True)
    dreams_count = Column(Integer, default=0)
    nightmare_count = Column(Integer, default=0)
    pleasant_count = Column(Integer, default=0)
    lucid_count = Column(Integer, default=0)
    dominant_emotion = Column(String, nullable=True)
    top_themes = Column(Text, nullable=True)  # JSON array
    top_symbols = Column(Text, nullable=True)  # JSON array
    notable_patterns = Column(Text, nullable=True)  # JSON array
    average_vividness = Column(Float, nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    __table_args__ = (
        UniqueConstraint("user_id", "month", "year", name="uq_user_month_year"),
    )

    user = relationship("User", back_populates="monthly_reports")
