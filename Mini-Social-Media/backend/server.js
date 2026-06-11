import express from 'express';
import cors from 'cors';
import bodyParser from 'body-parser';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DB_FILE = path.join(__dirname, 'db.json');

const app = express();
app.use(cors());
app.use(bodyParser.json({ limit: '10mb' }));

// Helper to read JSON DB
const readDB = () => {
  try {
    if (!fs.existsSync(DB_FILE)) {
      const initialData = {
        users: [
          {
            id: "1",
            username: "alice_codes",
            email: "alice@example.com",
            password: "password123",
            bio: "Building zero-config social apps! 🚀",
            avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150",
            followers: ["2"],
            following: ["2"]
          },
          {
            id: "2",
            username: "bob_builds",
            email: "bob@example.com",
            password: "password123",
            bio: "Backend developer and coffee lover ☕",
            avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150",
            followers: ["1"],
            following: ["1"]
          }
        ],
        posts: [
          {
            id: "p1",
            userId: "1",
            username: "alice_codes",
            avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150",
            caption: "Hello grid! Just launched this lightweight social media platform. Zero database installs required! 🎉",
            image: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=600",
            likes: ["2"],
            comments: [
              {
                id: "c1",
                userId: "2",
                username: "bob_builds",
                avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150",
                text: "Wow! Clean UI Alice, love it.",
                createdAt: new Date().toISOString()
              }
            ],
            createdAt: new Date(Date.now() - 3600000).toISOString()
          }
        ]
      };
      fs.writeFileSync(DB_FILE, JSON.stringify(initialData, null, 2));
      return initialData;
    }
    const data = fs.readFileSync(DB_FILE, 'utf8');
    return JSON.parse(data);
  } catch (err) {
    console.error("Error reading database file:", err);
    return { users: [], posts: [] };
  }
};

// Helper to write JSON DB
const writeDB = (data) => {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
  } catch (err) {
    console.error("Error writing to database file:", err);
  }
};

// --- ROUTES ---

// 1. Auth: Register
app.post('/api/auth/register', (req, res) => {
  const { username, email, password, bio, avatar } = req.body;
  if (!username || !email || !password) {
    return res.status(400).json({ message: "Username, email and password are required" });
  }

  const db = readDB();
  const exists = db.users.find(u => u.email === email || u.username === username);
  if (exists) {
    return res.status(400).json({ message: "Username or email already registered" });
  }

  const newUser = {
    id: Date.now().toString(),
    username,
    email,
    password, // Stored in plain text for simplicity in this mini-version
    bio: bio || "",
    avatar: avatar || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150",
    followers: [],
    following: []
  };

  db.users.push(newUser);
  writeDB(db);

  res.status(201).json({
    id: newUser.id,
    username: newUser.username,
    email: newUser.email,
    bio: newUser.bio,
    avatar: newUser.avatar,
    followers: [],
    following: []
  });
});

// 2. Auth: Login
app.post('/api/auth/login', (req, res) => {
  const { usernameOrEmail, password } = req.body;
  if (!usernameOrEmail || !password) {
    return res.status(400).json({ message: "Credentials are required" });
  }

  const db = readDB();
  const user = db.users.find(u => 
    (u.email === usernameOrEmail || u.username === usernameOrEmail) && u.password === password
  );

  if (!user) {
    return res.status(401).json({ message: "Invalid username/email or password" });
  }

  res.json({
    id: user.id,
    username: user.username,
    email: user.email,
    bio: user.bio,
    avatar: user.avatar,
    followers: user.followers,
    following: user.following
  });
});

// 3. User Profiles details
app.get('/api/users/:id', (req, res) => {
  const db = readDB();
  const user = db.users.find(u => u.id === req.params.id);
  if (!user) {
    return res.status(404).json({ message: "User node not found" });
  }

  // Find posts by this user
  const userPosts = db.posts.filter(p => p.userId === req.params.id);

  res.json({
    profile: {
      id: user.id,
      username: user.username,
      bio: user.bio,
      avatar: user.avatar,
      followers: user.followers,
      following: user.following
    },
    posts: userPosts
  });
});

// 4. Follow or Unfollow User
app.post('/api/users/:id/follow', (req, res) => {
  const targetId = req.params.id;
  const { currentUserId } = req.body;

  if (!currentUserId || targetId === currentUserId) {
    return res.status(400).json({ message: "Invalid action parameters" });
  }

  const db = readDB();
  const targetUser = db.users.find(u => u.id === targetId);
  const currentUser = db.users.find(u => u.id === currentUserId);

  if (!targetUser || !currentUser) {
    return res.status(404).json({ message: "User not found" });
  }

  const isFollowing = currentUser.following.includes(targetId);

  if (isFollowing) {
    // Unfollow
    currentUser.following = currentUser.following.filter(id => id !== targetId);
    targetUser.followers = targetUser.followers.filter(id => id !== currentUserId);
  } else {
    // Follow
    currentUser.following.push(targetId);
    targetUser.followers.push(currentUserId);
  }

  writeDB(db);

  res.json({
    following: !isFollowing,
    followersCount: targetUser.followers.length,
    followingCount: currentUser.following.length
  });
});

// 5. Get Feed Posts
app.get('/api/posts', (req, res) => {
  const db = readDB();
  // Sort posts newest first
  const sorted = [...db.posts].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  res.json(sorted);
});

// 6. Create New Post
app.post('/api/posts', (req, res) => {
  const { userId, caption, image } = req.body;
  if (!userId) {
    return res.status(400).json({ message: "User ID is required" });
  }

  const db = readDB();
  const user = db.users.find(u => u.id === userId);
  if (!user) {
    return res.status(404).json({ message: "User node not found" });
  }

  const newPost = {
    id: "p" + Date.now().toString(),
    userId,
    username: user.username,
    avatar: user.avatar,
    caption: caption || "",
    image: image || "",
    likes: [],
    comments: [],
    createdAt: new Date().toISOString()
  };

  db.posts.push(newPost);
  writeDB(db);

  res.status(201).json(newPost);
});

// 7. Like / Unlike Post
app.post('/api/posts/:id/like', (req, res) => {
  const postId = req.params.id;
  const { userId } = req.body;

  if (!userId) {
    return res.status(400).json({ message: "User ID is required" });
  }

  const db = readDB();
  const post = db.posts.find(p => p.id === postId);
  if (!post) {
    return res.status(404).json({ message: "Post not found" });
  }

  const liked = post.likes.includes(userId);
  if (liked) {
    // Unlike
    post.likes = post.likes.filter(id => id !== userId);
  } else {
    // Like
    post.likes.push(userId);
  }

  writeDB(db);
  res.json({ likes: post.likes, liked: !liked });
});

// 8. Comment on Post
app.post('/api/posts/:id/comments', (req, res) => {
  const postId = req.params.id;
  const { userId, text } = req.body;

  if (!userId || !text) {
    return res.status(400).json({ message: "User ID and comment text are required" });
  }

  const db = readDB();
  const post = db.posts.find(p => p.id === postId);
  const user = db.users.find(u => u.id === userId);

  if (!post || !user) {
    return res.status(404).json({ message: "Post or User not found" });
  }

  const newComment = {
    id: "c" + Date.now().toString(),
    userId,
    username: user.username,
    avatar: user.avatar,
    text,
    createdAt: new Date().toISOString()
  };

  post.comments.push(newComment);
  writeDB(db);

  res.status(201).json(newComment);
});

const PORT = 5002;
app.listen(PORT, () => {
  console.log(`Mini-Social Server running on port ${PORT}`);
});
