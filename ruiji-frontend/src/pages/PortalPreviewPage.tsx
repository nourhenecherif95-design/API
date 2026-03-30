import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { portalApi, ThemeConfig, LayoutConfig } from '@/api/portalApi';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Monitor, Smartphone, Tablet, Palette, Layout, Image, Type } from 'lucide-react';

export default function PortalPreviewPage() {
  const navigate = useNavigate();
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
  const [layout, setLayout] = useState<LayoutConfig>({
    layout: 'centered',
    showLogo: true,
    showFooter: true,
    footerText: '© 2024 NetWatch. All rights reserved.',
    backgroundImage: '',
    customHeader: '',
    customFooter: '',
  });
  const [viewMode, setViewMode] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const useMock = import.meta.env.VITE_USE_MOCK_DATA === 'true';
        if (useMock) {
          const savedTheme = localStorage.getItem('mock_theme');
          const savedLayout = localStorage.getItem('mock_layout');
          if (savedTheme) setTheme(JSON.parse(savedTheme));
          if (savedLayout) setLayout(JSON.parse(savedLayout));
        } else {
          const [themeData, layoutData] = await Promise.all([
            portalApi.getTheme(),
            portalApi.getLayout(),
          ]);
          setTheme(prev => ({ ...prev, ...themeData }));
          setLayout(prev => ({ ...prev, ...layoutData }));
        }
      } catch (e) {
        console.error('Error loading preview data:', e);
      } finally {
        setIsLoading(false);
      }
    };
    load();
  }, []);

  const viewportWidth = {
    desktop: '100%',
    tablet: '768px',
    mobile: '375px',
  }[viewMode];

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900 flex flex-col">
      {/* Top Bar */}
      <div className="bg-white dark:bg-gray-800 border-b shadow-sm px-6 py-3 flex items-center justify-between z-10">
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate('/portal/customization')}
            className="flex items-center gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Customization
          </Button>
          <span className="text-gray-400">|</span>
          <span className="font-semibold text-gray-700 dark:text-gray-200">Portal Live Preview</span>
        </div>

        {/* Viewport toggle */}
        <div className="flex items-center gap-1 bg-gray-100 dark:bg-gray-700 rounded-lg p-1">
          <Button
            variant={viewMode === 'desktop' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => setViewMode('desktop')}
            title="Desktop"
          >
            <Monitor className="h-4 w-4" />
          </Button>
          <Button
            variant={viewMode === 'tablet' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => setViewMode('tablet')}
            title="Tablet"
          >
            <Tablet className="h-4 w-4" />
          </Button>
          <Button
            variant={viewMode === 'mobile' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => setViewMode('mobile')}
            title="Mobile"
          >
            <Smartphone className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Main content: info panel + preview */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left Info Panel */}
        <div className="w-72 bg-white dark:bg-gray-800 border-r overflow-y-auto p-5 space-y-6 shrink-0">
          <h2 className="text-lg font-bold text-gray-800 dark:text-gray-100 flex items-center gap-2">
            <Palette className="h-5 w-5 text-blue-500" />
            Theme Settings
          </h2>

          {/* Colors */}
          <div className="space-y-3">
            <p className="text-xs font-semibold uppercase text-gray-400 tracking-wider">Colors</p>
            {[
              { label: 'Primary Color', value: theme.primaryColor },
              { label: 'Secondary Color', value: theme.secondaryColor },
              { label: 'Background', value: theme.backgroundColor },
              { label: 'Text Color', value: theme.textColor },
            ].map(({ label, value }) => (
              <div key={label} className="flex items-center justify-between">
                <span className="text-sm text-gray-600 dark:text-gray-300">{label}</span>
                <div className="flex items-center gap-2">
                  <div
                    className="w-6 h-6 rounded-full border border-gray-300 shadow-sm"
                    style={{ backgroundColor: value }}
                  />
                  <span className="text-xs font-mono text-gray-500">{value}</span>
                </div>
              </div>
            ))}
          </div>

          {/* Font */}
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase text-gray-400 tracking-wider flex items-center gap-1">
              <Type className="h-3 w-3" /> Font
            </p>
            <div className="bg-gray-50 dark:bg-gray-700 rounded-md px-3 py-2 text-sm font-mono text-gray-700 dark:text-gray-200">
              {theme.fontFamily || 'system-ui'}
            </div>
          </div>

          {/* Logo */}
          {theme.logoUrl && (
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase text-gray-400 tracking-wider flex items-center gap-1">
                <Image className="h-3 w-3" /> Logo
              </p>
              <img
                src={theme.logoUrl}
                alt="Logo"
                className="h-12 max-w-full rounded border border-gray-200"
                onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
              />
              <p className="text-xs text-gray-400 break-all">{theme.logoUrl}</p>
            </div>
          )}

          {/* Divider */}
          <div className="border-t" />

          {/* Layout */}
          <h2 className="text-lg font-bold text-gray-800 dark:text-gray-100 flex items-center gap-2">
            <Layout className="h-5 w-5 text-purple-500" />
            Layout Settings
          </h2>

          <div className="space-y-3">
            <p className="text-xs font-semibold uppercase text-gray-400 tracking-wider">Configuration</p>
            {[
              { label: 'Layout Style', value: layout.layout },
              { label: 'Show Logo', value: layout.showLogo ? 'Yes' : 'No' },
              { label: 'Show Footer', value: layout.showFooter ? 'Yes' : 'No' },
            ].map(({ label, value }) => (
              <div key={label} className="flex items-center justify-between">
                <span className="text-sm text-gray-600 dark:text-gray-300">{label}</span>
                <span className="text-sm font-medium text-gray-800 dark:text-gray-100 capitalize">{value}</span>
              </div>
            ))}

            {layout.showFooter && layout.footerText && (
              <div className="mt-2">
                <p className="text-xs font-semibold uppercase text-gray-400 tracking-wider mb-1">Footer Text</p>
                <div className="bg-gray-50 dark:bg-gray-700 rounded-md px-3 py-2 text-xs text-gray-600 dark:text-gray-300">
                  {layout.footerText}
                </div>
              </div>
            )}

            {layout.backgroundImage && (
              <div className="mt-2">
                <p className="text-xs font-semibold uppercase text-gray-400 tracking-wider mb-1">Background Image</p>
                <p className="text-xs text-gray-500 break-all">{layout.backgroundImage}</p>
              </div>
            )}

            {layout.customHeader && (
              <div className="mt-2">
                <p className="text-xs font-semibold uppercase text-gray-400 tracking-wider mb-1">Custom Header HTML</p>
                <pre className="bg-gray-50 dark:bg-gray-700 rounded-md px-3 py-2 text-xs text-gray-600 dark:text-gray-300 overflow-auto max-h-24">{layout.customHeader}</pre>
              </div>
            )}

            {layout.customFooter && (
              <div className="mt-2">
                <p className="text-xs font-semibold uppercase text-gray-400 tracking-wider mb-1">Custom Footer HTML</p>
                <pre className="bg-gray-50 dark:bg-gray-700 rounded-md px-3 py-2 text-xs text-gray-600 dark:text-gray-300 overflow-auto max-h-24">{layout.customFooter}</pre>
              </div>
            )}
          </div>

          {/* Custom CSS */}
          {theme.customCss && (
            <div className="space-y-2">
              <div className="border-t" />
              <p className="text-xs font-semibold uppercase text-gray-400 tracking-wider">Custom CSS</p>
              <pre className="bg-gray-50 dark:bg-gray-700 rounded-md px-3 py-2 text-xs text-gray-600 dark:text-gray-300 overflow-auto max-h-32">{theme.customCss}</pre>
            </div>
          )}
        </div>

        {/* Right: Preview Area */}
        <div className="flex-1 overflow-auto flex flex-col items-center justify-start p-8 gap-4 bg-gray-100 dark:bg-gray-900">
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Viewport: <strong className="capitalize">{viewMode}</strong> — {viewportWidth}
          </p>
          <div
            className="rounded-xl shadow-2xl overflow-hidden transition-all duration-300 border border-gray-300 dark:border-gray-700"
            style={{ width: viewportWidth, minHeight: '500px' }}
          >
            {isLoading ? (
              <div className="flex items-center justify-center h-64 text-gray-400">Loading preview...</div>
            ) : (
              <div
                className="min-h-[500px] flex flex-col"
                style={{
                  backgroundColor: theme.backgroundColor,
                  color: theme.textColor,
                  fontFamily: theme.fontFamily,
                  backgroundImage: layout.backgroundImage ? `url(${layout.backgroundImage})` : undefined,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                }}
              >
                {/* Overlay for background image */}
                {layout.backgroundImage && <div className="absolute inset-0 bg-black/40 pointer-events-none" />}

                {/* Custom Header */}
                {layout.customHeader && (
                  <div
                    className="relative z-10 w-full"
                    dangerouslySetInnerHTML={{ __html: layout.customHeader }}
                  />
                )}

                {/* Main Content */}
                <div
                  className="relative z-10 flex-1 flex flex-col p-10"
                  style={{
                    alignItems:
                      layout.layout === 'centered' ? 'center' :
                      layout.layout === 'left' ? 'flex-start' : 'flex-end',
                    textAlign:
                      layout.layout === 'centered' ? 'center' :
                      layout.layout === 'left' ? 'left' : 'right',
                  }}
                >
                  {/* Logo */}
                  {layout.showLogo && theme.logoUrl && (
                    <div className="mb-6">
                      <img
                        src={theme.logoUrl}
                        alt="Logo"
                        className="h-16"
                        onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                      />
                    </div>
                  )}
                  {layout.showLogo && !theme.logoUrl && (
                    <div className="mb-6">
                      <div
                        className="h-16 w-16 rounded-full flex items-center justify-center text-white text-2xl font-bold"
                        style={{ backgroundColor: theme.primaryColor }}
                      >
                        L
                      </div>
                    </div>
                  )}

                  <h1
                    className="text-4xl font-bold mb-4"
                    style={{ color: layout.backgroundImage ? '#ffffff' : theme.primaryColor }}
                  >
                    Welcome to Our Network
                  </h1>
                  <p
                    className="text-lg mb-8"
                    style={{ color: layout.backgroundImage ? 'rgba(255,255,255,0.85)' : theme.secondaryColor }}
                  >
                    Please sign in to access the internet
                  </p>

                  <div className="flex flex-wrap gap-4 justify-inherit">
                    <button
                      className="px-8 py-3 rounded-lg font-semibold text-white shadow-md hover:opacity-90 transition-opacity"
                      style={{ backgroundColor: theme.primaryColor }}
                    >
                      Sign In
                    </button>
                    <button
                      className="px-8 py-3 rounded-lg font-semibold hover:opacity-90 transition-opacity"
                      style={{
                        backgroundColor: 'transparent',
                        color: layout.backgroundImage ? '#ffffff' : theme.primaryColor,
                        border: `2px solid ${layout.backgroundImage ? '#ffffff' : theme.primaryColor}`,
                      }}
                    >
                      Learn More
                    </button>
                  </div>
                </div>

                {/* Footer */}
                {layout.showFooter && (
                  <div
                    className="relative z-10 w-full px-8 py-4 text-sm text-center"
                    style={{
                      color: layout.backgroundImage ? 'rgba(255,255,255,0.6)' : theme.textColor,
                      borderTop: `1px solid ${theme.primaryColor}22`,
                    }}
                  >
                    {layout.footerText}
                  </div>
                )}

                {/* Custom Footer */}
                {layout.customFooter && (
                  <div
                    className="relative z-10 w-full"
                    dangerouslySetInnerHTML={{ __html: layout.customFooter }}
                  />
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
