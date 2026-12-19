
from datetime import datetime
from typing import Optional, Literal

from pydantic import BaseModel, ConfigDict, EmailStr, Field, HttpUrl


# USER SCHEMAS

class UserCreate(BaseModel):
    email: EmailStr
    username: str = Field(min_length=3, max_length=50)
    password: str = Field(min_length=8, max_length=128)


class UserResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    user_id: int
    email: EmailStr
    username: str
    created_at: Optional[datetime] = None
    is_active: bool


# INVESTIGATION SCHEMAS

class InvestigationCreate(BaseModel):
    product_name: Optional[str] = Field(default=None, max_length=255)
    product_url: Optional[HttpUrl] = Field(default=None, max_length=2000)
    claim_text: Optional[str] = None


class InvestigationResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    investigation_id: int
    user_id: int
    product_name: Optional[str] = None
    product_url: Optional[str] = None
    claim_text: Optional[str] = None
    status: str
    created_at: Optional[datetime] = None


# EXPOSURE DIARY SCHEMAS

class DiaryEntryCreate(BaseModel):
    exposure_type: str = Field(min_length=1, max_length=100)
    description: Optional[str] = None
    source_url: Optional[HttpUrl] = None


class DiaryEntryResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    diary_id: int
    user_id: int
    exposure_type: str
    description: Optional[str] = None
    source_url: Optional[str] = None
    recorded_at: Optional[datetime] = None


# USER DECISION SCHEMAS

class DecisionCreate(BaseModel):
    investigation_id: int = Field(gt=0)
    decision: Literal["PURCHASED", "POSTPONED", "NOT_PURCHASED"]
    reflection: Optional[str] = None


class DecisionResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    decision_id: int
    user_id: int
    investigation_id: int
    decision: str
    reflection: Optional[str] = None
    decided_at: Optional[datetime] = None


# AUTHENTICATION SCHEMAS

class UserLogin(BaseModel):
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)
