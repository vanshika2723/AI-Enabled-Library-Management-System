
# 📚 SmartLib AI – AI-Enabled Library Management System

A modern, AI-powered Library Management System built using the MERN stack to simplify library operations, automate book management, manage student activities, and provide intelligent book recommendations.

## 🚀 Project Overview

SmartLib AI is a full-stack web application designed to digitize traditional library management operations.

It provides separate experiences for administrators and students, with features such as book management, borrowing, reservations, returns, notifications, and AI-powered assistance.

## 🛠️ Technology Stack

### Frontend
- React.js
- React Router DOM
- JavaScript
- HTML5
- CSS3
- Lucide React

### Backend
- Node.js
- Express.js
- REST API
- JWT Authentication

### Database
- MongoDB
- Mongoose

### AI Integration
- Google Gemini API
- AI Book Recommendations
- AI Library Assistant

### Development Tools
- Visual Studio Code
- Git
- GitHub
- Postman
- MongoDB Atlas
- npm

## 📂 Project Structure

```text
AI-Enabled-Library-Management-System/
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── scripts/
│   ├── utils/
│   ├── .env.example
│   ├── .gitignore
│   ├── package.json
│   └── server.js
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── package.json
│
├── docs/
│   ├── PROJECT_ARCHITECTURE.md
│   └── PROJECT_REQUIREMENTS.md
│
├── .gitignore
└── README.md
```

## ✨ Key Features

### 🔐 Authentication & Authorization
- User registration and login.
- JWT-based authentication.
- Protected routes.
- Role-based access for Admin and Students.

### 👨‍💼 Admin Dashboard
- Overview of library activities.
- Manage books and students.
- Manage book categories.
- Monitor borrowing and return activities.
- Manage reservations.
- View reports and library statistics.

### 📖 Book Management
- Add new books.
- Update book information.
- Delete books.
- View available books.
- Search and browse books.
- Organize books by categories.

### 👨‍🎓 Student Dashboard
- Student-specific dashboard.
- Browse available books.
- View borrowed books.
- Track reservations.
- Access personalized book recommendations.

### 📚 Borrowing & Returns
- Manage book borrowing records.
- Track borrowed books.
- Manage book returns.
- Monitor overdue books.
- Maintain borrowing history.

### 📅 Reservation Management
- Reserve available books.
- View reservation status.
- Manage student reservations.
- Admin reservation management.

### 🤖 AI-Powered Features
- AI Library Assistant.
- AI-based book recommendations.
- Personalized recommendations.
- Intelligent book discovery.
- Gemini API integration.

### 🔔 Notifications & Reports
- Library notification management.
- Borrowing and reservation updates.
- Library activity reports.
- Administrative monitoring.

## 🏗️ Project Architecture

The application follows a modular MERN stack architecture.

- **Frontend:** React handles the user interface and client-side navigation.
- **Backend:** Express.js provides REST APIs and application logic.
- **Database:** MongoDB stores users, books, categories, reservations and other library records.
- **Authentication:** JWT protects secured routes and user operations.
- **AI Integration:** Google Gemini API supports intelligent library assistance and recommendations.

Detailed architecture and workflow:

📄 [Project Architecture Documentation](docs/PROJECT_ARCHITECTURE.md)

## 📋 Project Requirements

The requirements document includes functional and non-functional requirements, user requirements, modules, feature priorities and development tasks.

📄 [Project Requirements Documentation](docs/PROJECT_REQUIREMENTS.md)

## ⚙️ Installation & Setup

### 1. Clone the Repository

```bash
git clone https://github.com/vanshika2723/AI-Enabled-Library-Management-System.git
```

### 2. Navigate to the Project

```bash
cd AI-Enabled-Library-Management-System
```

### 3. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder and configure your environment variables.

Example:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
GEMINI_API_KEY=your_gemini_api_key
```

Start the backend:

```bash
npm run dev
```

### 4. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
```

Create a frontend `.env` file if required:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

## 🔒 Environment Variables

Never upload actual API keys, database credentials, JWT secrets, or `.env` files to GitHub.

Use `.env.example` files containing placeholder values for documentation.

## 📈 Development Progress

- Day 1: Development environment setup.
- Day 2: Git and GitHub practice.
- Day 3: Project organization and architecture planning.
- Day 4: Project requirements and development planning.
- Day 5 onwards: Full-stack application development.
- Backend API and database integration.
- Authentication and role-based access.
- Book and category management.
- Borrowing, returns and reservations.
- AI assistant and recommendation integration.
- Frontend dashboard and user interface development.

## 🧪 Testing

The application can be tested using:

- Postman for backend API testing.
- Browser testing for frontend functionality.
- MongoDB Atlas for database verification.
- Authentication and role-based access testing.
- Manual testing of library workflows.

## 🔮 Future Enhancements

- QR code-based book identification.
- Advanced analytics dashboard.
- Email and real-time notifications.
- AI-powered search improvements.
- Book availability prediction.
- Cloud deployment and performance optimization.

## 👩‍💻 Developer

**Vanshika Khandelwal**

- GitHub: [vanshika2723](https://github.com/vanshika2723)
- LinkedIn: [Vanshika Khandelwal](https://linkedin.com/in/vanshika-khandelwal27)

## 📄 License

This project is developed for educational and practical learning purposes.
