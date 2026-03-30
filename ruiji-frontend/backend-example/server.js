const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors({
  origin: 'http://localhost:4000', // Your frontend URL
  credentials: true
}));
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// In-memory storage (replace with database in production)
let portalPages = [
  {
    id: '1',
    name: 'Welcome Page',
    slug: 'welcome',
    content: '<h1>Welcome to Our Network</h1><p>Please accept the terms and conditions to continue browsing.</p><button>I Accept</button>',
    template: 'default',
    published: true,
    publishedAt: new Date().toISOString(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: '2',
    name: 'Terms & Conditions',
    slug: 'terms',
    content: '<h1>Terms & Conditions</h1><p>By using this network, you agree to:</p><ul><li>Use the network responsibly</li><li>Not engage in illegal activities</li><li>Respect other users</li></ul>',
    template: 'modern',
    published: false,
    publishedAt: null,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }
];

// Health check endpoint
app.get('/', (req, res) => {
  res.json({ 
    status: 'ok', 
    message: 'Portal Pages Backend is running',
    timestamp: new Date().toISOString()
  });
});

// ==================== Portal Pages Endpoints ====================

// GET /api/portal/pages - List all pages
app.get('/api/portal/pages', (req, res) => {
  console.log('📋 GET /api/portal/pages');
  console.log('Returning', portalPages.length, 'pages');
  res.json(portalPages);
});

// POST /api/portal/pages - Create new page
app.post('/api/portal/pages', (req, res) => {
  const { name, slug, content, template } = req.body;
  
  console.log('📝 POST /api/portal/pages');
  console.log('Received:', { name, slug, content: content.substring(0, 50) + '...', template });
  
  // Validate required fields
  if (!name || !slug || !content) {
    console.log('❌ Validation failed: Missing required fields');
    return res.status(400).json({ 
      error: 'Name, slug, and content are required' 
    });
  }
  
  // Check if slug already exists
  const existingPage = portalPages.find(p => p.slug === slug);
  if (existingPage) {
    console.log('❌ Slug already exists:', slug);
    return res.status(409).json({ 
      error: 'A page with this slug already exists' 
    });
  }
  
  // Create new page
  const newPage = {
    id: Date.now().toString(),
    name,
    slug,
    content,
    template: template || 'default',
    published: false,
    publishedAt: null,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  
  portalPages.push(newPage);
  console.log('✅ Created new page:', newPage.id);
  res.status(201).json(newPage);
});

// PUT /api/portal/pages/:id - Update existing page
app.put('/api/portal/pages/:id', (req, res) => {
  const { id } = req.params;
  const { name, slug, content, template } = req.body;
  
  console.log('✏️ PUT /api/portal/pages/' + id);
  console.log('Received:', { name, slug, content: content?.substring(0, 50) + '...', template });
  
  // Find page
  const pageIndex = portalPages.findIndex(p => p.id === id);
  if (pageIndex === -1) {
    console.log('❌ Page not found:', id);
    return res.status(404).json({ error: 'Page not found' });
  }
  
  // Update page
  const currentPage = portalPages[pageIndex];
  portalPages[pageIndex] = {
    ...currentPage,
    name: name || currentPage.name,
    slug: slug || currentPage.slug,
    content: content || currentPage.content,
    template: template !== undefined ? template : currentPage.template,
    updatedAt: new Date().toISOString()
  };
  
  console.log('✅ Updated page:', id);
  res.json(portalPages[pageIndex]);
});

// PATCH /api/portal/pages/:id/publish - Toggle publish status
app.patch('/api/portal/pages/:id/publish', (req, res) => {
  const { id } = req.params;
  
  console.log('📢 PATCH /api/portal/pages/' + id + '/publish');
  
  // Find page
  const pageIndex = portalPages.findIndex(p => p.id === id);
  if (pageIndex === -1) {
    console.log('❌ Page not found:', id);
    return res.status(404).json({ error: 'Page not found' });
  }
  
  // Toggle publish status
  portalPages[pageIndex].published = !portalPages[pageIndex].published;
  portalPages[pageIndex].publishedAt = portalPages[pageIndex].published 
    ? new Date().toISOString() 
    : null;
  portalPages[pageIndex].updatedAt = new Date().toISOString();
  
  const newStatus = portalPages[pageIndex].published ? 'Published' : 'Unpublished';
  console.log('✅', newStatus, 'page:', id);
  res.json(portalPages[pageIndex]);
});

// DELETE /api/portal/pages/:id - Delete page
app.delete('/api/portal/pages/:id', (req, res) => {
  const { id } = req.params;
  
  console.log('🗑️ DELETE /api/portal/pages/' + id);
  
  // Find page
  const pageIndex = portalPages.findIndex(p => p.id === id);
  if (pageIndex === -1) {
    console.log('❌ Page not found:', id);
    return res.status(404).json({ error: 'Page not found' });
  }
  
  // Remove page
  portalPages.splice(pageIndex, 1);
  console.log('✅ Deleted page:', id);
  res.status(204).send();
});

// ==================== Start Server ====================

app.listen(PORT, () => {
  console.log('\n========================================');
  console.log('🚀 Portal Pages Backend Started!');
  console.log('📡 Server: http://localhost:' + PORT);
  console.log('🔌 API: http://localhost:' + PORT + '/api/portal/pages');
  console.log('✅ CORS enabled for: http://localhost:4000');
  console.log('========================================\n');
  console.log('Ready to accept requests from frontend...\n');
});
