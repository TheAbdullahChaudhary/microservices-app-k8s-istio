from models import Offer

offers = [
    Offer(id=1, name="Discounted Shoes", price=49.99, description="50% off!"),
    Offer(id=2, name="Summer T-shirt", price=9.99, description="Limited time offer!"),
]

def get_offers():
    return offers

def add_offer(offer: Offer):
    offers.append(offer)
    return offer 