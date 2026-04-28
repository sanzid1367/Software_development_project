from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import os

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Schemas
class UserSchema(BaseModel):
    username: str
    email: str
    contact: str
    nidNo: str
    address: str
    password: str

class LoginSchema(BaseModel):
    username: str
    password: str

class RouteSchema(BaseModel):
    type: str
    origin: str
    destination: str
    time: str
    totalSeats: int
    price: float

class BookingSchema(BaseModel):
    username: str
    routeId: int
    seat: int

# --- API ENDPOINTS ---

@app.post("/register")
def register(user: UserSchema):
    if os.path.exists("users.txt"):
        with open("users.txt", "r") as f:
            for line in f:
                if line.split(',')[0] == user.username:
                    raise HTTPException(status_code=400, detail="Username already exists")
    
    with open("users.txt", "a") as f:
        # Default isAdmin to 0 (False)
        f.write(f"{user.username},{user.email},{user.contact},{user.nidNo},{user.address},{user.password},0\n")
    return {"message": "Registration successful"}

@app.post("/login")
def login(data: LoginSchema):
    if os.path.exists("users.txt"):
        with open("users.txt", "r") as f:
            for line in f:
                parts = line.strip().split(',')
                if parts[0] == data.username and parts[5] == data.password:
                    return {
                        "username": parts[0],
                        "email": parts[1],
                        "isAdmin": parts[6] == "1"
                    }
    raise HTTPException(status_code=401, detail="Invalid credentials")

@app.get("/routes")
def get_routes():
    routes = []
    if os.path.exists("routes.txt"):
        with open("routes.txt", "r") as f:
            for line in f:
                p = line.strip().split(',')
                if len(p) >= 8:
                    routes.append({"id": p[0], "type": p[1], "origin": p[2], "destination": p[3], "time": p[4], "total": p[5], "available": p[6], "price": p[7]})
    return routes

@app.post("/routes")
def add_route(route: RouteSchema):
    routes = get_routes()
    new_id = int(routes[-1]['id']) + 1 if routes else 1
    with open("routes.txt", "a") as f:
        f.write(f"{new_id},{route.type},{route.origin},{route.destination},{route.time},{route.totalSeats},{route.totalSeats},{route.price}\n")
    return {"message": "Route added successfully"}

@app.post("/book")
def book(booking: BookingSchema):
    routes = []
    route_found = False
    if os.path.exists("routes.txt"):
        with open("routes.txt", "r") as f:
            for line in f:
                p = line.strip().split(',')
                if int(p[0]) == booking.routeId:
                    avail = int(p[6])
                    if avail <= 0: raise HTTPException(status_code=400, detail="Sold out")
                    p[6] = str(avail - 1)
                    route_found = True
                routes.append(",".join(p))
        if route_found:
            with open("routes.txt", "w") as f:
                for r in routes: f.write(r + "\n")
        else: raise HTTPException(status_code=404, detail="Route not found")

    booking_id = 1
    if os.path.exists("bookings.txt"):
        with open("bookings.txt", "r") as f:
            lines = f.readlines()
            if lines: booking_id = int(lines[-1].split(',')[0]) + 1
    
    with open("bookings.txt", "a") as f:
        f.write(f"{booking_id},{booking.username},{booking.routeId},{booking.seat}\n")
    return {"message": "Booked", "bookingId": booking_id}

@app.post("/cancel/{booking_id}")
def cancel(booking_id: int):
    bookings = []
    route_id_to_refund = -1
    found = False
    if os.path.exists("bookings.txt"):
        with open("bookings.txt", "r") as f:
            for line in f:
                p = line.strip().split(',')
                if int(p[0]) == booking_id:
                    route_id_to_refund = int(p[2])
                    found = True
                    continue
                bookings.append(line.strip())
        
        if found:
            with open("bookings.txt", "w") as f:
                for b in bookings: f.write(b + "\n")
            
            # Refund seat
            routes = []
            with open("routes.txt", "r") as f:
                for line in f:
                    p = line.strip().split(',')
                    if int(p[0]) == route_id_to_refund:
                        p[6] = str(int(p[6]) + 1)
                    routes.append(",".join(p))
            with open("routes.txt", "w") as f:
                for r in routes: f.write(r + "\n")
            return {"message": "Cancelled"}
    raise HTTPException(status_code=404, detail="Booking not found")

@app.get("/bookings/{username}")
def get_bookings(username: str):
    user_bookings = []
    if os.path.exists("bookings.txt"):
        with open("bookings.txt", "r") as f:
            for line in f:
                p = line.strip().split(',')
                if len(p) >= 4 and p[1] == username:
                    user_bookings.append({"id": p[0], "username": p[1], "routeId": p[2], "seat": p[3]})
    return user_bookings

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
