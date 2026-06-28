# 🎓 LearnFlow — Full-Stack Online Learning Platform

A production-ready online learning platform built with **React 18**, **Spring Boot 3.2**, and **MySQL**. Features a polished UI with JWT authentication, role-based access control, dynamic course management, video lessons, and more.

---

## 📁 Project Structure

```
learnflow/
├── backend/          # Spring Boot 3.2 (Java 17)
│   └── src/main/java/com/learnflow/
│       ├── config/         # Security, CORS, Web config
│       ├── controller/     # REST controllers
│       ├── dto/            # Request/Response data classes
│       ├── entity/         # JPA entities
│       ├── repository/     # Spring Data JPA repos
│       ├── security/       # JWT filter & utils
│       └── service/        # Business logic
└── frontend/         # React 18
    └── src/
        ├── components/     # Reusable UI components
        ├── context/        # Auth context
        ├── pages/          # Page-level components
        └── services/       # Axios API layer
```

---

## 🚀 Features

### Authentication & Roles
- JWT-based login / registration
- Three roles: **Student**, **Instructor**, **Admin**
- Protected routes per role
- Persistent sessions via localStorage

### Student Features
- Browse & search courses (keyword, category, level, sort)
- Course detail page with full curriculum
- One-click enrollment
- Course player with video (YouTube, Vimeo, direct MP4)
- Lesson progress tracking (mark as complete)
- Auto-advance to next lesson
- My Learning dashboard with progress bars

### Instructor Features
- Full course CRUD (title, description, thumbnail, pricing, level, language)
- Lesson management (add/edit/delete/reorder)
- Video URL support (YouTube embed or direct)
- Toggle free preview per lesson
- Publish/unpublish courses
- Student enrollment count per course

### Admin Features
- Platform stats overview (users, courses, enrollments)
- User management — enable/disable, change roles
- Course oversight with delete capability
- File uploads for thumbnails

### UI/UX Highlights
- Custom design system (violet palette, Fraunces + Plus Jakarta Sans)
- Skeleton loading states
- Toast notifications
- Responsive design
- Smooth transitions
- Professional Navbar with user dropdown

---

## ⚙️ Setup Instructions

### Prerequisites
- Java 17+
- Maven 3.8+
- Node.js 18+
- MySQL 8+

---

### 1. MySQL Setup

```sql
-- In MySQL Workbench or CLI:
CREATE DATABASE learnflow_db;
CREATE USER 'learnflow'@'localhost' IDENTIFIED BY 'yourpassword';
GRANT ALL PRIVILEGES ON learnflow_db.* TO 'learnflow'@'localhost';
FLUSH PRIVILEGES;
```

Or just use root (for local dev). The DB and tables are auto-created on first run.

---

### 2. Backend Setup

```bash
cd learnflow/backend
```

Edit `src/main/resources/application.properties`:
```properties
spring.datasource.username=root
spring.datasource.password=YOUR_MYSQL_PASSWORD
```

Run the backend:
```bash
mvn spring-boot:run
```

Backend starts on **http://localhost:8080**

---

### 3. Frontend Setup

```bash
cd learnflow/frontend
npm install
npm start
```

Frontend starts on **http://localhost:3000**

---

### 4. Seed Demo Data (Optional)

After starting the backend, you can register accounts:

**Via the registration page:** http://localhost:3000/register

Or via API:
```bash
# Create admin
curl -X POST http://localhost:8080/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"firstName":"Admin","lastName":"User","email":"admin@demo.com","password":"demo123","role":"ADMIN"}'

# Create instructor
curl -X POST http://localhost:8080/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"firstName":"Jane","lastName":"Smith","email":"instructor@demo.com","password":"demo123","role":"INSTRUCTOR"}'

# Create student
curl -X POST http://localhost:8080/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"firstName":"John","lastName":"Doe","email":"student@demo.com","password":"demo123","role":"STUDENT"}'
```

Then promote the admin account manually:
```sql
UPDATE users SET role = 'ADMIN' WHERE email = 'admin@demo.com';
```

---

## 🔗 API Endpoints Reference

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/login` | Login |
| POST | `/api/auth/register` | Register |

### Courses (Public)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/courses/public` | Browse courses (paginated, search, filter) |
| GET | `/api/courses/public/{id}` | Course detail |
| GET | `/api/courses/public/categories` | All categories |

### Courses (Authenticated)
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/courses/enroll/{id}` | Enroll in course |
| GET | `/api/courses/my-courses` | Student's enrolled courses |
| GET | `/api/courses/instructor/my-courses` | Instructor's courses |
| POST | `/api/courses` | Create course |
| PUT | `/api/courses/{id}` | Update course |
| DELETE | `/api/courses/{id}` | Delete course |

### Lessons
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/lessons/course/{courseId}` | Add lesson |
| PUT | `/api/lessons/{id}` | Update lesson |
| DELETE | `/api/lessons/{id}` | Delete lesson |
| POST | `/api/lessons/{id}/complete` | Mark complete |

### Users
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/users/me` | Get profile |
| PUT | `/api/users/me` | Update profile |
| POST | `/api/users/me/avatar` | Upload avatar |

### Admin
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/admin/stats` | Platform statistics |
| GET | `/api/admin/users` | All users |
| PATCH | `/api/admin/users/{id}/toggle` | Enable/disable user |
| PATCH | `/api/admin/users/{id}/role` | Change user role |
| POST | `/api/admin/upload/thumbnail` | Upload course thumbnail |

---

## 🎨 Design System

| Token | Value |
|-------|-------|
| Primary | `#6c5ce7` (Violet) |
| Dark | `#0f0e17` |
| Surface | `#ffffff` |
| Surface 2 | `#f7f6ff` |
| Emerald | `#00b894` |
| Amber | `#fdcb6e` |
| Ruby | `#d63031` |
| Display font | Fraunces (serif) |
| Body font | Plus Jakarta Sans |

---

## 🔒 Security Notes

Before deploying to production:
1. Change `app.jwt.secret` in `application.properties` to a long random string
2. Set `spring.jpa.hibernate.ddl-auto=validate` (not `update`)
3. Use environment variables for sensitive config
4. Enable HTTPS
5. Restrict CORS to your actual frontend domain

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, React Router v6, Axios |
| Styling | Custom CSS variables, Google Fonts |
| Backend | Spring Boot 3.2, Spring Security, Spring Data JPA |
| Auth | JWT (jjwt 0.11.5) |
| Database | MySQL 8 |
| Build | Maven (backend), CRA (frontend) |
| Uploads | Multipart file storage (local disk) |

---

## 📌 Troubleshooting

**MySQL connection fails:**
```properties
# Check these in application.properties
spring.datasource.url=jdbc:mysql://localhost:3306/learnflow_db?createDatabaseIfNotExist=true&useSSL=false&serverTimezone=UTC&allowPublicKeyRetrieval=true
```

**Port 8080 already in use:**
```properties
server.port=8081
```
Then update `src/services/api.js`: `baseURL: 'http://localhost:8081'`

**npm install errors on Windows:**
```bash
npm install --legacy-peer-deps
```

**CORS errors:**
Make sure backend is running on port 8080 and frontend on 3000.
Check `app.cors.allowed-origins=http://localhost:3000` in `application.properties`.
