import { useState, useEffect } from 'react'

import './App.css'

function App() {
  const [token, setToken] = useState(localStorage.getItem('token') || '')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const[ posts, setPosts] = useState([])
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [published, setPublished] = useState(false)

  const handleCreatePost = (e) => {
    e.preventDefault()
    fetch('http://localhost:3000/posts', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ title, content, published })
    })
    .then(response => response.json())
    .then(newPost => {
      setPosts(prevPosts => [newPost, ...prevPosts])
      setTitle('')
      setContent('')
      setPublished(false)
    })
  }

  useEffect(() => {
    if (token) {
      fetch('http://localhost:3000/posts/all', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })
      .then(response => response.json())
      .then(data => setPosts(data))
    }
  }, [token])

  function handleLogin(e) {
    e.preventDefault()
    fetch('http://localhost:3000/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ username, password })
    })
    .then(response => response.json())
    .then(data => {
      if (data.token) {
        setToken(data.token)
        localStorage.setItem('token', data.token)
      } else {
        alert('Login failed')
      }
    })
  }

  const togglePublish = (post) => {
    fetch(`http://localhost:3000/posts/${post.id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ published: !post.published })
    })
    .then(response => response.json())
    .then(updatedPost => {
      setPosts(prevPosts => prevPosts.map(p => p.id === updatedPost.id ? updatedPost : p))
    })
  }
  function deletePost(postId) {
    fetch(`http://localhost:3000/posts/${postId}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    })
    .then(response => response.json())
    .then(() => {
      setPosts(prevPosts => prevPosts.filter(p => p.id !== postId))
    })
  }
  function deleteComment(postId, commentId) {
    fetch(`http://localhost:3000/posts/${postId}/comments/${commentId}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    })
    .then(response => response.json())
    .then(() => {
      setPosts(prevPosts => prevPosts.map(post => {
        if (post.id === postId) {
          return {
            ...post,
            comments: post.comments.filter(comment => comment.id !== commentId)
          }
        }
        return post
      }))
    })
  }

    return (
    <div className="container">
      {!token ? (
        // 1. Show Login Form when not logged in
        <form onSubmit={handleLogin}>
          <h1>Admin Login</h1>
          <input
            type="text"
            placeholder="Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <button type="submit">Log In</button>
        </form>
      ) : (
        // 2. Show Dashboard when logged in
        <div>
          <h1>Admin Dashboard</h1>
          <button
            onClick={() => {
              localStorage.removeItem('token');
              setToken('');
            }}
          >
            Logout
          </button>
          <form onSubmit={handleCreatePost}>
            <h2>Create New Post</h2>
            <input
              type="text"
              placeholder="Title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
            <textarea
              placeholder="Content"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              required
            ></textarea>
            <label>
              <input
                type="checkbox"
                checked={published}
                onChange={(e) => setPublished(e.target.checked)}
              />
              Published
            </label>
            <button type="submit">Create Post</button>
          </form>
          <div className="admin-posts">
            {posts.map((post) => (
              <article key={post.id} className="post-card">
                <h2>{post.title}</h2>
                <small>{new Date(post.createdAt).toLocaleDateString()}</small>
                <p>{post.content}</p>
                <p>Status: {post.published ? 'Published' : 'Draft'}</p>
                <button onClick={() => togglePublish(post)}>
                  {post.published ? 'Unpublish' : 'Publish'}
                </button>
                <button onClick={() => deletePost(post.id)}>
                  Delete
                </button>
                {post.comments && post.comments.length > 0 && (
                  <div className="comments-section">
                    <h3>Comments</h3>
                    {post.comments.map((comment) => (
                      <div key={comment.id} className="comment">
                        <strong>{comment.username}</strong>
                        <p>{comment.text}</p>
                        <button onClick={() => deleteComment(post.id, comment.id)}>
                          Delete Comment
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </article>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
      

export default App
