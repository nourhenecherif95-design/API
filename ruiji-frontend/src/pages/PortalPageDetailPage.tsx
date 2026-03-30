import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { portalApi } from '@/api/portalApi';
import { PortalPage } from '@/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  ArrowLeft,
  FileText,
  Link2,
  Layers,
  Eye,
  EyeOff,
  Calendar,
  Clock,
  RefreshCw,
  Image,
  Palette,
  Layout,
  Type,
  Code2,
  Download,
  Info,
  HardDrive,
} from 'lucide-react';

export default function PortalPageDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [page, setPage] = useState<PortalPage | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const useMock = import.meta.env.VITE_USE_MOCK_DATA === 'true';
        if (useMock) {
          // try from localStorage
          const saved = localStorage.getItem('mock_pages');
          if (saved) {
            const pages: PortalPage[] = JSON.parse(saved);
            setPage(pages.find(p => p.id === id) || null);
          }
        } else {
          const pages = await portalApi.listPages({ limit: 1000 });
          const raw = pages as any[];
          const found = raw.find((p: any) => (p._id || p.id) === id);
          if (found) {
            setPage({
              id: found._id || found.id,
              name: found.title || found.name,
              slug: found.slug,
              content: found.content,
              template: found.metadata?.template || found.template,
              published: found.isPublic || found.published || false,
              publishedAt: found.publishedAt,
              createdAt: found.createdAt,
              updatedAt: found.updatedAt,
              metadata: found.metadata || {},
            } as PortalPage);
          }
        }
      } catch (e) {
        console.error('Error loading page detail:', e);
      } finally {
        setIsLoading(false);
      }
    };
    load();
  }, [id]);

  const isAsset = page?.slug?.startsWith('asset-') || page?.metadata?.type === 'asset';
  const assetUrl = page?.metadata?.fullUrl || page?.metadata?.url;

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return '—';
    return new Date(dateStr).toLocaleString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatSize = (bytes?: number) => {
    if (!bytes) return '—';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64 text-gray-400">
        <RefreshCw className="h-6 w-6 animate-spin mr-2" />
        Loading page details...
      </div>
    );
  }

  if (!page) {
    return (
      <div className="p-8 text-center">
        <p className="text-gray-500 text-lg mb-4">Page not found.</p>
        <Button variant="outline" onClick={() => navigate('/portal')}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Pages
        </Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 p-6">
      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate('/portal')}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-900"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Pages Management
          </Button>
          <span className="text-gray-300 dark:text-gray-700">|</span>
          <div className="flex items-center gap-2">
            <div className="p-2 bg-gradient-to-br from-blue-100 to-indigo-100 dark:from-blue-900/30 dark:to-indigo-900/30 rounded-lg">
              <FileText className="h-5 w-5 text-blue-600" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
              {page.name}
            </h1>
          </div>
        </div>

        {/* Status badge */}
        <div className="flex items-center gap-3">
          {page.published ? (
            <Badge className="gap-2 bg-gradient-to-r from-green-500 to-emerald-500 text-white px-4 py-2 text-sm shadow">
              <Eye className="h-4 w-4" />
              Published
            </Badge>
          ) : (
            <Badge className="gap-2 bg-gradient-to-r from-orange-400 to-amber-400 text-white px-4 py-2 text-sm shadow">
              <EyeOff className="h-4 w-4" />
              Draft
            </Badge>
          )}
          {isAsset && assetUrl && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => window.open(assetUrl, '_blank')}
              className="flex items-center gap-2 text-emerald-600 border-emerald-300 hover:bg-emerald-50"
            >
              <Download className="h-4 w-4" />
              View Asset
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Left column: main info */}
        <div className="lg:col-span-2 space-y-6">

          {/* General Info */}
          <Card className="shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base">
                <Info className="h-4 w-4 text-blue-500" />
                General Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Name */}
              <div className="flex items-start justify-between py-3 border-b last:border-0">
                <span className="text-sm font-medium text-gray-500 dark:text-gray-400 flex items-center gap-2">
                  <FileText className="h-4 w-4" />
                  Name
                </span>
                <span className="text-sm font-semibold text-gray-900 dark:text-gray-100 text-right max-w-[60%]">
                  {page.name}
                </span>
              </div>

              {/* URL Path / Slug */}
              <div className="flex items-start justify-between py-3 border-b last:border-0">
                <span className="text-sm font-medium text-gray-500 dark:text-gray-400 flex items-center gap-2">
                  <Link2 className="h-4 w-4" />
                  URL Path
                </span>
                <div className="inline-flex items-center gap-1 bg-blue-50 dark:bg-blue-900/30 px-3 py-1 rounded-lg font-mono text-sm text-blue-700 dark:text-blue-300">
                  <span className="text-gray-400">/</span>
                  {page.slug}
                </div>
              </div>

              {/* Template */}
              <div className="flex items-start justify-between py-3 border-b last:border-0">
                <span className="text-sm font-medium text-gray-500 dark:text-gray-400 flex items-center gap-2">
                  <Layers className="h-4 w-4" />
                  Template
                </span>
                {page.template ? (
                  <Badge variant="outline" className="bg-purple-50 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 border-purple-300">
                    {page.template}
                  </Badge>
                ) : (
                  <span className="text-sm text-gray-400 italic">Default Template</span>
                )}
              </div>

              {/* Status */}
              <div className="flex items-start justify-between py-3 border-b last:border-0">
                <span className="text-sm font-medium text-gray-500 dark:text-gray-400 flex items-center gap-2">
                  <Eye className="h-4 w-4" />
                  Status
                </span>
                {page.published ? (
                  <Badge className="bg-green-100 text-green-700 border border-green-300 hover:bg-green-100">
                    Published
                  </Badge>
                ) : (
                  <Badge className="bg-orange-100 text-orange-700 border border-orange-300 hover:bg-orange-100">
                    Draft
                  </Badge>
                )}
              </div>

              {/* Published At */}
              <div className="flex items-start justify-between py-3 border-b last:border-0">
                <span className="text-sm font-medium text-gray-500 dark:text-gray-400 flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  Published At
                </span>
                <span className="text-sm text-gray-700 dark:text-gray-300">
                  {page.publishedAt ? formatDate(page.publishedAt) : <span className="text-gray-400 italic">Not published yet</span>}
                </span>
              </div>

              {/* Created At */}
              <div className="flex items-start justify-between py-3 border-b last:border-0">
                <span className="text-sm font-medium text-gray-500 dark:text-gray-400 flex items-center gap-2">
                  <Clock className="h-4 w-4" />
                  Created At
                </span>
                <span className="text-sm text-gray-700 dark:text-gray-300">
                  {formatDate(page.createdAt)}
                </span>
              </div>

              {/* Updated At */}
              <div className="flex items-start justify-between py-3">
                <span className="text-sm font-medium text-gray-500 dark:text-gray-400 flex items-center gap-2">
                  <RefreshCw className="h-4 w-4" />
                  Last Updated
                </span>
                <span className="text-sm text-gray-700 dark:text-gray-300">
                  {formatDate(page.updatedAt)}
                </span>
              </div>
            </CardContent>
          </Card>

          {/* Content */}
          {page.content && !isAsset && (
            <Card className="shadow-sm">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-base">
                  <Code2 className="h-4 w-4 text-indigo-500" />
                  Page Content
                </CardTitle>
              </CardHeader>
              <CardContent>
                <pre className="bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg p-4 text-xs text-gray-700 dark:text-gray-300 overflow-auto max-h-64 whitespace-pre-wrap break-all">
                  {page.content}
                </pre>
              </CardContent>
            </Card>
          )}

          {/* Asset Preview */}
          {isAsset && assetUrl && (
            <Card className="shadow-sm">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-base">
                  <Image className="h-4 w-4 text-emerald-500" />
                  Asset Preview
                </CardTitle>
              </CardHeader>
              <CardContent>
                {(page.metadata?.mimeType?.startsWith('image/') || /\.(jpg|jpeg|png|gif|webp|svg)$/i.test(assetUrl)) ? (
                  <div className="rounded-lg overflow-hidden border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 flex items-center justify-center p-4">
                    <img
                      src={assetUrl}
                      alt={page.name}
                      className="max-h-64 max-w-full rounded-lg object-contain shadow"
                      onError={(e) => {
                        (e.target as HTMLImageElement).style.display = 'none';
                      }}
                    />
                  </div>
                ) : (
                  <div className="flex items-center gap-3 bg-gray-50 dark:bg-gray-900 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
                    <HardDrive className="h-8 w-8 text-gray-400" />
                    <div>
                      <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Binary file — cannot preview</p>
                      <a href={assetUrl} target="_blank" rel="noreferrer" className="text-xs text-blue-600 underline">Open file</a>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>

        {/* Right column: metadata */}
        <div className="space-y-6">

          {/* Page ID */}
          <Card className="shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base">
                <Info className="h-4 w-4 text-gray-400" />
                Identifiers
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <p className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-1">Page ID</p>
                <p className="font-mono text-xs text-gray-700 dark:text-gray-300 bg-gray-50 dark:bg-gray-900 rounded px-2 py-1 break-all border border-gray-200 dark:border-gray-700">
                  {page.id}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-1">Slug</p>
                <p className="font-mono text-xs text-gray-700 dark:text-gray-300 bg-gray-50 dark:bg-gray-900 rounded px-2 py-1 break-all border border-gray-200 dark:border-gray-700">
                  {page.slug}
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Theme Metadata */}
          {(page.metadata?.primaryColor || page.metadata?.fontFamily || page.metadata?.layout) && (
            <Card className="shadow-sm">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-base">
                  <Palette className="h-4 w-4 text-pink-500" />
                  Theme & Layout
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {page.metadata?.primaryColor && (
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-500 flex items-center gap-1">
                      <Palette className="h-3 w-3" /> Primary
                    </span>
                    <div className="flex items-center gap-2">
                      <div className="w-5 h-5 rounded-full border shadow-sm" style={{ backgroundColor: page.metadata.primaryColor }} />
                      <span className="font-mono text-xs text-gray-600 dark:text-gray-300">{page.metadata.primaryColor}</span>
                    </div>
                  </div>
                )}
                {page.metadata?.secondaryColor && (
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-500 flex items-center gap-1">
                      <Palette className="h-3 w-3" /> Secondary
                    </span>
                    <div className="flex items-center gap-2">
                      <div className="w-5 h-5 rounded-full border shadow-sm" style={{ backgroundColor: page.metadata.secondaryColor }} />
                      <span className="font-mono text-xs text-gray-600 dark:text-gray-300">{page.metadata.secondaryColor}</span>
                    </div>
                  </div>
                )}
                {page.metadata?.backgroundColor && (
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-500 flex items-center gap-1">
                      <Palette className="h-3 w-3" /> Background
                    </span>
                    <div className="flex items-center gap-2">
                      <div className="w-5 h-5 rounded-full border shadow-sm" style={{ backgroundColor: page.metadata.backgroundColor }} />
                      <span className="font-mono text-xs text-gray-600 dark:text-gray-300">{page.metadata.backgroundColor}</span>
                    </div>
                  </div>
                )}
                {page.metadata?.textColor && (
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-500 flex items-center gap-1">
                      <Type className="h-3 w-3" /> Text
                    </span>
                    <div className="flex items-center gap-2">
                      <div className="w-5 h-5 rounded-full border shadow-sm" style={{ backgroundColor: page.metadata.textColor }} />
                      <span className="font-mono text-xs text-gray-600 dark:text-gray-300">{page.metadata.textColor}</span>
                    </div>
                  </div>
                )}
                {page.metadata?.fontFamily && (
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-500 flex items-center gap-1">
                      <Type className="h-3 w-3" /> Font
                    </span>
                    <span className="text-xs font-mono text-gray-700 dark:text-gray-300">{page.metadata.fontFamily}</span>
                  </div>
                )}
                {page.metadata?.layout && (
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-500 flex items-center gap-1">
                      <Layout className="h-3 w-3" /> Layout
                    </span>
                    <span className="text-xs font-medium capitalize text-gray-700 dark:text-gray-300">{page.metadata.layout}</span>
                  </div>
                )}
                {page.metadata?.logoUrl && (
                  <div>
                    <p className="text-xs text-gray-500 flex items-center gap-1 mb-1">
                      <Image className="h-3 w-3" /> Logo
                    </p>
                    <img
                      src={page.metadata.logoUrl}
                      alt="Logo"
                      className="h-8 max-w-full rounded border border-gray-200"
                      onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                    />
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Asset Metadata */}
          {isAsset && (
            <Card className="shadow-sm">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-base">
                  <HardDrive className="h-4 w-4 text-emerald-500" />
                  Asset Info
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {page.metadata?.originalName && (
                  <div>
                    <p className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-1">Original Name</p>
                    <p className="text-sm text-gray-700 dark:text-gray-300 break-all">{page.metadata.originalName}</p>
                  </div>
                )}
                {page.metadata?.filename && (
                  <div>
                    <p className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-1">Stored Filename</p>
                    <p className="font-mono text-xs text-gray-600 dark:text-gray-400 break-all bg-gray-50 dark:bg-gray-900 rounded px-2 py-1 border border-gray-200 dark:border-gray-700">
                      {page.metadata.filename}
                    </p>
                  </div>
                )}
                {page.metadata?.mimeType && (
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-500">MIME Type</span>
                    <Badge variant="outline" className="font-mono text-xs">{page.metadata.mimeType}</Badge>
                  </div>
                )}
                {page.metadata?.size !== undefined && (
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-500">File Size</span>
                    <span className="text-xs font-medium text-gray-700 dark:text-gray-300">{formatSize(page.metadata.size)}</span>
                  </div>
                )}
                {assetUrl && (
                  <div>
                    <p className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-1">URL</p>
                    <p className="font-mono text-xs text-blue-600 break-all">{assetUrl}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

        </div>
      </div>
    </div>
  );
}
