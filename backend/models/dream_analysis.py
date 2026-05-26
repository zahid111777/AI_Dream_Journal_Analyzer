from sqlalchemy import Column, Integer, String, Text, Float, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from datetime import datetime, timezone

from database import Base


class DreamAnalysis(Base):
    __tablename__ = "dream_analyses"

    id = Column(Integer, primary_key=True, index=True)
    dream_id = Column(Integer, ForeignKey("dream_entries.id"), unique=True, nullable=False)
    themes = Column(Text, nullable=True)  # JSON array
    symbols = Column(Text, nullable=True)  # JSON array of {symbol, meaning}
    emotional_tone = Column(String, nullable=True)
    tone_score = Column(Float, nullable=True)  # -1.0 to 1.0
    possible_connection = Column(Text, nullable=True)
    recurring_elements = Column(Text, nullable=True)  # JSON array
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    dream = relationship("DreamEntry", back_populates="analysis")
