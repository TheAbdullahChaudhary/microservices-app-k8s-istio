from models import Offer

offers = [
    Offer(id=1, name="Discounted Shoes", price=49.99, description="50% off!", image_url="https://images.unsplash.com/photo-1517263904808-5dc0d6d3fa5c?auto=format&fit=crop&w=400&q=80"),
    Offer(id=2, name="Summer T-shirt", price=9.99, description="Limited time offer!", image_url="https://images.unsplash.com/photo-1512436991641-6745cdb1723f?auto=format&fit=crop&w=400&q=80"),
    Offer(id=3, name="Wireless Headphones", price=29.99, description="Save $20!", image_url="https://images.unsplash.com/photo-1511367461989-f85a21fda167?auto=format&fit=crop&w=400&q=80"),
    Offer(id=4, name="Smart Watch", price=79.99, description="Flash Sale!", image_url="https://images.unsplash.com/photo-1516574187841-cb9cc2ca948b?auto=format&fit=crop&w=400&q=80"),
    Offer(id=5, name="Backpack", price=19.99, description="30% off for students", image_url="https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=400&q=80"),
    Offer(id=6, name="Bluetooth Speaker", price=24.99, description="Buy 1 Get 1 Free", image_url="https://images.unsplash.com/photo-1465101046530-73398c7f28ca?auto=format&fit=crop&w=400&q=80"),
    Offer(id=7, name="Running Shoes", price=59.99, description="Special Weekend Price", image_url="https://images.unsplash.com/photo-1519864600265-abb23847ef2c?auto=format&fit=crop&w=400&q=80"),
    Offer(id=8, name="Fitness Tracker", price=39.99, description="New Arrival Offer", image_url="https://images.unsplash.com/photo-1519125323398-675f0ddb6308?auto=format&fit=crop&w=400&q=80"),
    Offer(id=9, name="Coffee Maker", price=49.99, description="Kitchen Essentials Sale", image_url="https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=400&q=80"),
    Offer(id=10, name="Desk Lamp", price=14.99, description="Back to School Deal", image_url="https://images.unsplash.com/photo-1464983953574-0892a716854b?auto=format&fit=crop&w=400&q=80")
]

def get_offers():
    return offers

def add_offer(offer: Offer):
    offers.append(offer)
    return offer 