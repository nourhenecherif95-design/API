import { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/hooks/use-toast';
import { portalApi, ThemeConfig, LayoutConfig } from '@/api/portalApi';
import { 
  Palette, 
  Layout, 
  Upload, 
  Image, 
  Type, 
  Monitor,
  Save,
  Loader2,
  Eye,
  Trash2,
  Check,
  FileText,
  Download,
  ExternalLink
} from 'lucide-react';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

export default function PortalCustomizationPage() {
  const [activeTab, setActiveTab] = useState('theme');
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const { toast } = useToast();
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const themePreviewRef = useRef<HTMLDivElement>(null);
  const layoutPreviewRef = useRef<HTMLDivElement>(null);

  // Theme state
  const [theme, setTheme] = useState<ThemeConfig>({
    primaryColor: '#3b82f6',
    secondaryColor: '#8b5cf6',
    backgroundColor: '#ffffff',
    textColor: '#1f2937',
    fontFamily: 'system-ui',
    logoUrl: '',
    faviconUrl: '',
    customCss: '',
  });

  // Layout state
  const [layout, setLayout] = useState<LayoutConfig>({
    layout: 'centered',
    showLogo: true,
    showFooter: true,
    footerText: '© 2024 NetWatch. All rights reserved.',
    backgroundImage: '',
    customHeader: '',
    customFooter: '',
  });

  // Assets state
  const [assets, setAssets] = useState<{ url: string; filename: string; originalName?: string; isDeleted?: boolean; id?: string }[]>([]);
  const [uploadingFile, setUploadingFile] = useState(false);
  const [showRecycleBin, setShowRecycleBin] = useState(false);

  // Load initial data
  useEffect(() => {
    loadCustomizationData();
  }, []);

  const loadCustomizationData = async () => {
    setIsLoading(true);
    try {
      // Check if we should use mock data
      const useMock = import.meta.env.VITE_USE_MOCK_DATA === 'true';
      
      if (useMock) {
        console.log('🎭 Using MOCK data for customization');
        // Simulate network delay
        await new Promise(resolve => setTimeout(resolve, 500));
        
        // Load from localStorage for persistence in mock mode
        const savedTheme = localStorage.getItem('mock_theme');
        const savedLayout = localStorage.getItem('mock_layout');
        const savedAssets = localStorage.getItem('mock_assets');
        
        if (savedTheme) setTheme(JSON.parse(savedTheme));
        if (savedLayout) setLayout(JSON.parse(savedLayout));
        if (savedAssets) setAssets(JSON.parse(savedAssets));
        
        setIsLoading(false);
        return;
      }

      // Load theme
      const themeData = await portalApi.getTheme();
      setTheme(prev => ({ ...prev, ...themeData }));

      // Load layout
      const layoutData = await portalApi.getLayout();
      setLayout(prev => ({ ...prev, ...layoutData }));

      // Load assets
      const assetsData = await portalApi.listAssets();
      setAssets(assetsData);
    } catch (error: any) {
      console.error('Error loading customization data:', error);
      // Don't show error toast - backend might not have these endpoints yet
    } finally {
      setIsLoading(false);
    }
  };

  const saveTheme = async () => {
    setIsSaving(true);
    try {
      // Check if we should use mock data
      const useMock = import.meta.env.VITE_USE_MOCK_DATA === 'true';
      
      if (useMock) {
        console.log('🎭 Saving theme to MOCK storage');
        // Simulate network delay
        await new Promise(resolve => setTimeout(resolve, 500));
        
        // Save to localStorage
        localStorage.setItem('mock_theme', JSON.stringify(theme));
        
        toast({
          title: 'Success',
          description: 'Theme saved successfully (Mock Mode)',
        });
        setIsSaving(false);
        return;
      }
      
      // Save the theme
      await portalApi.updateTheme(theme);
      
      // Create or update a page in Portal Pages with this theme
      try {
        // First check if page already exists to preserve its status
        const pages = await portalApi.listPages();
        const existingPage = pages.find((p: any) => p.slug === 'theme-landing');
        
        // Preserve the existing status, default to unpublished for new pages
        const currentStatus = existingPage ? existingPage.published : false;
        
        const pageData = {
          title: 'Theme Landing Page',
          slug: 'theme-landing',
          content: `<div style="background-color: ${theme.backgroundColor}; color: ${theme.textColor}; font-family: ${theme.fontFamily}; padding: 40px; text-align: center;">
            <h1 style="color: ${theme.primaryColor};">Welcome to Our Portal</h1>
            <p style="color: ${theme.secondaryColor};">This page was automatically created from your theme customization.</p>
            ${theme.logoUrl ? `<img src="${theme.logoUrl}" alt="Logo" style="max-width: 200px; margin: 20px auto;" />` : ''}
          </div>`,
          template: 'default',
          isPublic: currentStatus, // Preserve current status
          metadata: {
            template: 'default',
            primaryColor: theme.primaryColor,
            secondaryColor: theme.secondaryColor,
            backgroundColor: theme.backgroundColor,
            textColor: theme.textColor,
            logoUrl: theme.logoUrl,
            fontFamily: theme.fontFamily
          }
        };
        
        if (existingPage) {
          // Update existing page without changing status
          console.log('📝 Updating existing theme page (preserving status)...');
          await portalApi.updatePage(existingPage.id, {
            content: pageData.content,
            metadata: pageData.metadata
          });
          console.log('✅ Theme page updated in Portal Pages (status preserved)');
        } else {
          // Create new page (unpublished by default)
          await portalApi.createPage(pageData);
          console.log('✅ Theme page created in Portal Pages (unpublished)');
        }
      } catch (pageError: any) {
        console.error('Error with theme page:', pageError);
      }
      
      toast({
        title: 'Success',
        description: 'Theme saved successfully and page created in Portal Pages',
      });
    } catch (error: any) {
      console.error('Error saving theme:', error);
      toast({
        title: 'Error',
        description: error.response?.data?.message || 'Failed to save theme',
        variant: 'destructive',
      });
    } finally {
      setIsSaving(false);
    }
  };

  const saveLayout = async () => {
    setIsSaving(true);
    try {
      // Check if we should use mock data
      const useMock = import.meta.env.VITE_USE_MOCK_DATA === 'true';
      
      if (useMock) {
        console.log('🎭 Saving layout to MOCK storage');
        // Simulate network delay
        await new Promise(resolve => setTimeout(resolve, 500));
        
        // Save to localStorage
        localStorage.setItem('mock_layout', JSON.stringify(layout));
        
        toast({
          title: 'Success',
          description: 'Layout saved successfully (Mock Mode)',
        });
        setIsSaving(false);
        return;
      }
      
      await portalApi.updateLayout(layout);
      toast({
        title: 'Success',
        description: 'Layout saved successfully',
      });
    } catch (error: any) {
      console.error('Error saving layout:', error);
      toast({
        title: 'Error',
        description: error.response?.data?.message || 'Failed to save layout',
        variant: 'destructive',
      });
    } finally {
      setIsSaving(false);
    }
  };

  // ================================
  // PDF EXPORT FUNCTIONS
  // ================================
  const exportThemeToPDF = async () => {
    setIsExporting(true);
    try {
      const doc = new jsPDF();
      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();
      
      // Capture Live Preview as image
      if (themePreviewRef.current) {
        console.log('Capturing theme preview...', themePreviewRef.current);
        
        const canvas = await html2canvas(themePreviewRef.current, {
          scale: 2,
          useCORS: true,
          logging: true,
          backgroundColor: theme.backgroundColor || '#ffffff',
          width: themePreviewRef.current.offsetWidth,
          height: themePreviewRef.current.offsetHeight
        });
        
        console.log('Canvas created:', canvas.width, 'x', canvas.height);
        
        if (canvas.width > 0 && canvas.height > 0) {
          const imgData = canvas.toDataURL('image/png');
          const imgWidth = pageWidth - 20;
          const imgHeight = (canvas.height * imgWidth) / canvas.width;
          
          // Center the image on the page
          const x = 10;
          const y = 10;
          
          // Add the preview image
          doc.addImage(imgData, 'PNG', x, y, imgWidth, Math.min(imgHeight, pageHeight - 20));
        } else {
          // Fallback: add text if canvas is empty
          doc.setFontSize(20);
          doc.text('Theme Preview', pageWidth / 2, 30, { align: 'center' });
          doc.setFontSize(12);
          doc.text('Preview could not be captured', pageWidth / 2, 50, { align: 'center' });
        }
      } else {
        // Fallback if ref is null
        doc.setFontSize(20);
        doc.text('Theme Preview', pageWidth / 2, 30, { align: 'center' });
        doc.setFontSize(12);
        doc.text('Preview element not found', pageWidth / 2, 50, { align: 'center' });
      }
      
      // Save the PDF
      doc.save(`theme-preview-${new Date().toISOString().split('T')[0]}.pdf`);
      
      toast({
        title: 'PDF Exported',
        description: 'Theme preview has been exported as PDF',
      });
    } catch (error) {
      console.error('Error exporting PDF:', error);
      toast({
        title: 'Error',
        description: 'Failed to export PDF: ' + (error as Error).message,
        variant: 'destructive',
      });
    } finally {
      setIsExporting(false);
    }
  };

  const exportLayoutToPDF = async () => {
    setIsExporting(true);
    try {
      const doc = new jsPDF();
      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();
      
      // Capture Live Preview as image
      if (layoutPreviewRef.current) {
        console.log('Capturing layout preview...', layoutPreviewRef.current);
        
        const canvas = await html2canvas(layoutPreviewRef.current, {
          scale: 2,
          useCORS: true,
          logging: true,
          backgroundColor: '#1f2937',
          width: layoutPreviewRef.current.offsetWidth,
          height: layoutPreviewRef.current.offsetHeight
        });
        
        console.log('Canvas created:', canvas.width, 'x', canvas.height);
        
        if (canvas.width > 0 && canvas.height > 0) {
          const imgData = canvas.toDataURL('image/png');
          const imgWidth = pageWidth - 20;
          const imgHeight = (canvas.height * imgWidth) / canvas.width;
          
          // Center the image on the page
          const x = 10;
          const y = 10;
          
          // Add the preview image
          doc.addImage(imgData, 'PNG', x, y, imgWidth, Math.min(imgHeight, pageHeight - 20));
        } else {
          // Fallback: add text if canvas is empty
          doc.setFontSize(20);
          doc.text('Layout Preview', pageWidth / 2, 30, { align: 'center' });
          doc.setFontSize(12);
          doc.text('Preview could not be captured', pageWidth / 2, 50, { align: 'center' });
        }
      } else {
        // Fallback if ref is null
        doc.setFontSize(20);
        doc.text('Layout Preview', pageWidth / 2, 30, { align: 'center' });
        doc.setFontSize(12);
        doc.text('Preview element not found', pageWidth / 2, 50, { align: 'center' });
      }
      
      // Save the PDF
      doc.save(`layout-preview-${new Date().toISOString().split('T')[0]}.pdf`);
      
      toast({
        title: 'PDF Exported',
        description: 'Layout preview has been exported as PDF',
      });
    } catch (error) {
      console.error('Error exporting PDF:', error);
      toast({
        title: 'Error',
        description: 'Failed to export PDF: ' + (error as Error).message,
        variant: 'destructive',
      });
    } finally {
      setIsExporting(false);
    }
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploadingFile(true);
    try {
      const response = await portalApi.uploadAsset(file);
      // Extract asset data from response
      const assetData = response.asset;
      setAssets(prev => [...prev, assetData]);
      toast({
        title: 'Success',
        description: `File "${assetData.filename || assetData.originalName}" uploaded successfully and saved to Portal Pages`,
      });
    } catch (error: any) {
      console.error('Error uploading file:', error);
      toast({
        title: 'Error',
        description: error.response?.data?.message || 'Failed to upload file',
        variant: 'destructive',
      });
    } finally {
      setUploadingFile(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  // Soft delete - move to recycle bin
  const softDeleteAsset = async (asset: any) => {
    try {
      // Update local state to mark as deleted
      setAssets(prev => prev.map(a => 
        a.filename === asset.filename ? { ...a, isDeleted: true } : a
      ));
      
      toast({
        title: 'Moved to Recycle Bin',
        description: `File "${asset.originalName || asset.filename}" moved to recycle bin`,
      });
    } catch (error: any) {
      console.error('Error moving to recycle bin:', error);
      toast({
        title: 'Error',
        description: 'Failed to move file to recycle bin',
        variant: 'destructive',
      });
    }
  };

  // Restore from recycle bin
  const restoreAsset = async (asset: any) => {
    try {
      setAssets(prev => prev.map(a => 
        a.filename === asset.filename ? { ...a, isDeleted: false } : a
      ));
      
      toast({
        title: 'Restored',
        description: `File "${asset.originalName || asset.filename}" restored successfully`,
      });
    } catch (error: any) {
      console.error('Error restoring file:', error);
      toast({
        title: 'Error',
        description: 'Failed to restore file',
        variant: 'destructive',
      });
    }
  };

  // Permanently delete
  const permanentlyDeleteAsset = async (asset: any) => {
    if (!confirm(`Are you sure you want to permanently delete "${asset.originalName || asset.filename}"? This action cannot be undone.`)) {
      return;
    }
    
    try {
      await portalApi.deleteAsset(asset.id || asset.filename);
      setAssets(prev => prev.filter(a => a.filename !== asset.filename));
      toast({
        title: 'Permanently Deleted',
        description: `File "${asset.originalName || asset.filename}" has been permanently deleted`,
      });
    } catch (error: any) {
      console.error('Error deleting file:', error);
      toast({
        title: 'Error',
        description: error.response?.data?.message || 'Failed to delete file',
        variant: 'destructive',
      });
    }
  };

  const applyAssetAsLogo = (url: string) => {
    setTheme(prev => ({ ...prev, logoUrl: url }));
    toast({
      title: 'Logo Applied',
      description: 'The selected image has been set as the logo.',
    });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 p-10 shadow-2xl">
          <div className="relative z-10 flex items-center justify-between">
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-white/20 backdrop-blur-sm rounded-2xl shadow-lg">
                  <Palette className="h-8 w-8 text-white" />
                </div>
                <h1 className="text-5xl font-extrabold text-white tracking-tight">Portal Customization</h1>
              </div>
              <p className="text-indigo-100 text-xl font-light">Customize your captive portal appearance and branding</p>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-3 lg:w-[400px]">
            <TabsTrigger value="theme" className="flex items-center gap-2">
              <Palette className="h-4 w-4" />
              Theme
            </TabsTrigger>
            <TabsTrigger value="layout" className="flex items-center gap-2">
              <Layout className="h-4 w-4" />
              Layout
            </TabsTrigger>
            <TabsTrigger value="assets" className="flex items-center gap-2">
              <Image className="h-4 w-4" />
              Assets
            </TabsTrigger>
          </TabsList>

          {/* Theme Tab */}
          <TabsContent value="theme" className="space-y-6">
            <div className="grid gap-6 lg:grid-cols-2">
              {/* Theme Settings */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Palette className="h-5 w-5" />
                    Color Theme
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Primary Color */}
                  <div className="grid gap-2">
                    <Label className="flex items-center gap-2">
                      <div className="w-4 h-4 rounded border" style={{ backgroundColor: theme.primaryColor }} />
                      Primary Color
                    </Label>
                    <div className="flex gap-2">
                      <Input
                        type="color"
                        value={theme.primaryColor}
                        onChange={(e) => setTheme({ ...theme, primaryColor: e.target.value })}
                        className="w-12 h-10 p-1"
                      />
                      <Input
                        value={theme.primaryColor}
                        onChange={(e) => setTheme({ ...theme, primaryColor: e.target.value })}
                        className="flex-1"
                      />
                    </div>
                  </div>

                  {/* Secondary Color */}
                  <div className="grid gap-2">
                    <Label className="flex items-center gap-2">
                      <div className="w-4 h-4 rounded border" style={{ backgroundColor: theme.secondaryColor }} />
                      Secondary Color
                    </Label>
                    <div className="flex gap-2">
                      <Input
                        type="color"
                        value={theme.secondaryColor}
                        onChange={(e) => setTheme({ ...theme, secondaryColor: e.target.value })}
                        className="w-12 h-10 p-1"
                      />
                      <Input
                        value={theme.secondaryColor}
                        onChange={(e) => setTheme({ ...theme, secondaryColor: e.target.value })}
                        className="flex-1"
                      />
                    </div>
                  </div>

                  {/* Background Color */}
                  <div className="grid gap-2">
                    <Label className="flex items-center gap-2">
                      <div className="w-4 h-4 rounded border" style={{ backgroundColor: theme.backgroundColor }} />
                      Background Color
                    </Label>
                    <div className="flex gap-2">
                      <Input
                        type="color"
                        value={theme.backgroundColor}
                        onChange={(e) => setTheme({ ...theme, backgroundColor: e.target.value })}
                        className="w-12 h-10 p-1"
                      />
                      <Input
                        value={theme.backgroundColor}
                        onChange={(e) => setTheme({ ...theme, backgroundColor: e.target.value })}
                        className="flex-1"
                      />
                    </div>
                  </div>

                  {/* Text Color */}
                  <div className="grid gap-2">
                    <Label className="flex items-center gap-2">
                      <div className="w-4 h-4 rounded border" style={{ backgroundColor: theme.textColor }} />
                      Text Color
                    </Label>
                    <div className="flex gap-2">
                      <Input
                        type="color"
                        value={theme.textColor}
                        onChange={(e) => setTheme({ ...theme, textColor: e.target.value })}
                        className="w-12 h-10 p-1"
                      />
                      <Input
                        value={theme.textColor}
                        onChange={(e) => setTheme({ ...theme, textColor: e.target.value })}
                        className="flex-1"
                      />
                    </div>
                  </div>

                  {/* Font Family */}
                  <div className="grid gap-2">
                    <Label className="flex items-center gap-2">
                      <Type className="h-4 w-4" />
                      Font Family
                    </Label>
                    <select
                      value={theme.fontFamily}
                      onChange={(e) => setTheme({ ...theme, fontFamily: e.target.value })}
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

                  {/* Logo URL */}
                  <div className="grid gap-2">
                    <Label className="flex items-center gap-2">
                      <Image className="h-4 w-4" />
                      Logo URL
                    </Label>
                    <Input
                      value={theme.logoUrl}
                      onChange={(e) => setTheme({ ...theme, logoUrl: e.target.value })}
                      placeholder="https://example.com/logo.png"
                    />
                  </div>

                  {/* Custom CSS */}
                  <div className="grid gap-2">
                    <Label className="flex items-center gap-2">
                      <Monitor className="h-4 w-4" />
                      Custom CSS (Optional)
                    </Label>
                    <Textarea
                      value={theme.customCss}
                      onChange={(e) => setTheme({ ...theme, customCss: e.target.value })}
                      placeholder="/* Add your custom CSS here */"
                      rows={4}
                      className="font-mono text-sm"
                    />
                  </div>

                  <Button 
                    onClick={saveTheme} 
                    disabled={isSaving}
                    className="w-full flex items-center gap-2"
                  >
                    {isSaving ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Saving...
                      </>
                    ) : (
                      <>
                        <Save className="h-4 w-4" />
                        Save Theme
                      </>
                    )}
                  </Button>
                  
                  <Button 
                    onClick={exportThemeToPDF} 
                    variant="outline"
                    disabled={isExporting}
                    className="w-full flex items-center gap-2 mt-2"
                  >
                    {isExporting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Exporting...
                      </>
                    ) : (
                      <>
                        <FileText className="h-4 w-4" />
                        Export as PDF
                      </>
                    )}
                  </Button>
                </CardContent>
              </Card>

              {/* Theme Preview */}
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center gap-2">
                      <Eye className="h-5 w-5" />
                      Live Preview
                    </CardTitle>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => navigate('/portal/preview')}
                      className="flex items-center gap-2 text-blue-600 border-blue-300 hover:bg-blue-50"
                    >
                      <ExternalLink className="h-4 w-4" />
                      Open Full Preview
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <div 
                    ref={themePreviewRef}
                    className="p-8 rounded-lg border-2 border-dashed min-h-[400px] transition-all duration-300"
                    style={{ 
                      backgroundColor: theme.backgroundColor,
                      color: theme.textColor,
                      fontFamily: theme.fontFamily,
                    }}
                  >
                    {theme.logoUrl && (
                      <div className="mb-6 text-center">
                        <img 
                          src={theme.logoUrl} 
                          alt="Logo" 
                          className="h-16 mx-auto"
                          onError={(e) => {
                            (e.target as HTMLImageElement).style.display = 'none';
                          }}
                        />
                      </div>
                    )}
                    <h1 
                      style={{ color: theme.primaryColor }} 
                      className="text-3xl font-bold mb-4 text-center"
                    >
                      Welcome to Our Network
                    </h1>
                    <p 
                      style={{ color: theme.secondaryColor }} 
                      className="text-lg mb-6 text-center"
                    >
                      Please sign in to access the internet
                    </p>
                    <div className="flex justify-center gap-4">
                      <button
                        style={{ backgroundColor: theme.primaryColor, color: '#ffffff' }}
                        className="px-6 py-3 rounded-lg font-medium hover:opacity-90 transition-opacity"
                      >
                        Sign In
                      </button>
                      <button
                        style={{ 
                          backgroundColor: 'transparent', 
                          color: theme.primaryColor,
                          border: `2px solid ${theme.primaryColor}`
                        }}
                        className="px-6 py-3 rounded-lg font-medium hover:opacity-90 transition-opacity"
                      >
                        Learn More
                      </button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Layout Tab */}
          <TabsContent value="layout" className="space-y-6">
            <div className="grid gap-6 lg:grid-cols-2">
              {/* Layout Settings */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Layout className="h-5 w-5" />
                    Layout Configuration
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Layout Style */}
                  <div className="grid gap-2">
                    <Label>Layout Style</Label>
                    <div className="flex gap-2">
                      {(['centered', 'left', 'right'] as const).map((layoutStyle) => (
                        <Button
                          key={layoutStyle}
                          type="button"
                          variant={layout.layout === layoutStyle ? 'default' : 'outline'}
                          className="flex-1 capitalize"
                          onClick={() => setLayout({ ...layout, layout: layoutStyle })}
                        >
                          {layoutStyle}
                        </Button>
                      ))}
                    </div>
                  </div>

                  {/* Show Logo Toggle */}
                  <div className="flex items-center justify-between">
                    <Label htmlFor="showLogo" className="flex items-center gap-2 cursor-pointer">
                      <Image className="h-4 w-4" />
                      Show Logo
                    </Label>
                    <Switch
                      id="showLogo"
                      checked={layout.showLogo}
                      onCheckedChange={(checked) => setLayout({ ...layout, showLogo: checked })}
                    />
                  </div>

                  {/* Show Footer Toggle */}
                  <div className="flex items-center justify-between">
                    <Label htmlFor="showFooter" className="flex items-center gap-2 cursor-pointer">
                      <Monitor className="h-4 w-4" />
                      Show Footer
                    </Label>
                    <Switch
                      id="showFooter"
                      checked={layout.showFooter}
                      onCheckedChange={(checked) => setLayout({ ...layout, showFooter: checked })}
                    />
                  </div>

                  {/* Footer Text */}
                  {layout.showFooter && (
                    <div className="grid gap-2">
                      <Label>Footer Text</Label>
                      <Input
                        value={layout.footerText}
                        onChange={(e) => setLayout({ ...layout, footerText: e.target.value })}
                        placeholder="© 2024 Your Company. All rights reserved."
                      />
                    </div>
                  )}

                  {/* Background Image */}
                  <div className="grid gap-2">
                    <Label>Background Image URL (Optional)</Label>
                    <Input
                      value={layout.backgroundImage}
                      onChange={(e) => setLayout({ ...layout, backgroundImage: e.target.value })}
                      placeholder="https://example.com/background.jpg"
                    />
                  </div>

                  {/* Custom Header */}
                  <div className="grid gap-2">
                    <Label>Custom Header HTML (Optional)</Label>
                    <Textarea
                      value={layout.customHeader}
                      onChange={(e) => setLayout({ ...layout, customHeader: e.target.value })}
                      placeholder="<!-- Custom header content -->"
                      rows={3}
                      className="font-mono text-sm"
                    />
                  </div>

                  {/* Custom Footer */}
                  <div className="grid gap-2">
                    <Label>Custom Footer HTML (Optional)</Label>
                    <Textarea
                      value={layout.customFooter}
                      onChange={(e) => setLayout({ ...layout, customFooter: e.target.value })}
                      placeholder="<!-- Custom footer content -->"
                      rows={3}
                      className="font-mono text-sm"
                    />
                  </div>

                  <Button 
                    onClick={saveLayout} 
                    disabled={isSaving}
                    className="w-full flex items-center gap-2"
                  >
                    {isSaving ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Saving...
                      </>
                    ) : (
                      <>
                        <Save className="h-4 w-4" />
                        Save Layout
                      </>
                    )}
                  </Button>
                  
                  <Button 
                    onClick={exportLayoutToPDF} 
                    variant="outline"
                    disabled={isExporting}
                    className="w-full flex items-center gap-2 mt-2"
                  >
                    {isExporting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Exporting...
                      </>
                    ) : (
                      <>
                        <FileText className="h-4 w-4" />
                        Export as PDF
                      </>
                    )}
                  </Button>
                </CardContent>
              </Card>

              {/* Layout Preview */}
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center gap-2">
                      <Eye className="h-5 w-5" />
                      Layout Preview
                    </CardTitle>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => navigate('/portal/preview')}
                      className="flex items-center gap-2 text-blue-600 border-blue-300 hover:bg-blue-50"
                    >
                      <ExternalLink className="h-4 w-4" />
                      Open Full Preview
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <div 
                    ref={layoutPreviewRef}
                    className="rounded-lg border-2 border-dashed min-h-[400px] relative overflow-hidden"
                    style={{
                      backgroundImage: layout.backgroundImage ? `url(${layout.backgroundImage})` : undefined,
                      backgroundSize: 'cover',
                      backgroundPosition: 'center',
                    }}
                  >
                    <div className="absolute inset-0 bg-black/50" />
                    <div 
                      className="relative z-10 p-8 min-h-[400px] flex flex-col"
                      style={{
                        alignItems: layout.layout === 'centered' ? 'center' : layout.layout === 'left' ? 'flex-start' : 'flex-end',
                        textAlign: layout.layout === 'centered' ? 'center' : layout.layout === 'left' ? 'left' : 'right',
                      }}
                    >
                      {layout.showLogo && (
                        <div className="mb-6">
                          <div className="h-16 w-16 rounded-full bg-blue-500 flex items-center justify-center text-white text-2xl font-bold">
                            L
                          </div>
                        </div>
                      )}
                      
                      <h1 className="text-3xl font-bold text-white mb-4">
                        Welcome to Our Network
                      </h1>
                      <p className="text-lg text-white/80 mb-6">
                        Please sign in to continue
                      </p>
                      <button className="px-6 py-3 bg-blue-500 text-white rounded-lg font-medium">
                        Sign In
                      </button>

                      {layout.showFooter && (
                        <div className="mt-auto pt-8 text-white/60 text-sm">
                          {layout.footerText}
                        </div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
          {/* Assets Tab */}
          <TabsContent value="assets" className="space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <Upload className="h-5 w-5" />
                    {showRecycleBin ? 'Recycle Bin' : 'Upload Assets'}
                  </CardTitle>
                  <div className="flex gap-2">
                    <Button
                      variant={showRecycleBin ? "default" : "outline"}
                      size="sm"
                      onClick={() => setShowRecycleBin(!showRecycleBin)}
                    >
                      <Trash2 className="h-4 w-4 mr-2" />
                      {showRecycleBin ? 'Back to Assets' : `Recycle Bin (${assets.filter(a => a.isDeleted).length})`}
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Upload Area - only show when not in recycle bin */}
                {!showRecycleBin && (
                  <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-8 text-center">
                    <input
                      ref={fileInputRef}
                      type="file"
                      onChange={handleFileUpload}
                      accept="image/*"
                      className="hidden"
                    />
                    <div className="space-y-4">
                      <div className="mx-auto w-16 h-16 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center">
                        <Upload className="h-8 w-8 text-gray-400" />
                      </div>
                      <div>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          Drag and drop your images here, or
                        </p>
                        <Button
                          variant="outline"
                          onClick={() => fileInputRef.current?.click()}
                          disabled={uploadingFile}
                          className="mt-2"
                        >
                          {uploadingFile ? (
                            <>
                              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                              Uploading...
                            </>
                          ) : (
                            <>
                              <Image className="h-4 w-4 mr-2" />
                              Browse Files
                            </>
                          )}
                        </Button>
                      </div>
                      <p className="text-xs text-gray-500">
                        Supported formats: PNG, JPG, GIF, SVG (Max 5MB)
                      </p>
                    </div>
                  </div>
                )}

                {/* Active Assets List */}
                {!showRecycleBin && assets.filter(a => !a.isDeleted).length > 0 && (
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold">Uploaded Assets</h3>
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                      {assets.filter(a => !a.isDeleted).map((asset) => (
                        <div 
                          key={asset.filename}
                          className="border rounded-lg p-4 space-y-3 group hover:border-blue-500 transition-colors"
                        >
                          <div className="aspect-video bg-gray-100 dark:bg-gray-800 rounded flex items-center justify-center overflow-hidden">
                            <img 
                              src={asset.url} 
                              alt={asset.filename}
                              className="max-w-full max-h-full object-contain"
                            />
                          </div>
                          <div className="space-y-2">
                            <p className="text-sm font-medium truncate" title={asset.filename}>
                              {asset.originalName || asset.filename}
                            </p>
                            <div className="flex gap-2">
                              <Button
                                variant="outline"
                                size="sm"
                                className="flex-1"
                                onClick={() => applyAssetAsLogo(asset.url)}
                              >
                                <Check className="h-4 w-4 mr-1" />
                                Use as Logo
                              </Button>
                              <Button
                                variant="destructive"
                                size="sm"
                                onClick={() => softDeleteAsset(asset)}
                                title="Move to Recycle Bin"
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Recycle Bin List */}
                {showRecycleBin && assets.filter(a => a.isDeleted).length > 0 && (
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold text-red-600">Deleted Assets</h3>
                    <p className="text-sm text-gray-500">Files in the recycle bin can be restored or permanently deleted.</p>
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                      {assets.filter(a => a.isDeleted).map((asset) => (
                        <div 
                          key={asset.filename}
                          className="border border-red-200 dark:border-red-800 rounded-lg p-4 space-y-3 group hover:border-red-500 transition-colors bg-red-50/50 dark:bg-red-900/20"
                        >
                          <div className="aspect-video bg-gray-100 dark:bg-gray-800 rounded flex items-center justify-center overflow-hidden opacity-50">
                            <img 
                              src={asset.url} 
                              alt={asset.filename}
                              className="max-w-full max-h-full object-contain"
                            />
                          </div>
                          <div className="space-y-2">
                            <p className="text-sm font-medium truncate text-red-700" title={asset.filename}>
                              {asset.originalName || asset.filename}
                            </p>
                            <div className="flex gap-2">
                              <Button
                                variant="outline"
                                size="sm"
                                className="flex-1 border-green-500 text-green-600 hover:bg-green-50"
                                onClick={() => restoreAsset(asset)}
                              >
                                <Check className="h-4 w-4 mr-1" />
                                Restore
                              </Button>
                              <Button
                                variant="destructive"
                                size="sm"
                                onClick={() => permanentlyDeleteAsset(asset)}
                                title="Permanently Delete"
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Empty states */}
                {!showRecycleBin && assets.filter(a => !a.isDeleted).length === 0 && (
                  <div className="text-center py-8 text-gray-500">
                    <Image className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>No assets uploaded yet</p>
                    <p className="text-sm">Upload images to use them in your portal pages</p>
                  </div>
                )}

                {showRecycleBin && assets.filter(a => a.isDeleted).length === 0 && (
                  <div className="text-center py-8 text-gray-500">
                    <Trash2 className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>Recycle bin is empty</p>
                    <p className="text-sm">Deleted files will appear here</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
