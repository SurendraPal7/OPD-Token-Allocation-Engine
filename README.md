# OPD Token Allocation Engine

A comprehensive Node.js application for managing and allocating appointment tokens in an Out-Patient Department (OPD). This system intelligently allocates tokens to patients based on priority scores, source types (online, walk-in, follow-up, paid priority, emergency), and available doctor slots.

## Table of Contents

- [Features](#features)
- [Requirements](#requirements)
- [Project Structure](#project-structure)
- [Installation](#installation)
- [Configuration](#configuration)
- [Running the Application](#running-the-application)
- [API Endpoints](#api-endpoints)
- [Project Architecture](#project-architecture)
- [Data Models](#data-models)

## Features

- **Intelligent Token Allocation**: Allocates tokens based on priority scores and patient source
- **Doctor Management**: Manage multiple doctors and their departments
- **Slot Management**: Create and manage doctor appointment slots
- **Priority System**: Handles emergency, paid priority, follow-up, online, and walk-in patients
- **Token Tracking**: Track token status (CONFIRMED, WAITING, CANCELLED, NO_SHOW)
- **Simulation Mode**: Run full-day simulation to test the allocation engine
- **Queue Management**: Automatic promotion of waiting patients to confirmed slots
- **RESTful API**: Clean and intuitive REST API for all operations

## Requirements

### System Requirements
- **Node.js**: v16.0.0 or higher
- **npm**: v7.0.0 or higher
- **MongoDB**: v4.4.0 or higher (local or cloud instance)

### Dependencies
- **Express.js** (v4.22.1): Web framework for Node.js
- **Mongoose** (v8.22.0): MongoDB object modeling
- **dotenv** (v16.6.1): Environment variable management
- **uuid** (v9.0.1): Unique ID generation
- **nodemon** (v3.1.11): Development server auto-reload

## Project Structure

```
OPD Token Allocation Engine/
├── controllers/
│   ├── doctorController.js      # Doctor management logic
│   ├── simulationController.js  # Simulation logic
│   └── tokenController.js       # Token operations
├── models/
│   ├── Doctor.js                # Doctor schema
│   ├── Slot.js                  # Slot schema
│   └── Token.js                 # Token schema
├── routes/
│   ├── doctorRoutes.js          # Doctor endpoints
│   ├── simulationRoutes.js      # Simulation endpoints
│   └── tokenRoutes.js           # Token endpoints
├── services/
│   ├── allocationService.js     # Core allocation logic
│   └── slotService.js           # Slot management logic
├── utils/
│   ├── priority.js              # Priority calculation
│   └── time.js                  # Time utilities
├── server.js                    # Main application entry point
├── package.json                 # Project dependencies
└── .env                         # Environment variables (create this)
```

## Installation

### Step 1: Clone the Repository

```bash
# Navigate to your desired directory
cd /path/to/your/projects

# Clone the repository
git clone https://github.com/yourusername/opd-token-allocation-engine.git

# Navigate into the project directory
cd opd-token-allocation-engine
```

### Step 2: Install Dependencies

```bash
# Install all required npm packages
npm install
```

This will install:
- Express.js (web framework)
- Mongoose (MongoDB ODM)
- dotenv (environment configuration)
- uuid (ID generation)
- nodemon (development tool)

## Configuration

### Step 1: Create Environment File

Create a `.env` file in the root directory:

```bash
# In the project root directory
touch .env
```

### Step 2: Configure Environment Variables

Add the following variables to your `.env` file:

```env
# MongoDB Connection URI
MONGO_URI=mongodb://localhost:27017/opd-token-engine

# Server Port (optional, defaults to 5000)
PORT=5000

# Node Environment
NODE_ENV=development
```

#### MongoDB Connection Options:

**Local MongoDB:**
```env
MONGO_URI=mongodb://localhost:27017/opd-token-engine
```

**MongoDB Atlas (Cloud):**
```env
MONGO_URI=mongodb+srv://username:password@cluster-name.mongodb.net/opd-token-engine?retryWrites=true&w=majority
```

**Ensure MongoDB is Running:**
```bash
# For local MongoDB
# On Windows
mongod

# On macOS
brew services start mongodb-community

# On Linux
sudo systemctl start mongod
```

## Running the Application

### Development Mode (with auto-reload)

```bash
npm run dev
```

The server will start on `http://localhost:5000` and automatically restart when you make changes.

### Production Mode

```bash
node server.js
```

## API Endpoints

### Health Check
```
GET /
```
Returns: `{ message: "OPD Token Allocation Engine is running!" }`

### Doctor Management
```
GET /api/doctors              # Get all doctors
POST /api/doctors             # Create a new doctor
GET /api/doctors/:id          # Get doctor details
PUT /api/doctors/:id          # Update doctor
DELETE /api/doctors/:id       # Delete doctor
```

### Token Management
```
POST /api/tokens              # Create/allocate a token
GET /api/tokens               # Get all tokens
GET /api/tokens/:id           # Get token details
POST /api/tokens/:id/cancel   # Cancel a token
POST /api/tokens/:id/no-show  # Mark token as no-show
```

### Simulation
```
POST /api/simulate            # Run a full OPD day simulation
```

## Project Architecture

### Data Models

#### Doctor Model
```javascript
{
  name: String,
  department: String
}
```

#### Slot Model
```javascript
{
  doctorId: ObjectId,
  startTime: Date,
  endTime: Date,
  capacity: Number,
  status: String (OPEN, FULL, CANCELLED)
}
```

#### Token Model
```javascript
{
  tokenCode: String,
  patientName: String,
  doctorId: ObjectId,
  slotId: ObjectId,
  source: String (ONLINE, WALK_IN, FOLLOW_UP, PAID_PRIORITY, EMERGENCY),
  status: String (CONFIRMED, WAITING, CANCELLED, NO_SHOW),
  position: Number,
  priorityScore: Number,
  createdAt: Date
}
```

### Core Services

#### Allocation Service
- **allocateToken()**: Main function to allocate tokens to patients
- **generateTokenCode()**: Creates unique token codes
- **assignPositions()**: Assigns queue positions based on priority
- **moveTopWaitingToConfirmed()**: Promotes waiting patients when slots open

#### Slot Service
- **findCurrentOrNextOpenSlot()**: Finds available slots for patients
- **Slot management functions**: Handle slot creation and updates

#### Priority Service
- **getPriorityScore()**: Calculates patient priority based on source type
- Priority Order: EMERGENCY > PAID_PRIORITY > FOLLOW_UP > ONLINE > WALK_IN

## Example Usage

### Create a Doctor

```bash
curl -X POST http://localhost:5000/api/doctors \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Dr. John Sharma",
    "department": "ENT"
  }'
```

### Allocate a Token

```bash
curl -X POST http://localhost:5000/api/tokens \
  -H "Content-Type: application/json" \
  -d '{
    "patientName": "John Doe",
    "doctorId": "doctor_id_here",
    "source": "ONLINE"
  }'
```

### Run Simulation

```bash
curl -X POST http://localhost:5000/api/simulate
```

## Development Tips

1. **Enable Debug Logging**: Modify `dotenv.config()` to include debug info
2. **Database Inspection**: Use MongoDB Compass or MongoDB Atlas UI to inspect collections
3. **Testing**: Use Postman or Insomnia to test API endpoints
4. **Code Style**: Ensure consistent formatting before committing

## Troubleshooting

### MongoDB Connection Error
- Verify MongoDB is running
- Check `MONGO_URI` in `.env` file
- Ensure network access if using MongoDB Atlas

### Port Already in Use
```bash
# Change PORT in .env file or use a different port
PORT=3001
```

### Dependencies Installation Issues
```bash
# Clear npm cache and reinstall
npm cache clean --force
rm -rf node_modules package-lock.json
npm install
```

## Future Enhancements

- Authentication and authorization
- Email/SMS notifications
- Analytics dashboard
- Token rescheduling functionality
- Multi-OPD support
- Payment integration

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For issues, questions, or suggestions, please create an issue in the repository or contact the development team.

---

**Last Updated**: January 2026
**Version**: 1.0.0
