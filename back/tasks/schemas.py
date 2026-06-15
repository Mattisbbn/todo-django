from datetime import datetime
from ninja import Schema

class TaskOut(Schema):
    id: int
    title: str
    description: str | None = None
    is_completed: bool
    created_at: datetime
    updated_at: datetime

class TaskIn(Schema):
    title: str
    description: str | None = None
    is_completed: bool = False
