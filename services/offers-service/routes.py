from fastapi import APIRouter
from models import Offer
from service import get_offers, add_offer

router = APIRouter()

@router.get("/offers", response_model=list[Offer])
def list_offers():
    return get_offers()

@router.post("/offers", response_model=Offer)
def create_offer(offer: Offer):
    return add_offer(offer) 