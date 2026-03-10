const express = require('express');
const fs = require('fs');
const app = express();
const PORT = 3000;
const FILE_PATH = './posts.json';

// Middleware to parse JSON bodies
// app.use(express.json());
app.use(express.json())

 // Helper function to read posts from the JSON file

const readPosts = () => {
    try {
        const data = fs.readFileSync(FILE_PATH, 'utf8');
        return JSON.parse(data);
    } catch (err) {
        return [];
    }
};

/**
 * Helper function to write posts to the JSON file
 */
const writePosts = (posts) => {
    fs.writeFileSync(FILE_PATH, JSON.stringify(posts, null, 2));
};

// --- CRUD OPERATIONS ---

// 1. GET ALL POSTS
app.get('/posts', (req, res) => {
    const posts = readPosts();
    res.status(200).json(posts);
});

// 2. GET SINGLE POST BY ID
app.get('/posts/:id', (req, res) => {
    const posts = readPosts();
    const post = posts.find(p => p.id === parseInt(req.params.id));
    
    if (!post) {
        return res.status(404).json({ message: "Post not found" });
    }
    res.status(200).json(post);
});

// 3. POST - CREATE A NEW POST
app.post('/posts', (req, res) => {
    const posts = readPosts();
    const newPost = {
        id: posts.length > 0 ? posts[posts.length - 1].id + 1 : 1,
        title: req.body.title,
        content: req.body.content
    };

    posts.push(newPost);
    writePosts(posts);
    res.status(201).json(newPost);
});

// 4. PUT - UPDATE AN EXISTING POST
app.put('/posts/:id', (req, res) => {
    const posts = readPosts();
    const index = posts.findIndex(p => p.id === parseInt(req.params.id));

    if (index === -1) {
        return res.status(404).json({ message: "Post not found" });
    }

    // Update fields while keeping the same ID
    posts[index] = { 
        ...posts[index], 
        title: req.body.title || posts[index].title,
        content: req.body.content || posts[index].content 
    };

    writePosts(posts);
    res.status(200).json(posts[index]);
});

// 5. DELETE - REMOVE A POST
app.delete('/posts/:id', (req, res) => {
    let posts = readPosts();
    const initialLength = posts.length;
    
    posts = posts.filter(p => p.id !== parseInt(req.params.id));

    if (posts.length === initialLength) {
        return res.status(404).json({ message: "Post not found" });
    }

    writePosts(posts);
    res.status(200).json({ message: "Post deleted successfully" });
});

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});