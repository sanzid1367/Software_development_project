# 🚀 SwiftBook - Online Ticket Reservation System

Welcome to **SwiftBook**, a full-stack software development project for online travel planning and ticket reservation. 

This project demonstrates the evolution of a software system from a simple C++ CLI application into a modern web platform featuring a Python backend and a React frontend adhering to a "Clinical Minimal Light" design system.

## 📝 Overview

SwiftBook provides a streamlined experience for users to search available routes (Bus, Train, Airline), book seats, and manage itineraries. It also features an Admin panel for creating and managing transit routes. 

## ✨ Key Features

- **Modern Web Interface**: Built with React, Vite, and Tailwind CSS.
- **Clinical Design System**: Utilizes an interface optimized for clarity, minimal borders, semantic colors, and bento-grid data visualization.
- **RESTful API**: Fast and robust backend built on Python's FastAPI.
- **Admin Management**: Dedicated management dashboard for authorized users to add and manage transit routes.
- **File-based Persistence**: Utilizes `.txt` storage (`users.txt`, `routes.txt`, `bookings.txt`) for lightweight, database-free data persistence.
- **Reference Implementations**: Includes the original `project_code01.cpp` C++ console application that maps 1:1 with the current web features.

## 🗂️ Project Structure

```
Software_development_project/
├── frontend/             # React application (Vite, Tailwind, TypeScript)
│   ├── src/              # React components and styling (App.tsx, index.css)
│   └── package.json      # Frontend dependencies
├── api.py                # FastAPI backend server
├── project_code01.cpp    # Original C++ console application
├── routes.txt            # Database file for transit routes
├── users.txt             # Database file for user accounts
└── bookings.txt          # Database file for ticket reservations
```

## ⚡ Getting Started

To run the SwiftBook application locally, you will need two terminal windows to start both the backend API and the frontend client.

### 1. Start the Backend API
The backend requires Python and FastAPI/Uvicorn.
```bash
# Navigate to the project root
cd Software_development_project

# Run the FastAPI server via Uvicorn
python api.py
```
*The backend server will run on `http://localhost:8000`.*

### 2. Start the Frontend Client
The frontend requires Node.js and npm.
```bash
# Navigate to the frontend directory
cd frontend

# Install dependencies
npm install

# Start the Vite development server
npm run dev
```
*The frontend client will run on `http://localhost:5173`.*

## 🤝 Contributing

Contributions are welcome! Please fork the repository and submit a pull request for any UI enhancements or backend database migrations.

## ⚖️ License

This project is licensed under the MIT License. See `LICENSE` for more information.

---
> _For questions or support, reach out in the issues section of this repository._ 💬
