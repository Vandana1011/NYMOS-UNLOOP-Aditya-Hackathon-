
from dataclasses import dataclass
from datetime import datetime
from typing import Optional


@dataclass
class User:
    user_id: Optional[int] = None
    email: str = ""
    username: str = ""
    password_hash: str = ""
    created_at: Optional[datetime] = None
    is_active: bool = True


@dataclass
class Investigation:
    investigation_id: Optional[int] = None
    user_id: Optional[int] = None
    product_name: Optional[str] = None
    product_url: Optional[str] = None
    claim_text: Optional[str] = None
    status: str = "PENDING"
    created_at: Optional[datetime] = None


@dataclass
class ExposureDiary:
    diary_id: Optional[int] = None
    user_id: Optional[int] = None
    exposure_type: str = ""
    description: Optional[str] = None
    source_url: Optional[str] = None
    recorded_at: Optional[datetime] = None


@dataclass
class UserDecision:
    decision_id: Optional[int] = None
    user_id: Optional[int] = None
    investigation_id: Optional[int] = None
    decision: str = ""
    reflection: Optional[str] = None
    decided_at: Optional[datetime] = None
