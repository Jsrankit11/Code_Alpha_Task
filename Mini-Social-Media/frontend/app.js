const API_URL = 'http://localhost:5002';
let currentUser = null;
let activeCommentPostId = null;

// On load checks
window.addEventListener('DOMContentLoaded', () => {
  const storedUser = localStorage.getItem('currentUser');
  if (storedUser) {
    currentUser = JSON.parse(storedUser);
    showDashboard();
  } else {
    showAuth();
  }
});

// Auth tab toggles
window.switchAuthTab = (tab) => {
  const loginForm = document.getElementById('login-form');
  const regForm = document.getElementById('register-form');
  const tabLogin = document.getElementById('tab-login');
  const tabReg = document.getElementById('tab-register');

  if (tab === 'login') {
    loginForm.classList.remove('hidden');
    regForm.classList.add('hidden');
    tabLogin.classList.add('active');
    tabReg.classList.remove('active');
  } else {
    loginForm.classList.add('hidden');
    regForm.classList.remove('hidden');
    tabLogin.classList.remove('active');
    tabReg.classList.add('active');
  }
};

// Handle User Register
window.handleRegister = async (e) => {
  e.preventDefault();
  const username = document.getElementById('reg-username').value;
  const email = document.getElementById('reg-email').value;
  const password = document.getElementById('reg-password').value;
  const bio = document.getElementById('reg-bio').value;
  const avatar = document.getElementById('reg-avatar').value;

  try {
    const res = await fetch(`${API_URL}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, email, password, bio, avatar })
    });
    const data = await res.json();
    if (!res.ok) {
      alert(data.message || 'Register failed');
      return;
    }

    currentUser = data;
    localStorage.setItem('currentUser', JSON.stringify(data));
    showDashboard();
  } catch (err) {
    alert('Failed to connect to backend server.');
  }
};

// Handle User Login
window.handleLogin = async (e) => {
  e.preventDefault();
  const usernameOrEmail = document.getElementById('login-username').value;
  const password = document.getElementById('login-password').value;

  try {
    const res = await fetch(`${API_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ usernameOrEmail, password })
    });
    const data = await res.json();
    if (!res.ok) {
      alert(data.message || 'Login failed');
      return;
    }

    currentUser = data;
    localStorage.setItem('currentUser', JSON.stringify(data));
    showDashboard();
  } catch (err) {
    alert('Failed to connect to backend server.');
  }
};

// Handle User Logout
window.logout = () => {
  currentUser = null;
  localStorage.removeItem('currentUser');
  showAuth();
};

// Switch view panels
function showDashboard() {
  document.getElementById('auth-section').classList.add('hidden');
  document.getElementById('content-hub').classList.remove('hidden');
  
  // Render header info
  const headerArea = document.getElementById('header-user-status');
  headerArea.innerHTML = `
    <img src="${currentUser.avatar}" alt="${currentUser.username}" class="status-avatar" onclick="viewProfile('${currentUser.id}')">
    <span class="username-header">@${currentUser.username}</span>
    <button class="btn btn-secondary btn-sm" onclick="logout()">Logout</button>
  `;

  loadMyProfileBrief();
  loadFeed();
  loadDirectory();
}

function showAuth() {
  document.getElementById('auth-section').classList.remove('hidden');
  document.getElementById('content-hub').classList.add('hidden');
  document.getElementById('header-user-status').innerHTML = '';
}

// 1. Load my profile summary left sidebar
async function loadMyProfileBrief() {
  try {
    const res = await fetch(`${API_URL}/api/users/${currentUser.id}`);
    const data = await res.json();
    
    // Update local profile properties
    currentUser.followers = data.profile.followers;
    currentUser.following = data.profile.following;
    localStorage.setItem('currentUser', JSON.stringify(currentUser));

    const briefBox = document.getElementById('my-profile-brief');
    briefBox.innerHTML = `
      <img src="${data.profile.avatar}" alt="My Avatar" class="avatar-lg cursor-pointer" onclick="viewProfile('${data.profile.id}')">
      <h3>@${data.profile.username}</h3>
      <p class="bio">${data.profile.bio || 'Zero digital signature written.'}</p>
      
      <div class="profile-stats-row">
        <div class="stat-item">
          <span class="stat-val">${data.posts.length}</span>
          <span class="stat-lbl">Posts</span>
        </div>
        <div class="stat-item">
          <span class="stat-val">${data.profile.followers.length}</span>
          <span class="stat-lbl">Followers</span>
        </div>
        <div class="stat-item">
          <span class="stat-val">${data.profile.following.length}</span>
          <span class="stat-lbl">Following</span>
        </div>
      </div>
    `;
  } catch (err) {
    console.error(err);
  }
}

