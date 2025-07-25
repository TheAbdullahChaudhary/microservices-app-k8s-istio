from pydantic import BaseModel

class Offer(BaseModel):
    id: int
    name: str
    price: float
    description: str = ""
    image_url: str = "" 