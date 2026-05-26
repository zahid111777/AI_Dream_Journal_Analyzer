from sqlalchemy import Column, Integer, String, Text, Float, Boolean, Date, DateTime, ForeignKey, UniqueConstraint
from sqlalchemy.orm import relationship
from datetime import datetime, timezone

from database import Base


class DreamEntry(Base):
    __tablename__ = "dream_entries"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    content_encrypted = Column(Text, nullable=False)
    dream_date = Column(Date, nullable=False)
    dream_type = Column(String, nullable=False)  # nightmare|pleasant|neutral|lucid|strange
    vividness = Column(Integer, nullable=False)  # 1-5
    emotions = Column(Text, nullable=True)  # JSON array
    tags = Column(Text, nullable=True)  # JSON array
    sleep_duration_hours = Column(Float, nullable=True)
    is_analyzed = Column(Boolean, default=False)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    __table_args__ = (
        UniqueConstraint("user_id", "dream_date", name="uq_user_dream_date"),
    )

    user = relationship("User", back_populates="dreams")
    analysis = relationship("DreamAnalysis", back_populates="dream", uselist=False, cascade="all, delete-orphan")
    chat_messages = relationship("ChatMessage", back_populates="dream", cascade="all, delete-orphan")
