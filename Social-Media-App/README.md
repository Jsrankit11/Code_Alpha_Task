# 🌌 AntiGravity - Next-Generation Social Media Platform

**AntiGravity** is a cutting-edge social media platform combining Instagram, TikTok, Snapchat, Discord, and X features with futuristic UI/UX, AI capabilities, and immersive gaming experiences.

## ✨ Features

### Core Social Features
- **Posts** - Share images, videos, carousels with hashtags and mentions
- **Reels** - Full-screen vertical videos with music and AI captions
- **Stories** - 24-hour disappearing content with reactions and highlights
- **Messaging** - Real-time chat, group chats, voice/video messages
- **Communities** - Creator-led communities with forums and challenges

### User Profiles
- Profile customization with themes and colors
- Verification badges and creator accounts
- Follower/following system with blocking
- Profile analytics and engagement stats

### Gaming & Gamification
- Multiplayer games (Chess, Tic Tac Toe, Memory Match, Quiz Battle)
- Real-time leaderboard system
- XP points and level progression
- Achievement badges and daily rewards

### AI Features
- AI caption generator
- AI hashtag suggestions
- AI profile bio generator
- AI content recommendations
- AI moderation system

### Admin Features
- User management dashboard
- Content moderation
- Report management
- Analytics dashboard
- Community management

## 🏗️ Architecture

### Frontend Stack
- **Framework**: React 18 + Vite
- **Styling**: Tailwind CSS
- **Animations**: Framer Motion
- **State Management**: Zustand
- **Real-time**: Socket.io Client
- **HTTP**: Axios

### Backend Stack
- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB
- **Authentication**: JWT + OAuth (Google, GitHub)
- **Real-time**: Socket.io
- **Storage**: Cloudinary
- **Security**: Helmet, Rate Limiting, CORS

### Database Schema
```
- Users (profiles, followers, gamification)
- Posts (images, videos, analytics)
- Reels (vertical videos, music)
- Stories (24-hour content)
- Messages (DM, group chats)
- Games (multiplayer gaming)
- Communities (creator communities)
- Notifications (real-time alerts)
- Achievements (badges, rewards)
- Reports (content moderation)
```

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- MongoDB
- npm or yarn

### Backend Setup

```bash
cd backend
npm install
cp .env.example .env

# Configure your .env
# - MongoDB URI
# - JWT Secret
# - Cloudinary credentials
# - OAuth keys

npm run dev
```

### Frontend Setup

```bash
cd frontend
npm install

# Create .env.local
echo "VITE_API_URL=http://localhost:5001/api" > .env.local

npm run dev
```

### Access
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5001/api

## 📚 API Routes

### Authentication
- `POST /api/auth/signup` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/google` - Google OAuth
- `POST /api/auth/github` - GitHub OAuth
- `POST /api/auth/verify-otp` - OTP verification
- `POST /api/auth/forgot-password` - Password reset

### Users
- `GET /api/users/:id` - Get user profile
- `PUT /api/users/:id` - Update profile
- `POST /api/users/:id/follow` - Follow user
- `POST /api/users/:id/unfollow` - Unfollow user
- `GET /api/users/:id/followers` - Get followers
- `GET /api/users/:id/following` - Get following

### Posts
- `GET /api/posts` - Get feed
- `POST /api/posts` - Create post
- `GET /api/posts/:id` - Get post
- `PUT /api/posts/:id` - Update post
- `DELETE /api/posts/:id` - Delete post
- `POST /api/posts/:id/like` - Like post
- `POST /api/posts/:id/comment` - Comment post

### Reels
- `GET /api/reels` - Get trending reels
- `POST /api/reels` - Upload reel
- `POST /api/reels/:id/like` - Like reel
- `POST /api/reels/:id/comment` - Comment reel

### Messaging
- `GET /api/messages/:conversationId` - Get messages
- `POST /api/messages` - Send message
- `PUT /api/messages/:id` - Edit message
- `DELETE /api/messages/:id` - Delete message

### Games
- `GET /api/games/leaderboard` - Get leaderboard
- `POST /api/games` - Create game session
- `PUT /api/games/:id` - Update game state
- `GET /api/games/:id` - Get game details

### Communities
- `GET /api/communities` - List communities
- `POST /api/communities` - Create community
- `POST /api/communities/:id/join` - Join community
- `POST /api/communities/:id/leave` - Leave community

## 🎨 UI/UX Highlights

- **Glassmorphism Design** - Modern frosted glass effects
- **Smooth Animations** - Framer Motion animations
- **3D Elements** - Three.js floating elements
- **Dark/Light Mode** - Full theme support
- **Responsive Design** - Mobile, tablet, desktop
- **Premium Gradients** - Modern color schemes
- **Particle Effects** - Animated backgrounds

## 🔐 Security

- JWT token-based authentication
- OAuth 2.0 integration
- Rate limiting on all endpoints
- CORS protection
- Helmet security headers
- Input validation and sanitization
- Two-factor authentication support

## 📦 Deployment

### Vercel (Frontend)
```bash
npm install -g vercel
vercel
```

### Render (Backend)
1. Connect GitHub repository
2. Create new Web Service
3. Set environment variables
4. Deploy

### Environment Variables
```
# Backend
MONGODB_URI=
JWT_SECRET=
CLOUDINARY_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
GITHUB_CLIENT_ID=
GITHUB_CLIENT_SECRET=

# Frontend
VITE_API_URL=
```

## 📊 Project Structure

```
AntiGravity/
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── utils/
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   ├── components/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── styles/
│   │   ├── utils/
│   │   └── App.jsx
│   └── vite.config.js
├── database/
│   └── schemas.md
└── README.md
```

## 🤝 Contributing

Contributions are welcome! Please follow these steps:
1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## 📄 License

MIT License - Feel free to use this project

## 🌟 Credits

Built with ❤️ for the CodeAlpha Internship Program

## 📞 Support

For support, email support@antigravity.app or open an issue on GitHub

---

**Made with ✨ by AntiGravity Team**
