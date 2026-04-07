# Import Base from base_class (single source of truth)
from app.db.base_class import Base

# Import all models here so that Base has them registered
# This file should be imported in main.py before create_all()
from app.models.user import User
from app.models.route import Route
from app.models.bus import Bus
from app.models.schedule import Schedule
from app.models.booking import Booking
from app.models.city import City
from app.models.master import MasterOption