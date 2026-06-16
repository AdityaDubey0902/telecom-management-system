# Aura Telecom - Account Management System (Capstone Project)

Aura Telecom is a comprehensive, responsive, and high-fidelity Telecom Account Management Single Page Application (SPA). It integrates a Spring Boot (Java 8) REST API backend, an Angular frontend, and a normalized MySQL database.

---

## 🚀 Key Features

1. **Authentication Module**: Secure user signup, login with BCrypt password hashing, and forgot password reset workflows.
2. **Dashboard Module**: Visual widgets displaying profile summaries, active plan stats, unpaid bill alerts, recent transactions list, data usage trackers, and system notifications.
3. **Plan Management**: Catalog browser with prepaid and postpaid filters, allowing users to select and subscribe to new packs.
4. **Billing & Invoices**: List of current and historic invoices showing billing cycles and due dates.
5. **Statement Downloads**: Generates professional billing statement PDFs on the backend using OpenPDF, downloaded on the frontend using browser binary blob objects.
6. **Payment Simulation**: Instant card transaction and UPI QR code scan simulators. Settle bills or purchase plans instantly.
7. **Data Usage Tracker**: Custom CSS-based responsive bar charts showing daily internet data consumption trends.
8. **Ticketing & FAQ Chatbot**: Raise and track support complaints by category. Chat with a rule-based FAQ chatbot that answers questions about billing, plans, payments, and support.
9. **Settings Preferences**: Toggle auto-renewal, email/SMS notification options, and change account passwords.

---

## 🛠️ Technology Stack

- **Frontend**: HTML5, CSS3 (curated Outfit/Inter typography, dark mode gradients), TypeScript, Angular (Standalone components, routing, HTTP client).
- **Backend**: Core Java, J2EE (Spring Boot `2.7.18`), Hibernate, Spring Data JPA.
- **Database**: MySQL / MariaDB (Normalized tables, InnoDB engine).
- **Libraries**:
  - `jbcrypt` (BCrypt password hashing).
  - `openpdf` (Dynamic PDF statement compiler).
- **Testing**: JUnit 5, Mockito.

---

## 📂 Project Structure

```text
telecom-management-system/
├── backend/                  # Spring Boot Java REST Application
│   ├── src/main/java/...     # Controllers, Models, Repositories, Services, DTOs
│   ├── src/test/java/...     # JUnit Unit Tests
│   └── pom.xml               # Maven Project configuration
├── frontend/                 # Angular Client Application
│   ├── src/app/...           # Pages (Login, Dashboard, Payments, etc.) & Services
│   ├── src/styles.css        # Global design token stylesheets
│   └── package.json          # Node dependencies
├── database/
│   └── schema.sql            # Normalized DB initialization script
├── telecom-management-collection.json  # Postman API test suite
└── README.md                 # Project documentation
```

---

## ⚙️ Setup & Installation Instructions

### 1. Database Configuration
1. Open the **XAMPP Control Panel** and start **Apache** and **MySQL**.
2. Open a terminal and run the database migrations (make sure to specify port `8111` since your XAMPP MySQL is configured on port `8111`):
   ```bash
   cd database
   cmd /c '"C:\xampp\mysql\bin\mysql.exe" -u root --port=8111 < schema.sql'
   ```
   *This initializes the `telecom_db` database and seeds it with default prepaid/postpaid plans.*

### 2. Start the Backend (Spring Boot REST API)
1. Open a terminal and navigate to the `backend` directory.
2. Configure the `JAVA_HOME` path and launch the application using the local Maven package:
   ```powershell
   cd backend
   $env:JAVA_HOME="C:\Program Files\Java\jdk1.8.0_202"
   ..\apache-maven-3.8.8\bin\mvn spring-boot:run
   ```
   *The server will boot and listen for REST requests on port `8080`.*

### 3. Start the Frontend (Angular)
1. Open a **new, separate** terminal window.
2. Navigate to the `frontend` directory and start the dev server:
   ```powershell
   cd frontend
   npm start
   ```
   *The Angular client compiles and serves pages on port `4200`.*

---

## 🧪 Testing the Project

### 1. Run Unit Tests (JUnit & Mockito)
To compile and execute the backend unit tests:
```powershell
cd backend
$env:JAVA_HOME="C:\Program Files\Java\jdk1.8.0_202"
..\apache-maven-3.8.8\bin\mvn clean test
```

### 2. Run API Integration Tests (Postman)
1. Launch **Postman**.
2. Click **Import** and upload `telecom-management-collection.json` located at the project root folder.
3. Test all the pre-configured endpoints under the **Aura Telecom API Collection** (e.g. Register, Login, Get Profile, Download Statement, simulated Card/UPI payments, Chatbot, etc.).

---

## 🌐 Deploying to GitHub

To upload this project to your repository:
```bash
git init
git add .
git commit -m "Initial commit - Telecom Account Management System"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git
git push -u origin main
```
