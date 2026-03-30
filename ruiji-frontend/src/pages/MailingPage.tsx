import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { mailingApi, EmailTemplate, EmailHistoryItem, EmailStats } from '@/api/mailingApi';
import { Mail, Plus, Edit, Trash2, RefreshCw, Send, BarChart3, History, FileText } from 'lucide-react';

export default function MailingPage() {
  const [templates, setTemplates] = useState<EmailTemplate[]>([]);
  const [history, setHistory] = useState<EmailHistoryItem[]>([]);
  const [stats, setStats] = useState<EmailStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('templates');
  const { toast } = useToast();

  // Dialog states
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [sendDialogOpen, setSendDialogOpen] = useState(false);
  const [bulkSendDialogOpen, setBulkSendDialogOpen] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<EmailTemplate | null>(null);

  // Send email form state
  const [sendEmailForm, setSendEmailForm] = useState({
    to: '',
    cc: '',
    bcc: '',
    subject: '',
    body: '',
    templateId: '',
  });

  // Bulk send form state
  const [bulkSendForm, setBulkSendForm] = useState({
    templateId: '',
    recipients: '', // Format: email1,var1,val1;email2,var2,val2
  });

  // Form states
  const [templateForm, setTemplateForm] = useState({
    name: '',
    subject: '',
    body: '',
    variables: '',
  });

  const fetchMailingData = async () => {
    try {
      setLoading(true);
      console.log('🔵 [MailingPage] Starting fetch...');
      
      const [templatesData, historyData, statsData] = await Promise.all([
        mailingApi.listTemplates(),
        mailingApi.getHistory({ limit: 10 }),
        mailingApi.getStats(),
      ]);

      console.log('🟢 [MailingPage] Data received:', {
        templates: templatesData,
        history: historyData,
        stats: statsData
      });

      // Map templates to ensure they have proper IDs
      const rawTemplates = templatesData.templates || [];
      const mappedTemplates = rawTemplates.map(t => ({
        ...t,
        id: t.id || (t as any)._id || `template-${t.name?.replace(/\s+/g, '-').toLowerCase()}`
      }));
      
      console.log('✅ Mapped templates:', mappedTemplates);
      
      setTemplates(mappedTemplates);
      setHistory(historyData.history || []);
      setStats(statsData || null);
      
      console.log('✅ [MailingPage] State updated, loading=false');
    } catch (error: any) {
      console.error('❌ [MailingPage] Error fetching data:', error);
      toast({
        title: 'Error',
        description: error.message || 'Failed to fetch mailing data',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMailingData();
  }, []);

  const handleCreateTemplate = async () => {
    try {
      await mailingApi.createTemplate({
        name: templateForm.name,
        subject: templateForm.subject,
        body: templateForm.body,
        variables: templateForm.variables.split(',').map(v => v.trim()).filter(Boolean),
      });

      toast({
        title: 'Success',
        description: 'Template created successfully',
      });

      setCreateDialogOpen(false);
      setTemplateForm({ name: '', subject: '', body: '', variables: '' });
      fetchMailingData();
    } catch (error: any) {
      const status = error.response?.status;
      const backendMsg = error.response?.data?.message;
      let description = 'Failed to create template';
      if (status === 409) {
        description = `A template named "${templateForm.name}" already exists. Please use a different name.`;
      } else if (backendMsg) {
        description = Array.isArray(backendMsg) ? backendMsg.join(', ') : backendMsg;
      } else if (error.message) {
        description = error.message;
      }
      toast({
        title: status === 409 ? 'Duplicate Name' : 'Error',
        description,
        variant: 'destructive',
      });
    }
  };

  const handleUpdateTemplate = async () => {
    if (!selectedTemplate) return;

    try {
      await mailingApi.updateTemplate(selectedTemplate.id, {
        name: templateForm.name,
        subject: templateForm.subject,
        body: templateForm.body,
        variables: templateForm.variables.split(',').map(v => v.trim()).filter(Boolean),
      });

      toast({
        title: 'Success',
        description: 'Template updated successfully',
      });

      setEditDialogOpen(false);
      setSelectedTemplate(null);
      setTemplateForm({ name: '', subject: '', body: '', variables: '' });
      fetchMailingData();
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to update template',
        variant: 'destructive',
      });
    }
  };

  const handleDeleteTemplate = async (id: string) => {
    if (!confirm('Are you sure you want to delete this template?')) return;

    try {
      await mailingApi.deleteTemplate(id);
      toast({
        title: 'Success',
        description: 'Template deleted successfully',
      });
      fetchMailingData();
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to delete template',
        variant: 'destructive',
      });
    }
  };

  const handleEditClick = (template: EmailTemplate) => {
    setSelectedTemplate(template);
    setTemplateForm({
      name: template.name,
      subject: template.subject,
      body: template.body,
      variables: template.variables?.join(', ') || '',
    });
    setEditDialogOpen(true);
  };

  const handleSendEmail = async () => {
    try {
      // Find the selected template to get its name
      let selectedTemplate;
      if (sendEmailForm.templateId) {
        selectedTemplate = templates.find(t => t.id === sendEmailForm.templateId);
        
        if (!selectedTemplate) {
          toast({
            title: 'Error',
            description: 'Selected template not found',
            variant: 'destructive',
          });
          return;
        }
      }

      // Validate email address
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      const toEmail = sendEmailForm.to.split(',')[0].trim();
      
      if (!emailRegex.test(toEmail)) {
        toast({
          title: 'Error',
          description: 'Please enter a valid email address (e.g., user@example.com)',
          variant: 'destructive',
        });
        return;
      }

      // Build payload according to backend requirements
      const payload: any = {
        templateName: selectedTemplate ? selectedTemplate.name : undefined,
        to: toEmail,  // Single valid email
      };

      // Add variables if template has them
      if (selectedTemplate?.variables && selectedTemplate.variables.length > 0) {
        const vars: Record<string, string> = {};
        // You could extract variables from form if needed
        // For now, we'll send empty and let backend use defaults
        payload.variables = vars;
      }

      console.log('📧 Sending email with:', { ...payload, templateName: selectedTemplate?.name });
      console.log('🔍 Selected template details:', selectedTemplate);
      console.log('🔍 All available templates:', templates.map(t => ({ id: t.id, name: t.name })));
      console.log('📨 Full payload:', JSON.stringify(payload, null, 2));

      await mailingApi.sendEmail(payload);

      toast({
        title: 'Success',
        description: 'Email sent successfully',
      });

      setSendDialogOpen(false);
      setSendEmailForm({ to: '', cc: '', bcc: '', subject: '', body: '', templateId: '' });
      fetchMailingData();
    } catch (error: any) {
      console.error('❌ Send email error:', error);
      
      // Extract detailed error from response
      let errorMessage = 'Failed to send email';
      if (error.response) {
        console.error('🔴 Response status:', error.response.status);
        console.error('🔴 Response data:', error.response.data);
        
        if (error.response.status === 400) {
          errorMessage = error.response.data?.message || 'Bad Request - Check template or email format';
          console.error('400 Error details:', JSON.stringify(error.response.data, null, 2));
        } else if (error.response.status === 401) {
          errorMessage = 'Unauthorized - Please login again';
        } else if (error.response.status === 403) {
          errorMessage = 'Forbidden - Admin access required';
        } else if (error.response.status === 404) {
          errorMessage = 'Template not found';
        } else if (error.response.status === 500) {
          errorMessage = 'Internal Server Error - Check backend logs';
        }
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      toast({
        title: 'Error',
        description: errorMessage,
        variant: 'destructive',
      });
    }
  };

  const handleBulkSend = async () => {
    if (!bulkSendForm.templateId) {
      toast({
        title: 'Error',
        description: 'Please select a template',
        variant: 'destructive',
      });
      return;
    }

    // Check if templates are loaded
    if (templates.length === 0) {
      toast({
        title: 'Error',
        description: 'No templates available. Please create a template first.',
        variant: 'destructive',
      });
      return;
    }

    try {
      // Find the selected template to get its name
      const selectedTemplate = templates.find(t => 
        t.id === bulkSendForm.templateId || 
        (t as any)._id === bulkSendForm.templateId
      );
      
      if (!selectedTemplate) {
        console.error('❌ Template not found!');
        console.error('Looking for ID:', bulkSendForm.templateId);
        console.error('Available templates:', templates.map(t => ({ id: t.id, name: t.name })));
        toast({
          title: 'Error',
          description: `Template not found. Available: ${templates.map(t => t.name).join(', ')}`,
          variant: 'destructive',
        });
        return;
      }

      console.log('✅ Found template:', selectedTemplate.name);

      // Parse recipients: each line is "email,name,value" or just "email"
      const recipientLines = bulkSendForm.recipients.split('\n').filter(line => line.trim());
      
      if (recipientLines.length === 0) {
        toast({
          title: 'Error',
          description: 'Please enter at least one recipient',
          variant: 'destructive',
        });
        return;
      }

      const recipients = recipientLines.map((line: string) => {
        const parts = line.split(',').map((p: string) => p.trim());
        const email = parts[0];
        const variables: Record<string, any> = {};
        
        // If there are additional parts, treat them as variable values
        if (parts.length > 1) {
          variables['userName'] = parts[1] || '';
        }
        if (parts.length > 2) {
          variables['customVar'] = parts[2] || '';
        }

        return { email, variables };
      });

      console.log('📧 Sending bulk email with:', {
        templateName: selectedTemplate.name,
        templateId: selectedTemplate.id || (selectedTemplate as any)._id,
        recipientsCount: recipients.length,
        recipients,
      });

      // Backend only accepts templateName, not templateId
      const payload = {
        templateName: selectedTemplate.name,
        recipients,
      };

      console.log('📨 Payload being sent:', payload);

      await mailingApi.sendBulkEmail(payload);

      toast({
        title: 'Success',
        description: `Bulk email sent to ${recipients.length} recipients`,
      });

      setBulkSendDialogOpen(false);
      setBulkSendForm({ templateId: '', recipients: '' });
      fetchMailingData();
    } catch (error: any) {
      console.error('❌ Bulk send error:', error);
      
      // Extract detailed error from response
      let errorMessage = 'Failed to send bulk email';
      if (error.response) {
        console.error('🔴 Response status:', error.response.status);
        console.error('🔴 Response data:', JSON.stringify(error.response.data, null, 2));
        
        if (error.response.status === 400) {
          const errorMessages = error.response.data?.message;
          if (Array.isArray(errorMessages)) {
            errorMessage = errorMessages.join(', ');
          } else {
            errorMessage = errorMessages || 'Bad Request - Check template or recipients';
          }
          console.error('400 Error details:', JSON.stringify(error.response.data, null, 2));
        } else if (error.response.status === 401) {
          errorMessage = 'Unauthorized - Please login again';
        } else if (error.response.status === 500) {
          errorMessage = 'Internal Server Error - Check backend logs';
        }
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      toast({
        title: 'Error',
        description: errorMessage,
        variant: 'destructive',
      });
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <RefreshCw className="h-8 w-8 animate-spin mx-auto mb-4 text-primary" />
          <p className="text-muted-foreground">Loading mailing data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Mailing</h1>
          <p className="text-muted-foreground mt-1">Manage email templates and campaigns</p>
        </div>
        <div className="flex gap-2">
          <Dialog open={sendDialogOpen} onOpenChange={setSendDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Send className="h-4 w-4 mr-2" />
                Send Email
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Send Email</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 pt-4 max-h-[70vh] overflow-y-auto">
                <div>
                  <label className="text-sm font-medium mb-2 block">Use Template (Optional)</label>
                  <select
                    value={sendEmailForm.templateId}
                    onChange={(e) => {
                      const template = templates.find(t => t.id === e.target.value);
                      if (template) {
                        setSendEmailForm({
                          ...sendEmailForm,
                          templateId: e.target.value,
                          subject: template.subject,
                          body: template.body,
                        });
                      } else {
                        setSendEmailForm({ ...sendEmailForm, templateId: e.target.value });
                      }
                    }}
                    className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  >
                    <option value="">No template</option>
                    {templates.map((template) => (
                      <option key={template.id} value={template.id}>
                        {template.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium mb-2 block">To (comma-separated)</label>
                  <Input
                    value={sendEmailForm.to}
                    onChange={(e) => setSendEmailForm({ ...sendEmailForm, to: e.target.value })}
                    placeholder="user1@example.com, user2@example.com"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium mb-2 block">CC (optional)</label>
                    <Input
                      value={sendEmailForm.cc}
                      onChange={(e) => setSendEmailForm({ ...sendEmailForm, cc: e.target.value })}
                      placeholder="cc@example.com"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-2 block">BCC (optional)</label>
                    <Input
                      value={sendEmailForm.bcc}
                      onChange={(e) => setSendEmailForm({ ...sendEmailForm, bcc: e.target.value })}
                      placeholder="bcc@example.com"
                    />
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium mb-2 block">Subject</label>
                  <Input
                    value={sendEmailForm.subject}
                    onChange={(e) => setSendEmailForm({ ...sendEmailForm, subject: e.target.value })}
                    placeholder="Email subject"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium mb-2 block">Body</label>
                  <Textarea
                    value={sendEmailForm.body}
                    onChange={(e) => setSendEmailForm({ ...sendEmailForm, body: e.target.value })}
                    placeholder="Email content..."
                    rows={8}
                  />
                </div>
                <Button onClick={handleSendEmail} className="w-full">
                  <Send className="h-4 w-4 mr-2" />
                  Send Email
                </Button>
              </div>
            </DialogContent>
          </Dialog>
          <Button onClick={fetchMailingData} variant="outline">
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
        </div>
      </div>

      {/* Statistics Cards */}
      {stats && (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Sent</CardTitle>
              <Mail className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.totalSent || 0}</div>
              <p className="text-xs text-muted-foreground mt-1">
                {(stats?.openRate ?? 0).toFixed(1)}% open rate
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Opened</CardTitle>
              <BarChart3 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.totalOpened || 0}</div>
              <p className="text-xs text-muted-foreground mt-1">
                {(stats?.clickRate ?? 0).toFixed(1)}% click rate
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Clicked</CardTitle>
              <FileText className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.totalClicked || 0}</div>
              <p className="text-xs text-muted-foreground mt-1">
                {(stats?.failureRate ?? 0).toFixed(1)}% failure rate
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Failed</CardTitle>
              <History className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.totalFailed || 0}</div>
              <p className="text-xs text-muted-foreground mt-1">Last 30 days</p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Main Content */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="templates">Templates</TabsTrigger>
          <TabsTrigger value="history">History</TabsTrigger>
        </TabsList>

        {/* Templates Tab */}
        <TabsContent value="templates" className="space-y-4">
          <div className="flex justify-end">
            <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Create Template
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Create Email Template</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 pt-4">
                  <div>
                    <label className="text-sm font-medium mb-2 block">Name</label>
                    <Input
                      value={templateForm.name}
                      onChange={(e) => setTemplateForm({ ...templateForm, name: e.target.value })}
                      placeholder="Welcome Email"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-2 block">Subject</label>
                    <Input
                      value={templateForm.subject}
                      onChange={(e) => setTemplateForm({ ...templateForm, subject: e.target.value })}
                      placeholder="Welcome to our platform!"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-2 block">Body</label>
                    <Textarea
                      value={templateForm.body}
                      onChange={(e) => setTemplateForm({ ...templateForm, body: e.target.value })}
                      placeholder="Hello {userName}, welcome to..."
                      rows={6}
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-2 block">Variables (comma-separated)</label>
                    <Input
                      value={templateForm.variables}
                      onChange={(e) => setTemplateForm({ ...templateForm, variables: e.target.value })}
                      placeholder="userName, platform, date"
                    />
                  </div>
                  <Button onClick={handleCreateTemplate} className="w-full">
                    Create Template
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Email Templates</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Subject</TableHead>
                    <TableHead>Variables</TableHead>
                    <TableHead>Created</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {templates.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center text-muted-foreground py-8">
                        No templates yet. Create your first template!
                      </TableCell>
                    </TableRow>
                  ) : (
                    templates.map((template) => (
                      <TableRow key={template.id}>
                        <TableCell className="font-medium">{template.name}</TableCell>
                        <TableCell>{template.subject}</TableCell>
                        <TableCell>
                          {template.variables && template.variables.length > 0 ? (
                            <div className="flex gap-1 flex-wrap">
                              {template.variables.map((variable, idx) => (
                                <Badge key={idx} variant="secondary" className="text-xs">
                                  {variable}
                                </Badge>
                              ))}
                            </div>
                          ) : (
                            <span className="text-muted-foreground">None</span>
                          )}
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {new Date(template.createdAt).toLocaleDateString()}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                setSelectedTemplate(template);
                                setBulkSendForm({ ...bulkSendForm, templateId: template.id });
                                setBulkSendDialogOpen(true);
                              }}
                            >
                              <Send className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleEditClick(template)}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDeleteTemplate(template.id)}
                            >
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* History Tab */}
        <TabsContent value="history">
          <Card>
            <CardHeader>
              <CardTitle>Email Sending History</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Subject</TableHead>
                    <TableHead>Recipients</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Opened</TableHead>
                    <TableHead>Clicked</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {history.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                        No email history yet
                      </TableCell>
                    </TableRow>
                  ) : (
                    history.map((item) => (
                      <TableRow key={item.id}>
                        <TableCell className="text-muted-foreground">
                          {new Date(item.sentAt).toLocaleString()}
                        </TableCell>
                        <TableCell className="font-medium">{item.subject}</TableCell>
                        <TableCell>{item.to.join(', ')}</TableCell>
                        <TableCell>
                          <Badge
                            variant={
                              item.status === 'sent'
                                ? 'default'
                                : item.status === 'failed'
                                ? 'destructive'
                                : 'secondary'
                            }
                          >
                            {item.status}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {item.openedAt ? (
                            <Badge variant="outline" className="text-green-600">
                              Yes
                            </Badge>
                          ) : (
                            <span className="text-muted-foreground">No</span>
                          )}
                        </TableCell>
                        <TableCell>
                          {item.clickedAt ? (
                            <Badge variant="outline" className="text-blue-600">
                              Yes
                            </Badge>
                          ) : (
                            <span className="text-muted-foreground">No</span>
                          )}
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Edit Dialog */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Email Template</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-4">
            <div>
              <label className="text-sm font-medium mb-2 block">Name</label>
              <Input
                value={templateForm.name}
                onChange={(e) => setTemplateForm({ ...templateForm, name: e.target.value })}
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-2 block">Subject</label>
              <Input
                value={templateForm.subject}
                onChange={(e) => setTemplateForm({ ...templateForm, subject: e.target.value })}
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-2 block">Body</label>
              <Textarea
                value={templateForm.body}
                onChange={(e) => setTemplateForm({ ...templateForm, body: e.target.value })}
                rows={6}
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-2 block">Variables (comma-separated)</label>
              <Input
                value={templateForm.variables}
                onChange={(e) => setTemplateForm({ ...templateForm, variables: e.target.value })}
              />
            </div>
            <Button onClick={handleUpdateTemplate} className="w-full">
              Update Template
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Send Email Dialog */}
      <Dialog open={sendDialogOpen} onOpenChange={setSendDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Send Email</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-4 max-h-[70vh] overflow-y-auto">
            <div>
              <label className="text-sm font-medium mb-2 block">Use Template (Optional)</label>
              <select
                value={sendEmailForm.templateId}
                onChange={(e) => {
                  const template = templates.find(t => t.id === e.target.value);
                  if (template) {
                    setSendEmailForm({
                      ...sendEmailForm,
                      templateId: e.target.value,
                      subject: template.subject,
                      body: template.body,
                    });
                  } else {
                    setSendEmailForm({ ...sendEmailForm, templateId: e.target.value });
                  }
                }}
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              >
                <option value="">No template</option>
                {templates.map((template) => (
                  <option key={template.id} value={template.id}>
                    {template.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-sm font-medium mb-2 block">To (comma-separated)</label>
              <Input
                value={sendEmailForm.to}
                onChange={(e) => setSendEmailForm({ ...sendEmailForm, to: e.target.value })}
                placeholder="user1@example.com, user2@example.com"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium mb-2 block">CC (optional)</label>
                <Input
                  value={sendEmailForm.cc}
                  onChange={(e) => setSendEmailForm({ ...sendEmailForm, cc: e.target.value })}
                  placeholder="cc@example.com"
                />
              </div>
              <div>
                <label className="text-sm font-medium mb-2 block">BCC (optional)</label>
                <Input
                  value={sendEmailForm.bcc}
                  onChange={(e) => setSendEmailForm({ ...sendEmailForm, bcc: e.target.value })}
                  placeholder="bcc@example.com"
                />
              </div>
            </div>
            <div>
              <label className="text-sm font-medium mb-2 block">Subject</label>
              <Input
                value={sendEmailForm.subject}
                onChange={(e) => setSendEmailForm({ ...sendEmailForm, subject: e.target.value })}
                placeholder="Email subject"
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-2 block">Body</label>
              <Textarea
                value={sendEmailForm.body}
                onChange={(e) => setSendEmailForm({ ...sendEmailForm, body: e.target.value })}
                placeholder="Email content..."
                rows={8}
              />
            </div>
            <Button onClick={handleSendEmail} className="w-full">
              <Send className="h-4 w-4 mr-2" />
              Send Email
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Bulk Send Dialog */}
      <Dialog open={bulkSendDialogOpen} onOpenChange={setBulkSendDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Bulk Send Email</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-4 max-h-[70vh] overflow-y-auto">
            <div>
              <label className="text-sm font-medium mb-2 block">Select Template</label>
              <select
                value={bulkSendForm.templateId}
                onChange={(e) => {
                  const selectedValue = e.target.value;
                  console.log('📋 Dropdown changed - Selected ID:', selectedValue);
                  console.log('📋 All templates:', templates.map(t => ({ id: t.id, name: t.name })));
                  console.log('📋 Does ID exist in templates?', templates.some(t => t.id === selectedValue));
                  setBulkSendForm({ ...bulkSendForm, templateId: selectedValue });
                }}
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              >
                <option value="">Choose a template...</option>
                {templates.map((template) => (
                  <option key={template.id} value={template.id}>
                    {template.name} - {template.subject}
                  </option>
                ))}
              </select>
              {bulkSendForm.templateId && (
                <p className="text-xs text-muted-foreground mt-1">
                  Selected: {bulkSendForm.templateId}
                </p>
              )}
            </div>
            <div>
              <label className="text-sm font-medium mb-2 block">Recipients (one per line)</label>
              <Textarea
                value={bulkSendForm.recipients}
                onChange={(e) => setBulkSendForm({ ...bulkSendForm, recipients: e.target.value })}
                placeholder={`Format: email,name,customValue\njohn@example.com,John,Value1\nsarah@example.com,Sarah,Value2`}
                rows={8}
              />
              <p className="text-xs text-muted-foreground mt-2">
                Each line: email,optional_name,optional_value<br />
                Example:<br />
                john@example.com,John,Premium<br />
                sarah@example.com,Sarah,Basic
              </p>
            </div>
            <Button onClick={handleBulkSend} className="w-full">
              <Send className="h-4 w-4 mr-2" />
              Send Bulk Email
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