// 2. Load Feed Posts
async function loadFeed() {
  try {
    const res = await fetch(`${API_URL}/api/posts`);
    const posts = await res.json();
    const feedBox = document.getElementById('feed-list');
    feedBox.innerHTML = '';

    posts.forEach((post) => {
      const card = document.createElement('div');
      card.className = 'card post-card';
      
      const hasLiked = post.likes.includes(currentUser.id);
      
      card.innerHTML = `
        <div class="post-header">
          <div class="post-user" onclick="viewProfile('${post.userId}')">
            <img src="${post.avatar}" alt="${post.username}">
            <div class="post-user-info">
              <p>@${post.username}</p>
              <span>${new Date(post.createdAt).toLocaleDateString()}</span>
            </div>
          </div>
        </div>
        
        <p class="post-caption">${post.caption}</p>
        
        ${post.image ? `
          <div class="post-image-container">
            <img src="${post.image}" alt="Post Image">
          </div>
        ` : ''}
        
        <div class="post-actions">
          <button class="action-btn ${hasLiked ? 'liked' : ''}" onclick="handleLikePost('${post.id}')">
            <span>❤️</span>
            <span id="likes-count-${post.id}">${post.likes.length}</span>
          </button>
          
          <button class="action-btn" onclick="openComments('${post.id}')">
            <span>💬</span>
            <span>${post.comments.length}</span>
          </button>
        </div>
      `;
      feedBox.appendChild(card);
    });
  } catch (err) {
    console.error(err);
  }
}

// 3. Create post
window.handleCreatePost = async (e) => {
  e.preventDefault();
  const caption = document.getElementById('post-caption').value;
  const image = document.getElementById('post-image').value;

  try {
    const res = await fetch(`${API_URL}/api/posts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: currentUser.id, caption, image })
    });
    if (res.ok) {
      document.getElementById('post-caption').value = '';
      document.getElementById('post-image').value = '';
      loadFeed();
      loadMyProfileBrief();
    }
  } catch (err) {
    console.error(err);
  }
};

// 4. Like / Unlike Post
window.handleLikePost = async (postId) => {
  try {
    const res = await fetch(`${API_URL}/api/posts/${postId}/like`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: currentUser.id })
    });
    const data = await res.json();
    if (res.ok) {
      loadFeed();
    }
  } catch (err) {
    console.error(err);
  }
};

// 5. Open Comments dialog
window.openComments = async (postId) => {
  activeCommentPostId = postId;
  const modal = document.getElementById('comments-modal');
  modal.classList.remove('hidden');
  
  await refreshComments();
};

async function refreshComments() {
  if (!activeCommentPostId) return;
  try {
    const res = await fetch(`${API_URL}/api/posts`);
    const posts = await res.json();
    const post = posts.find(p => p.id === activeCommentPostId);
    
    const commentsList = document.getElementById('comments-list');
    commentsList.innerHTML = '';

    if (post && post.comments.length > 0) {
      post.comments.forEach((c) => {
        const row = document.createElement('div');
        row.className = 'comment-row';
        row.innerHTML = `
          <img src="${c.avatar}" alt="${c.username}">
          <div class="comment-content">
            <p class="comment-user-name" onclick="viewProfile('${c.userId}')">@${c.username}</p>
            <p>${c.text}</p>
          </div>
        `;
        commentsList.appendChild(row);
      });
    } else {
      commentsList.innerHTML = '<p class="text-muted text-center text-xs py-4">No comments inside this thread.</p>';
    }
  } catch (err) {
    console.error(err);
  }
}

window.handleCommentSubmit = async (e) => {
  e.preventDefault();
  const input = document.getElementById('comment-text');
  const text = input.value;
  if (!text.trim() || !activeCommentPostId) return;

  try {
    const res = await fetch(`${API_URL}/api/posts/${activeCommentPostId}/comments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: currentUser.id, text })
    });
    if (res.ok) {
      input.value = '';
      await refreshComments();
      loadFeed();
    }
  } catch (err) {
    console.error(err);
  }
};

