import pytest
from datetime import date
from app.utils.schedule import is_bus_available

class MockSchedule:
    def __init__(self, start_date, recurring_days, is_recurring=True):
        self.start_date = start_date
        self.recurring_days = recurring_days
        self.is_recurring = is_recurring

def test_case_1_date_matches_day():
    # Monday schedule, selected date is a Monday
    schedule = MockSchedule(date(2024, 1, 1), ["Mon"])
    selected_date = date(2024, 1, 8) # Monday
    assert is_bus_available(schedule, selected_date) is True

def test_case_2_day_does_not_match():
    # Monday schedule, selected date is a Tuesday
    schedule = MockSchedule(date(2024, 1, 1), ["Mon"])
    selected_date = date(2024, 1, 9) # Tuesday
    assert is_bus_available(schedule, selected_date) is False

def test_case_3_date_is_before_start_date():
    # Monday schedule starting Jan 1, selected date is Dec 25 previous year
    schedule = MockSchedule(date(2024, 1, 1), ["Mon"])
    selected_date = date(2023, 12, 25) # Monday but before start date
    assert is_bus_available(schedule, selected_date) is False

def test_case_4_date_and_day_both_match():
    # Multi-day schedule, selected date matches one of the days
    schedule = MockSchedule(date(2024, 1, 1), ["Mon", "Wed", "Fri"])
    selected_date = date(2024, 1, 10) # Wednesday
    assert is_bus_available(schedule, selected_date) is True

def test_case_5_edge_case_empty_days_array():
    # No days specified
    schedule = MockSchedule(date(2024, 1, 1), [])
    selected_date = date(2024, 1, 1) # Monday
    assert is_bus_available(schedule, selected_date) is False
