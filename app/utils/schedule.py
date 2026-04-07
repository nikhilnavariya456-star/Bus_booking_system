from datetime import date
from typing import List, Optional, Protocol

class ScheduleProtocol(Protocol):
    start_date: date
    recurring_days: Optional[List[str]]
    is_recurring: bool

def is_bus_available(schedule: ScheduleProtocol, selected_date: date) -> bool:
    """
    Checks if a bus is available on a specific date based on recurring rules.
    1. Extracts day of week (Mon, Tue, etc.)
    2. Verifies selected_date >= schedule.start_date
    3. Verifies day exists in schedule.recurring_days
    """
    if not schedule.is_recurring:
        # For non-recurring schedules, this function shouldn't be the primary check,
        # but we'll return True if it's not recurring to avoid blocking.
        # However, the requirement is specifically for recurring logic.
        return True

    # 1. Extract day of selected_date
    selected_day = selected_date.strftime("%a")

    # 2. Check: selected_date >= start_date
    if selected_date < schedule.start_date:
        return False

    # 3. Check: selected_day exists in schedule.recurring_days
    days = schedule.recurring_days or []
    if selected_day in days:
        return True

    return False
