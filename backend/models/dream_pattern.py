from sqlalchemy import Column, Integer, String, Text, Boolean, Date, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from datetime import datetime, timezone

from database import Base


class DreamPattern(Base):
    __tablename__ = "dream_patterns"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    pattern_type = Column(String, nullable=False)  # recurring_theme|recurring_symbol|emotional_trend|frequency_change|nightmare_cluster
    title = Column(String, nullable=False)
    description = Column(Text, nullable=True)
    related_dreams = Column(Text, nullable=True)  # JSON array of dream_ids
    first_detected = Column(Date, nullable=False)
    occurrences = Column(Integer, default=1)
    is_active = Column(Boolean, default=True)
    is_dismissed = Column(Boolean, default=False)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    user = relationship("User", back_populates="patterns")