// 6. User Directory list (Right sidebar)
async function loadDirectory() {
  try {
    const res = await fetch(`${API_URL}/api/posts`); // We read users list from all posts authors or database users
    // For this version we can fetch user profile list. Let's make an api call or fetch from profiles
    // Let's get Alice and Bob profiles directly from database file since they are seeded.
    // In our server we can query users. Since we don't have a separate search user endpoint for vanilla,
    // let's fetch `/api/users/1` and `/api/users/2` to list them or mock list.
    // Better, we can just load the directory based on the user records we know or query our posts
    const postsRes = await fetch(`${API_URL}/api/posts`);
    const posts = await postsRes.json();
    
    // Extract distinct users
    const usersMap = new Map();
    posts.forEach(p => {
      if (p.userId !== currentUser.id) {
        usersMap.set(p.userId, { id: p.userId, username: p.username, avatar: p.avatar });
      }
    });

    // Make sure bob/alice are always included
    const seeded = [
      { id: "1", username: "alice_codes", avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150" },
      { id: "2", username: "bob_builds", avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150" }
    ];
    seeded.forEach(s => {
      if (s.id !== currentUser.id) {
        usersMap.set(s.id, s);
      }
    });

    const listContainer = document.getElementById('users-directory');
    listContainer.innerHTML = '';

    for (const usr of usersMap.values()) {
      const row = document.createElement('div');
      row.className = 'directory-user-row';
      
      const isFollowing = currentUser.following.includes(usr.id);

      row.innerHTML = `
        <div class="dir-user-info" onclick="viewProfile('${usr.id}')">
          <img src="${usr.avatar}" alt="${usr.username}">
          <span>@${usr.username}</span>
        </div>
        <button class="btn btn-secondary btn-sm" onclick="handleFollowDirect(event, '${usr.id}', this)">
          ${isFollowing ? 'Following' : 'Connect'}
        </button>
      `;
      listContainer.appendChild(row);
    }
  } catch (err) {
    console.error(err);
  }
}

window.handleFollowDirect = async (e, targetId, btn) => {
  e.stopPropagation();
  try {
    const res = await fetch(`${API_URL}/api/users/${targetId}/follow`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ currentUserId: currentUser.id })
    });
    const data = await res.json();
    if (res.ok) {
      if (data.following) {
        btn.innerText = 'Following';
      } else {
        btn.innerText = 'Connect';
      }
      loadMyProfileBrief();
      loadDirectory();
    }
  } catch (err) {
    console.error(err);
  }
};

// 7. View user profiles in modal
window.viewProfile = async (userId) => {
  const modal = document.getElementById('profile-modal');
  modal.classList.remove('hidden');
  
  const body = document.getElementById('modal-profile-body');
  body.innerHTML = '<div class="text-center py-6"><div class="loader-circle">Syncing node...</div></div>';

  try {
    const res = await fetch(`${API_URL}/api/users/${userId}`);
    const data = await res.json();
    
    const isOwn = userId === currentUser.id;
    const isFollowing = currentUser.following.includes(userId);

    body.innerHTML = `
      <div class="profile-brief-body" style="margin-top: 0">
        <img src="${data.profile.avatar}" alt="Avatar" class="avatar-lg">
        <h3>@${data.profile.username}</h3>
        <p class="bio">${data.profile.bio || 'Zero bio footprints.'}</p>
        
        <div class="profile-stats-row">
          <div class="stat-item">
            <span class="stat-val">${data.posts.length}</span>
            <span class="stat-lbl">Posts</span>
          </div>
          <div class="stat-item">
            <span class="stat-val">${data.profile.followers.length}</span>
            <span class="stat-lbl">Followers</span>
          </div>
          <div class="stat-item">
            <span class="stat-val">${data.profile.following.length}</span>
            <span class="stat-lbl">Following</span>
          </div>
        </div>

        ${!isOwn ? `
          <button class="btn btn-primary btn-sm mt-4 w-full" onclick="handleFollowInModal(this, '${data.profile.id}')">
            ${isFollowing ? 'Disconnect Link' : 'Establish Connect'}
          </button>
        ` : ''}
      </div>

      <div class="user-posts-section mt-6">
        <h4 class="text-xs font-bold uppercase tracking-wider text-slate-500 mb-4">Post Entries</h4>
        <div class="space-y-4">
          ${data.posts.length === 0 ? '<p class="text-muted text-center text-xs">No posts published by this node.</p>' : ''}
          ${data.posts.map(p => `
            <div class="card" style="padding: 1rem; border-color: rgba(255,255,255,0.03)">
              <p class="text-xs text-slate-400 mb-2">${new Date(p.createdAt).toLocaleDateString()}</p>
              <p class="text-xs text-white">${p.caption}</p>
              ${p.image ? `<img src="${p.image}" class="mt-2 rounded-lg object-cover w-full max-h-32" />` : ''}
            </div>
          `).join('')}
        </div>
      </div>
    `;
  } catch (err) {
    body.innerHTML = '<p class="text-center text-red-500">Failed to load profile.</p>';
  }
};

window.handleFollowInModal = async (btn, targetId) => {
  try {
    const res = await fetch(`${API_URL}/api/users/${targetId}/follow`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ currentUserId: currentUser.id })
    });
    const data = await res.json();
    if (res.ok) {
      btn.innerText = data.following ? 'Disconnect Link' : 'Establish Connect';
      loadMyProfileBrief();
      loadDirectory();
      
      // Refresh modal stats
      const stats = btn.previousElementSibling;
      const followersVal = stats.children[1].firstElementChild;
      followersVal.innerText = data.followersCount;
    }
  } catch (err) {
    console.error(err);
  }
};

// 8. Modal closer
window.closeModal = (modalId) => {
  document.getElementById(modalId).classList.add('hidden');
  if (modalId === 'comments-modal') {
    activeCommentPostId = null;
  }
};
