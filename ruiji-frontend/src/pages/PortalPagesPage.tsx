import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { useToast } from '@/hooks/use-toast';
import { portalApi } from '@/api/portalApi';
import { PortalPage } from '@/types';
import { 
  Plus, 
  Edit, 
  Trash2, 
  Eye, 
  EyeOff, 
  FileText, 
  Loader2,
  Palette,
  Layout,
  Type,
  Image,
  Monitor,
  Smartphone,
  Tablet,
  Check,
  Sparkles,
  Download
} from 'lucide-react';

export default function PortalPagesPage() {
  const [pages, setPages] = useState<PortalPage[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingPage, setEditingPage] = useState<PortalPage | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    content: '',
    template: '',
    primaryColor: '#3b82f6',
    secondaryColor: '#8b5cf6',
    backgroundColor: '#ffffff',
    textColor: '#1f2937',
    layout: 'centered',
    showLogo: true,
    logoUrl: '',
    fontFamily: 'system-ui',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();
  const navigate = useNavigate();

  // Helper to map backend response to frontend format
  const mapBackendPageToFrontend = (backendPage: any): PortalPage => {
    return {
      id: backendPage._id || backendPage.id,
      name: backendPage.title || backendPage.name,
      slug: backendPage.slug,
      content: backendPage.content,
      template: backendPage.metadata?.template || undefined,
      published: backendPage.isPublic || backendPage.published || false,
      publishedAt: backendPage.publishedAt,
      createdAt: backendPage.createdAt,
      updatedAt: backendPage.updatedAt,
      metadata: backendPage.metadata || {},
    } as PortalPage;
  };

  // Mock data for testing without backend
  const MOCK_PAGES: PortalPage[] = [
    {
      id: '1',
      name: 'Welcome Page',
      slug: 'welcome',
      content: '<h1>Welcome to Our Network</h1><p>Please accept the terms and conditions to continue.</p>',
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
      content: '<h1>Terms & Conditions</h1><p>By using this network, you agree to...</p>',
      template: 'modern',
      published: false,
      publishedAt: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
  ];

  useEffect(() => {
    fetchPages();
  }, []);

  const fetchPages = async () => {
    try {
      setLoading(true);
      
      // Check if we should use mock data
      const useMock = false;
      
      if (useMock) {
        console.log('🎭 Using MOCK data for testing');
        await new Promise(resolve => setTimeout(resolve, 500)); // Simulate network delay
        setPages(MOCK_PAGES);
        return;
      }
      
      // Real API call
      console.log('📡 Fetching from real API...');
      const data = await portalApi.listPages({ page: 1, limit: 100 });
      console.log('Fetched pages:', data);
      
      // Map backend format to frontend format
      const mappedPages = data.map(page => mapBackendPageToFrontend(page));
      
      // Ensure data is always an array
      setPages(Array.isArray(mappedPages) ? mappedPages : []);
    } catch (error: any) {
      console.error('Error fetching pages:', error);
      
      // If network error and no pages loaded yet, suggest using mock data
      if (error.code === 'ERR_NETWORK' && pages.length === 0) {
        console.warn('⚠️ Backend not available. To test UI, add VITE_USE_MOCK_DATA=true to your .env file');
      }
      
      toast({
        title: 'Error',
        description: error.message || 'Failed to fetch portal pages',
        variant: 'destructive',
      });
      setPages([]);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenDialog = (page?: PortalPage) => {
    if (page) {
      setEditingPage(page);
      setFormData({
        name: page.name,
        slug: page.slug,
        content: page.content,
        template: page.template || '',
        primaryColor: page.metadata?.primaryColor || '#3b82f6',
        secondaryColor: page.metadata?.secondaryColor || '#8b5cf6',
        backgroundColor: page.metadata?.backgroundColor || '#ffffff',
        textColor: page.metadata?.textColor || '#1f2937',
        layout: page.metadata?.layout || 'centered',
        showLogo: page.metadata?.showLogo ?? true,
        logoUrl: page.metadata?.logoUrl || '',
        fontFamily: page.metadata?.fontFamily || 'system-ui',
      });
    } else {
      setEditingPage(null);
      setFormData({
        name: '',
        slug: '',
        content: '',
        template: '',
        primaryColor: '#3b82f6',
        secondaryColor: '#8b5cf6',
        backgroundColor: '#ffffff',
        textColor: '#1f2937',
        layout: 'centered',
        showLogo: true,
        logoUrl: '',
        fontFamily: 'system-ui',
      });
    }
    setDialogOpen(true);
  };

  const handleSubmit = async () => {
    console.log('🔘 Button clicked!');
    
    // Validation
    if (!formData.name.trim()) {
      console.log('❌ Validation failed: name is empty');
      toast({
        title: 'Validation Error',
        description: 'Page name is required',
        variant: 'destructive',
      });
      return;
    }
    if (!formData.slug.trim()) {
      console.log('❌ Validation failed: slug is empty');
      toast({
        title: 'Validation Error',
        description: 'URL slug is required',
        variant: 'destructive',
      });
      return;
    }
    
    // Check if slug already exists (for new pages)
    const slugExists = pages.some(page => 
      page.slug === formData.slug && page.id !== editingPage?.id
    );
    if (slugExists) {
      console.log('❌ Validation failed: slug already exists');
      toast({
        title: 'Validation Error',
        description: `A page with slug "${formData.slug}" already exists. Please choose a different one.`,
        variant: 'destructive',
      });
      return;
    }
    
    if (!formData.content.trim()) {
      console.log('❌ Validation failed: content is empty');
      toast({
        title: 'Validation Error',
        description: 'Page content is required',
        variant: 'destructive',
      });
      return;
    }

    console.log('✅ Validation passed, submitting...');
    setIsSubmitting(true);
    
    try {
      const metadata = {
        template: formData.template || undefined,
        primaryColor: formData.primaryColor,
        secondaryColor: formData.secondaryColor,
        backgroundColor: formData.backgroundColor,
        textColor: formData.textColor,
        layout: formData.layout,
        showLogo: formData.showLogo,
        logoUrl: formData.logoUrl || undefined,
        fontFamily: formData.fontFamily,
      };
      
      console.log('📤 Sending data:', { title: formData.name, slug: formData.slug, metadata });

      if (editingPage) {
        console.log('📝 Updating page:', editingPage.id);
        await portalApi.updatePage(editingPage.id, {
          title: formData.name,
          slug: formData.slug,
          content: formData.content,
          metadata
        });
        toast({
          title: 'Success',
          description: 'Page updated successfully',
        });
      } else {
        console.log('➕ Creating new page');
        await portalApi.createPage({
          title: formData.name,
          slug: formData.slug,
          content: formData.content,
          metadata
        });
        toast({
          title: 'Success',
          description: 'Page created successfully',
        });
      }
      console.log('✅ API call successful');
      setDialogOpen(false);
      fetchPages();
    } catch (error: any) {
      console.error('❌ Create/Update error:', error);
      
      let errorMessage = error.response?.data?.message || error.message || 'Failed to save page';
      
      // Handle specific error codes
      if (error.response?.status === 409) {
        errorMessage = 'A page with this URL slug already exists. Please choose a different slug.';
      } else if (error.response?.status === 401) {
        errorMessage = 'You are not authorized. Please log in again.';
      } else if (error.response?.status === 400) {
        errorMessage = error.response?.data?.message || 'Invalid data. Please check your inputs.';
      }
      
      toast({
        title: `Error (${error.response?.status || 'Unknown'})`,
        description: errorMessage,
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
      console.log('🏁 Submit finished');
    }
  };

  const handlePublishToggle = async (page: PortalPage) => {
    try {
      if (page.published) {
        // Unpublish the page - stay on current page
        await portalApi.unpublishPage(page.id);
        toast({
          title: 'Success',
          description: 'Page unpublished successfully',
        });
        fetchPages();
      } else {
        // Publish the page then navigate to detail page
        await portalApi.publishPage(page.id);
        toast({
          title: 'Success',
          description: 'Page published successfully',
        });
        fetchPages();
        navigate(`/portal/pages/${page.id}`);
      }
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to update page status',
        variant: 'destructive',
      });
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this page?')) return;
    
    try {
      await portalApi.deletePage(id);
      toast({
        title: 'Success',
        description: 'Page deleted successfully',
      });
      fetchPages();
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to delete page',
        variant: 'destructive',
      });
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 p-8 relative overflow-hidden">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-purple-300 dark:bg-purple-900/30 rounded-full mix-blend-multiply dark:mix-blend-screen filter blur-xl opacity-70 animate-blob" />
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-blue-300 dark:bg-blue-900/30 rounded-full mix-blend-multiply dark:mix-blend-screen filter blur-xl opacity-70 animate-blob animation-delay-2000" />
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-pink-300 dark:bg-pink-900/30 rounded-full mix-blend-multiply dark:mix-blend-screen filter blur-xl opacity-70 animate-blob animation-delay-4000" />
      </div>

      <div className="max-w-7xl mx-auto space-y-6 relative z-10">
        {/* Header with spectacular gradient and glassmorphism */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 p-10 shadow-2xl backdrop-blur-sm">
          <div className="absolute inset-0 bg-grid-white/10 [mask-image:linear-gradient(0deg,transparent,black)]" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(255,255,255,0.15),transparent_50%)]" />
          <div className="relative z-10 flex items-center justify-between">
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-white/20 backdrop-blur-sm rounded-2xl shadow-lg">
                  <FileText className="h-8 w-8 text-white" />
                </div>
                <h1 className="text-5xl font-extrabold text-white tracking-tight drop-shadow-lg">Portal Pages</h1>
              </div>
              <p className="text-blue-100 mt-2 text-xl font-light">Create and manage stunning captive portal pages</p>
              <div className="flex gap-2 mt-4">
                <Badge className="bg-white/20 backdrop-blur-sm text-white border-white/30 hover:bg-white/30 transition-all">
                  <Eye className="h-3 w-3 mr-1" />
                  {pages.filter(p => p.published).length} Published
                </Badge>
                <Badge className="bg-white/20 backdrop-blur-sm text-white border-white/30 hover:bg-white/30 transition-all">
                  <FileText className="h-3 w-3 mr-1" />
                  {pages.filter(p => !p.published).length} Drafts
                </Badge>
              </div>
            </div>
            <Button 
              onClick={() => handleOpenDialog()} 
              className="bg-white text-blue-600 hover:bg-blue-50 shadow-2xl transform hover:scale-105 transition-all duration-200 font-semibold px-8 py-6 text-lg rounded-2xl"
              size="lg"
            >
              <Plus className="h-6 w-6 mr-2" />
              Create New Page
            </Button>
          </div>
        </div>

        {/* Enhanced Stats Cards with gradients and icons */}
        {pages.length > 0 && (
          <div className="grid gap-6 md:grid-cols-3">
            <Card className="relative overflow-hidden border-l-4 border-l-blue-500 shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1 bg-gradient-to-br from-white to-blue-50 dark:from-gray-800 dark:to-gray-900">
              <div className="absolute top-0 right-0 p-4 opacity-10">
                <FileText className="h-32 w-32 text-blue-600" />
              </div>
              <CardHeader className="pb-3 relative z-10">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-500/10 rounded-lg">
                    <FileText className="h-6 w-6 text-blue-600" />
                  </div>
                  <CardTitle className="text-sm font-medium text-muted-foreground">Total Pages</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="relative z-10">
                <div className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-blue-400 bg-clip-text text-transparent">{pages.length}</div>
                <p className="text-xs text-muted-foreground mt-2 flex items-center gap-1">
                  <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                  All portal pages in system
                </p>
              </CardContent>
            </Card>
            
            <Card className="relative overflow-hidden border-l-4 border-l-green-500 shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1 bg-gradient-to-br from-white to-green-50 dark:from-gray-800 dark:to-gray-900">
              <div className="absolute top-0 right-0 p-4 opacity-10">
                <Eye className="h-32 w-32 text-green-600" />
              </div>
              <CardHeader className="pb-3 relative z-10">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-green-500/10 rounded-lg">
                    <Eye className="h-6 w-6 text-green-600" />
                  </div>
                  <CardTitle className="text-sm font-medium text-muted-foreground">Published</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="relative z-10">
                <div className="text-4xl font-bold bg-gradient-to-r from-green-600 to-green-400 bg-clip-text text-transparent">{pages.filter(p => p.published).length}</div>
                <p className="text-xs text-muted-foreground mt-2 flex items-center gap-1">
                  <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                  Live and accessible pages
                </p>
              </CardContent>
            </Card>
            
            <Card className="relative overflow-hidden border-l-4 border-l-orange-500 shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1 bg-gradient-to-br from-white to-orange-50 dark:from-gray-800 dark:to-gray-900">
              <div className="absolute top-0 right-0 p-4 opacity-10">
                <Edit className="h-32 w-32 text-orange-600" />
              </div>
              <CardHeader className="pb-3 relative z-10">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-orange-500/10 rounded-lg">
                    <Edit className="h-6 w-6 text-orange-600" />
                  </div>
                  <CardTitle className="text-sm font-medium text-muted-foreground">Drafts</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="relative z-10">
                <div className="text-4xl font-bold bg-gradient-to-r from-orange-600 to-orange-400 bg-clip-text text-transparent">{pages.filter(p => !p.published).length}</div>
                <p className="text-xs text-muted-foreground mt-2 flex items-center gap-1">
                  <span className="w-2 h-2 bg-orange-500 rounded-full"></span>
                  Work in progress pages
                </p>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Main Content Card with enhanced styling */}
        <Card className="shadow-2xl border border-gray-200 dark:border-gray-700 overflow-hidden bg-gradient-to-br from-white via-gray-50 to-blue-50 dark:from-gray-800 dark:via-gray-900 dark:to-gray-800">
          <CardHeader className="bg-gradient-to-r from-blue-500/10 via-indigo-500/10 to-purple-500/10 dark:from-blue-900/20 dark:via-indigo-900/20 dark:to-purple-900/20 border-b backdrop-blur-sm">
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-3 text-2xl font-bold">
                <div className="p-2.5 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl shadow-lg">
                  <FileText className="h-6 w-6 text-white" />
                </div>
                <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">Pages Management</span>
              </CardTitle>
              <Badge variant="outline" className="px-4 py-2 text-sm font-semibold bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm border-blue-200 dark:border-blue-800">
                {pages.length} Total {pages.length === 1 ? 'Page' : 'Pages'}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-gradient-to-r from-blue-50 via-indigo-50 to-purple-50 dark:from-gray-800 dark:via-gray-800 dark:to-gray-800 border-b-2 border-blue-200 dark:border-blue-800">
                    <TableHead className="font-bold text-blue-900 dark:text-blue-100">Name</TableHead>
                    <TableHead className="font-bold text-blue-900 dark:text-blue-100">URL Path</TableHead>
                    <TableHead className="font-bold text-blue-900 dark:text-blue-100">Template</TableHead>
                    <TableHead className="font-bold text-blue-900 dark:text-blue-100">Status</TableHead>
                    <TableHead className="font-bold text-blue-900 dark:text-blue-100">Published At</TableHead>
                    <TableHead className="font-bold text-blue-900 dark:text-blue-100 text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {pages.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-20">
                        <div className="flex flex-col items-center justify-center space-y-6">
                          <div className="relative">
                            <div className="absolute inset-0 bg-gradient-to-br from-blue-400 to-indigo-600 rounded-full blur-2xl opacity-20 animate-pulse"></div>
                            <div className="relative w-24 h-24 bg-gradient-to-br from-blue-100 to-indigo-100 dark:from-gray-800 dark:to-gray-700 rounded-full flex items-center justify-center shadow-2xl">
                              <FileText className="h-12 w-12 text-blue-600" />
                            </div>
                          </div>
                          <div className="space-y-2 text-center">
                            <h3 className="text-2xl font-bold text-gray-900 dark:text-gray-100">No portal pages yet</h3>
                            <p className="text-muted-foreground max-w-md">
                              Start by creating your first captive portal page. Customize it with HTML, CSS, and make it yours!
                            </p>
                          </div>
                          <Button 
                            onClick={() => handleOpenDialog()} 
                            className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-xl transform hover:scale-105 transition-all duration-200 px-8 py-6 text-lg font-semibold rounded-xl"
                          >
                            <Plus className="h-5 w-5 mr-2" />
                            Create Your First Page
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ) : (
                    pages.map((page, index) => (
                      <TableRow 
                        key={page.id} 
                        onClick={() => navigate(`/portal/pages/${page.id}`)}
                        className={`group cursor-pointer hover:bg-gradient-to-r hover:from-blue-50/50 hover:via-indigo-50/50 hover:to-purple-50/50 dark:hover:from-gray-800/50 dark:hover:via-gray-800/50 dark:hover:to-gray-800/50 transition-all duration-200 ${index % 2 === 0 ? 'bg-white/50 dark:bg-gray-900/50' : 'bg-gray-50/50 dark:bg-gray-800/50'}`}
                      >
                        <TableCell className="font-semibold text-lg text-gray-900 dark:text-gray-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                          <div className="flex items-center gap-3">
                            <div className="p-2 bg-gradient-to-br from-blue-100 to-indigo-100 dark:from-gray-800 dark:to-gray-700 rounded-lg opacity-0 group-hover:opacity-100 transition-all duration-200 transform translate-x-[-10px] group-hover:translate-x-0">
                              <FileText className="h-4 w-4 text-blue-600" />
                            </div>
                            {page.name}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="inline-flex items-center gap-2 bg-gradient-to-r from-blue-100 to-indigo-100 dark:from-blue-900/30 dark:to-indigo-900/30 px-4 py-2 rounded-lg font-mono text-sm text-blue-700 dark:text-blue-300 font-medium shadow-sm group-hover:shadow-md transition-all">
                            <span className="text-gray-400">/</span>
                            {page.slug}
                          </div>
                        </TableCell>
                        <TableCell>
                          {page.template ? (
                            <Badge variant="outline" className="bg-gradient-to-r from-purple-100 to-pink-100 dark:from-purple-900/30 dark:to-pink-900/30 text-purple-700 dark:text-purple-300 border-purple-300 dark:border-purple-700 px-3 py-1.5 font-medium shadow-sm">
                              <Edit className="h-3 w-3 mr-1.5" />
                              {page.template}
                            </Badge>
                          ) : (
                            <span className="text-muted-foreground text-sm italic flex items-center gap-2">
                              <span className="w-2 h-2 bg-gray-400 rounded-full"></span>
                              Default Template
                            </span>
                          )}
                        </TableCell>
                        <TableCell>
                          {page.published ? (
                            <Badge variant="default" className="gap-2 bg-gradient-to-r from-green-500 to-emerald-500 shadow-lg hover:shadow-xl transition-all transform hover:scale-105">
                              <Eye className="h-4 w-4" />
                              Published
                            </Badge>
                          ) : (
                            <Badge variant="secondary" className="gap-2 bg-gradient-to-r from-orange-400 to-amber-400 text-white shadow-lg hover:shadow-xl transition-all transform hover:scale-105">
                              <EyeOff className="h-4 w-4" />
                              Draft
                            </Badge>
                          )}
                        </TableCell>
                        <TableCell className="text-muted-foreground font-medium">
                          {page.publishedAt ? (
                            <div className="flex items-center gap-2">
                              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                              {new Date(page.publishedAt).toLocaleDateString('en-US', { 
                                year: 'numeric', 
                                month: 'short', 
                                day: 'numeric' 
                              })}
                            </div>
                          ) : (
                            <span className="text-gray-400 italic flex items-center gap-2">
                              <span className="w-2 h-2 bg-gray-400 rounded-full"></span>
                              Not published
                            </span>
                          )}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-all duration-200 transform translate-x-2 group-hover:translate-x-0" onClick={(e) => e.stopPropagation()}>
                            {/* View Asset Button - for asset pages */}
                            {page.slug?.startsWith('asset-') && (
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => {
                                  // Extract URL from page content or metadata
                                  try {
                                    const metadata = page.metadata || {};
                                    const content = page.content ? JSON.parse(page.content) : {};
                                    const url = metadata.fullUrl || metadata.url || content.fullUrl || content.url;
                                    if (url) {
                                      window.open(url, '_blank');
                                    } else {
                                      toast({
                                        title: 'Error',
                                        description: 'Could not find asset URL',
                                        variant: 'destructive',
                                      });
                                    }
                                  } catch (e) {
                                    toast({
                                      title: 'Error',
                                      description: 'Could not parse asset data',
                                      variant: 'destructive',
                                    });
                                  }
                                }}
                                className="text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50 transform hover:scale-110 transition-all"
                                title="View/Download Asset"
                              >
                                <Download className="h-4 w-4" />
                              </Button>
                            )}
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handlePublishToggle(page)}
                              className={`transform hover:scale-110 transition-all ${page.published ? "text-green-600 hover:text-green-700 hover:bg-green-50" : "text-blue-600 hover:text-blue-700 hover:bg-blue-50"}`}
                              title={page.published ? "Unpublish" : "Publish"}
                            >
                              {page.published ? (
                                <EyeOff className="h-4 w-4" />
                              ) : (
                                <Eye className="h-4 w-4" />
                              )}
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleOpenDialog(page)}
                              className="text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50 transform hover:scale-110 transition-all"
                              title="Edit"
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDelete(page.id)}
                              className="text-red-600 hover:text-red-700 hover:bg-red-50 transform hover:scale-110 transition-all"
                              title="Delete"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Create/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Palette className="h-5 w-5 text-blue-600" />
              {editingPage ? 'Edit Portal Page' : 'Create Portal Page'}
            </DialogTitle>
            <DialogDescription>
              {editingPage
                ? 'Update your portal page with custom styling options'
                : 'Create a new portal page with custom colors and layout'}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6 py-4">
            {/* Basic Info Section */}
            <div className="space-y-4">
              <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100 flex items-center gap-2">
                <Type className="h-4 w-4" />
                Basic Information
              </h3>
              <div className="grid gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="name">
                    Page Name <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g., Welcome Page"
                  />
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="slug">
                    URL Slug <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="slug"
                    value={formData.slug}
                    onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                    placeholder="e.g., welcome"
                  />
                  <p className="text-xs text-muted-foreground">
                    The page will be accessible at /{formData.slug || '[slug]'}
                  </p>
                </div>
              </div>
            </div>

            {/* Color Customization Section */}
            <div className="space-y-4">
              <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100 flex items-center gap-2">
                <Palette className="h-4 w-4" />
                Color Theme
              </h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="primaryColor" className="flex items-center gap-2">
                    <div 
                      className="w-4 h-4 rounded border"
                      style={{ backgroundColor: formData.primaryColor }}
                    />
                    Primary Color
                  </Label>
                  <div className="flex gap-2">
                    <Input
                      id="primaryColor"
                      type="color"
                      value={formData.primaryColor}
                      onChange={(e) => setFormData({ ...formData, primaryColor: e.target.value })}
                      className="w-12 h-10 p-1"
                    />
                    <Input
                      value={formData.primaryColor}
                      onChange={(e) => setFormData({ ...formData, primaryColor: e.target.value })}
                      placeholder="#3b82f6"
                      className="flex-1"
                    />
                  </div>
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="secondaryColor" className="flex items-center gap-2">
                    <div 
                      className="w-4 h-4 rounded border"
                      style={{ backgroundColor: formData.secondaryColor }}
                    />
                    Secondary Color
                  </Label>
                  <div className="flex gap-2">
                    <Input
                      id="secondaryColor"
                      type="color"
                      value={formData.secondaryColor}
                      onChange={(e) => setFormData({ ...formData, secondaryColor: e.target.value })}
                      className="w-12 h-10 p-1"
                    />
                    <Input
                      value={formData.secondaryColor}
                      onChange={(e) => setFormData({ ...formData, secondaryColor: e.target.value })}
                      placeholder="#8b5cf6"
                      className="flex-1"
                    />
                  </div>
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="backgroundColor" className="flex items-center gap-2">
                    <div 
                      className="w-4 h-4 rounded border"
                      style={{ backgroundColor: formData.backgroundColor }}
                    />
                    Background Color
                  </Label>
                  <div className="flex gap-2">
                    <Input
                      id="backgroundColor"
                      type="color"
                      value={formData.backgroundColor}
                      onChange={(e) => setFormData({ ...formData, backgroundColor: e.target.value })}
                      className="w-12 h-10 p-1"
                    />
                    <Input
                      value={formData.backgroundColor}
                      onChange={(e) => setFormData({ ...formData, backgroundColor: e.target.value })}
                      placeholder="#ffffff"
                      className="flex-1"
                    />
                  </div>
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="textColor" className="flex items-center gap-2">
                    <div 
                      className="w-4 h-4 rounded border"
                      style={{ backgroundColor: formData.textColor }}
                    />
                    Text Color
                  </Label>
                  <div className="flex gap-2">
                    <Input
                      id="textColor"
                      type="color"
                      value={formData.textColor}
                      onChange={(e) => setFormData({ ...formData, textColor: e.target.value })}
                      className="w-12 h-10 p-1"
                    />
                    <Input
                      value={formData.textColor}
                      onChange={(e) => setFormData({ ...formData, textColor: e.target.value })}
                      placeholder="#1f2937"
                      className="flex-1"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Layout Section */}
            <div className="space-y-4">
              <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100 flex items-center gap-2">
                <Layout className="h-4 w-4" />
                Layout & Design
              </h3>
              <div className="grid gap-4">
                <div className="grid gap-2">
                  <Label>Layout Style</Label>
                  <div className="flex gap-2">
                    {[
                      { value: 'centered', label: 'Centered', icon: Monitor },
                      { value: 'left', label: 'Left Aligned', icon: Tablet },
                      { value: 'right', label: 'Right Aligned', icon: Smartphone },
                    ].map((layout) => (
                      <Button
                        key={layout.value}
                        type="button"
                        variant={formData.layout === layout.value ? 'default' : 'outline'}
                        className="flex-1 flex items-center gap-2"
                        onClick={() => setFormData({ ...formData, layout: layout.value })}
                      >
                        <layout.icon className="h-4 w-4" />
                        {layout.label}
                      </Button>
                    ))}
                  </div>
                </div>

                <div className="grid gap-2">
                  <Label>Font Family</Label>
                  <select
                    value={formData.fontFamily}
                    onChange={(e) => setFormData({ ...formData, fontFamily: e.target.value })}
                    className="w-full px-3 py-2 border rounded-md bg-background"
                  >
                    <option value="system-ui">System Default</option>
                    <option value="Arial, sans-serif">Arial</option>
                    <option value="Georgia, serif">Georgia</option>
                    <option value="Times New Roman, serif">Times New Roman</option>
                    <option value="Verdana, sans-serif">Verdana</option>
                    <option value="Helvetica, sans-serif">Helvetica</option>
                  </select>
                </div>

                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="showLogo"
                      checked={formData.showLogo}
                      onChange={(e) => setFormData({ ...formData, showLogo: e.target.checked })}
                      className="w-4 h-4 rounded border-gray-300"
                    />
                    <Label htmlFor="showLogo" className="flex items-center gap-2 cursor-pointer">
                      <Image className="h-4 w-4" />
                      Show Logo
                    </Label>
                  </div>
                </div>

                {formData.showLogo && (
                  <div className="grid gap-2">
                    <Label htmlFor="logoUrl">Logo URL (Optional)</Label>
                    <Input
                      id="logoUrl"
                      value={formData.logoUrl}
                      onChange={(e) => setFormData({ ...formData, logoUrl: e.target.value })}
                      placeholder="https://example.com/logo.png"
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Content Section */}
            <div className="space-y-4">
              <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100 flex items-center gap-2">
                <FileText className="h-4 w-4" />
                Page Content
              </h3>
              <div className="grid gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="content">
                    HTML Content <span className="text-red-500">*</span>
                  </Label>
                  <Textarea
                    id="content"
                    value={formData.content}
                    onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                    placeholder="<h1>Welcome to Our Network</h1><p>Please accept the terms and conditions...</p>"
                    rows={8}
                    className="font-mono text-sm"
                  />
                  <p className="text-xs text-muted-foreground">
                    You can use HTML tags to customize your page
                  </p>
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="template">Template Name (Optional)</Label>
                  <Input
                    id="template"
                    value={formData.template}
                    onChange={(e) => setFormData({ ...formData, template: e.target.value })}
                    placeholder="e.g., default, modern, minimal"
                  />
                </div>
              </div>
            </div>

            {/* Preview Section */}
            <div className="space-y-4">
              <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100 flex items-center gap-2">
                <Sparkles className="h-4 w-4" />
                Preview
              </h3>
              <div 
                className="p-6 rounded-lg border-2 border-gray-300 dark:border-gray-600 shadow-inner min-h-[150px] transition-all duration-300"
                style={{ 
                  backgroundColor: formData.backgroundColor || '#ffffff',
                  color: formData.textColor || '#1f2937',
                  fontFamily: formData.fontFamily || 'system-ui',
                  textAlign: formData.layout === 'centered' ? 'center' : formData.layout === 'left' ? 'left' : 'right'
                }}
              >
                {formData.showLogo && (
                  <div className="mb-4">
                    {formData.logoUrl ? (
                      <img 
                        src={formData.logoUrl} 
                        alt="Logo" 
                        className="h-12 mx-auto"
                        style={{ 
                          marginLeft: formData.layout === 'left' ? '0' : 'auto',
                          marginRight: formData.layout === 'right' ? '0' : 'auto'
                        }}
                        onError={(e) => {
                          (e.target as HTMLImageElement).style.display = 'none';
                        }}
                      />
                    ) : (
                      <div 
                        className="h-12 w-12 rounded-full mx-auto flex items-center justify-center text-white text-lg font-bold"
                        style={{ 
                          backgroundColor: formData.primaryColor || '#3b82f6',
                          marginLeft: formData.layout === 'left' ? '0' : 'auto',
                          marginRight: formData.layout === 'right' ? '0' : 'auto'
                        }}
                      >
                        L
                      </div>
                    )}
                  </div>
                )}
                <h2 
                  style={{ color: formData.primaryColor || '#3b82f6' }} 
                  className="text-xl font-bold mb-2"
                >
                  {formData.name || 'Page Title'}
                </h2>
                <p 
                  style={{ color: formData.secondaryColor || '#8b5cf6' }} 
                  className="text-sm"
                >
                  This is a preview of your portal page styling
                </p>
                <div className="mt-4">
                  <button
                    type="button"
                    onClick={() => {
                      toast({
                        title: 'Preview Button Clicked!',
                        description: 'This is how your button will look and work.',
                      });
                    }}
                    className="inline-block px-4 py-2 rounded text-sm font-medium cursor-pointer hover:opacity-90 transition-opacity"
                    style={{ 
                      backgroundColor: formData.primaryColor || '#3b82f6', 
                      color: '#ffffff'
                    }}
                  >
                    Sample Button
                  </button>
                </div>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)} disabled={isSubmitting}>
              Cancel
            </Button>
            <Button 
              onClick={handleSubmit} 
              className="flex items-center gap-2"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  {editingPage ? 'Updating...' : 'Creating...'}
                </>
              ) : (
                <>
                  <Check className="h-4 w-4" />
                  {editingPage ? 'Update Page' : 'Create Page'}
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
