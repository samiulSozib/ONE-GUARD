// app/admin/crf-settings/page.tsx

'use client';

import { useEffect, useState } from 'react';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Loader2,
  Save,
  Upload,
  FileText,
  Eye,
  Plus,
  Edit,
  Trash2,
  X,
} from 'lucide-react';

import { useAppDispatch } from '@/hooks/useAppDispatch';
import { useAppSelector } from '@/hooks/useAppSelector';

import {
  fetchCrfSettings,
  updateCrfFile,
  updatePageHeader,
  addItem,
  updateItem,
  deleteItem,
  updateFooter,
  updateSubmitButton,
} from '@/store/slices/crfSettingsSlice';

import SweetAlertService from '@/lib/sweetAlert';

interface ItemDialogState {
  open: boolean;
  section: string;
  item: any | null;
  isEdit: boolean;
  editIndex?: number;
}

interface DeleteDialogState {
  open: boolean;
  section: string;
  itemId: string;
}

// Type definitions for section config
interface SectionConfig {
  type: 'string-array' | 'object-array' | 'object';
  idField?: string | null;
}

// Section configurations with proper typing
const sectionConfig: Record<string, SectionConfig> = {
  // String arrays
  facility_types: { type: 'string-array' },
  gender_options: { type: 'string-array' },

  // Object arrays with 'id' field
  security_concerns: { type: 'object-array', idField: 'id' },
  requested_services: { type: 'object-array', idField: 'id' },
  days_of_week: { type: 'object-array', idField: 'id' },
  shift_options: { type: 'object-array', idField: 'id' },
  duration_options: { type: 'object-array', idField: 'id' },
  equipment_options: { type: 'object-array', idField: 'id' },
  payment_methods: { type: 'object-array', idField: 'id' },
  billing_frequencies: { type: 'object-array', idField: 'id' },

  // Object arrays with 'key' field
  client_info_labels: { type: 'object-array', idField: 'key' },
  facility_info: { type: 'object-array', idField: 'key' },
  staffing_requirements: { type: 'object-array', idField: 'key' },
  schedule_coverage: { type: 'object-array', idField: 'key' },
  access_site_details: { type: 'object-array', idField: 'key' },
  payment_preferences: { type: 'object-array', idField: 'key' },

  // Object sections (handled in General tab)
  additional_notes: { type: 'object' },
  client_confirmation: { type: 'object' },
};

// Field definition interface
interface DialogField {
  key: string;
  label: string;
  type: 'text' | 'boolean';
  required: boolean;
  autoGenerate?: boolean;
}

// Helper to generate ID from label
const generateId = (label: string): string => {
  return label
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '_')
    .replace(/_+/g, '_')
    .replace(/^_|_$/g, '');
};

// Helper to get field definitions for dialog
const getDialogFields = (section: string): DialogField[] => {
  const config = sectionConfig[section];

  if (!config) return [];

  if (config.type === 'string-array') {
    return [{ key: 'value', label: 'Value', type: 'text', required: true }];
  }

  if (config.type === 'object-array') {
    const fields: DialogField[] = [];

    // Common fields for object arrays
    if (['client_info_labels', 'facility_info', 'staffing_requirements',
         'schedule_coverage', 'payment_preferences', 'access_site_details'].includes(section)) {
      fields.push(
        { key: 'key', label: 'Key', type: 'text', required: true, autoGenerate: true },
        { key: 'label', label: 'Label', type: 'text', required: true },
        { key: 'placeholder', label: 'Placeholder', type: 'text', required: false },
        { key: 'required', label: 'Required', type: 'boolean', required: false }
      );
    } else if (['security_concerns', 'requested_services', 'days_of_week',
                'shift_options', 'duration_options', 'equipment_options',
                'payment_methods', 'billing_frequencies'].includes(section)) {
      fields.push(
        { key: 'id', label: 'ID', type: 'text', required: true, autoGenerate: true },
        { key: 'label', label: 'Label', type: 'text', required: true }
      );
    }

    return fields;
  }

  return [];
};

export default function CrfSettingsPage() {
  const dispatch = useAppDispatch();
  const { data, loading } = useAppSelector((state) => state.crfSettings);

  // State for file uploads
  const [crfFile, setCrfFile] = useState<File | null>(null);
  const [bannerImage, setBannerImage] = useState<File | null>(null);
  const [bannerPreview, setBannerPreview] = useState<string | null>(null);

  // State for dialogs
  const [itemDialog, setItemDialog] = useState<ItemDialogState>({
    open: false,
    section: '',
    item: null,
    isEdit: false,
    editIndex: undefined,
  });

  const [deleteDialog, setDeleteDialog] = useState<DeleteDialogState>({
    open: false,
    section: '',
    itemId: '',
  });

  const [submitting, setSubmitting] = useState(false);
  const [activeTab, setActiveTab] = useState('general');

  useEffect(() => {
    dispatch(fetchCrfSettings());
  }, [dispatch]);

  // Handle file changes
  const handleCrfFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setCrfFile(f);
  };

  const handleBannerImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setBannerImage(f);
    const reader = new FileReader();
    reader.onloadend = () => {
      setBannerPreview(reader.result as string);
    };
    reader.readAsDataURL(f);
  };

  // Submit handlers
  const handleSubmitCrfFile = async () => {
    if (!crfFile) {
      SweetAlertService.error('Error', 'Please select a file');
      return;
    }

    try {
      setSubmitting(true);
      const formData = new FormData();
      formData.append('crf_file', crfFile);
      await dispatch(updateCrfFile(formData)).unwrap();
      SweetAlertService.success('Success', 'CRF file updated successfully');
      dispatch(fetchCrfSettings());
      setCrfFile(null);
    } catch (err) {
      SweetAlertService.error('Error', 'Failed to update CRF file');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmitBanner = async () => {
    if (!bannerImage) {
      SweetAlertService.error('Error', 'Please select an image');
      return;
    }

    try {
      setSubmitting(true);
      const formData = new FormData();
      formData.append('banner_image', bannerImage);
      await dispatch(updatePageHeader(formData)).unwrap();
      SweetAlertService.success('Success', 'Banner updated successfully');
      dispatch(fetchCrfSettings());
      setBannerImage(null);
      setBannerPreview(null);
    } catch (err) {
      SweetAlertService.error('Error', 'Failed to update banner');
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateTitle = async (title: string) => {
    try {
      setSubmitting(true);
      const formData = new FormData();
      formData.append('title', title);
      await dispatch(updatePageHeader(formData)).unwrap();
      SweetAlertService.success('Success', 'Title updated successfully');
      dispatch(fetchCrfSettings());
    } catch (err) {
      SweetAlertService.error('Error', 'Failed to update title');
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateFooter = async (footerText: string) => {
    try {
      setSubmitting(true);
      await dispatch(updateFooter({ footer_text: footerText })).unwrap();
      SweetAlertService.success('Success', 'Footer updated successfully');
      dispatch(fetchCrfSettings());
    } catch (err) {
      SweetAlertService.error('Error', 'Failed to update footer');
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateSubmitButton = async (buttonText: string) => {
    try {
      setSubmitting(true);
      await dispatch(updateSubmitButton({ submit_button_text: buttonText })).unwrap();
      SweetAlertService.success('Success', 'Submit button updated successfully');
      dispatch(fetchCrfSettings());
    } catch (err) {
      SweetAlertService.error('Error', 'Failed to update submit button');
    } finally {
      setSubmitting(false);
    }
  };

  // Handle object section updates (additional_notes, client_confirmation)
  const handleUpdateObjectSection = async (section: string, key: string, value: string) => {
    try {
      setSubmitting(true);
      const currentData = data?.[section as keyof typeof data] as any || {};
      const updatedData = { ...currentData, [key]: value };
      await dispatch(updateItem({
        section,
        itemId: '0',
        item: updatedData
      })).unwrap();
      SweetAlertService.success('Success', 'Updated successfully');
      dispatch(fetchCrfSettings());
    } catch (err) {
      SweetAlertService.error('Error', 'Failed to update');
    } finally {
      setSubmitting(false);
    }
  };

  // Handle add item
  const handleAddItem = async (section: string, item: any) => {
    try {
      setSubmitting(true);
      await dispatch(addItem({ section, item })).unwrap();
      SweetAlertService.success('Success', 'Item added successfully');
      dispatch(fetchCrfSettings());
      setItemDialog({ open: false, section: '', item: null, isEdit: false, editIndex: undefined });
    } catch (err) {
      console.error('Add item error:', err);
      SweetAlertService.error('Error', 'Failed to add item');
    } finally {
      setSubmitting(false);
    }
  };

  // Handle update item
  const handleUpdateItem = async (section: string, itemId: string, item: any) => {
    try {
      setSubmitting(true);
      await dispatch(updateItem({ section, itemId, item })).unwrap();
      SweetAlertService.success('Success', 'Item updated successfully');
      dispatch(fetchCrfSettings());
      setItemDialog({ open: false, section: '', item: null, isEdit: false, editIndex: undefined });
    } catch (err) {
      console.error('Update error:', err);
      SweetAlertService.error('Error', 'Failed to update item');
    } finally {
      setSubmitting(false);
    }
  };

  // Handle delete item
  const handleDeleteItem = async (section: string, itemId: string) => {
    try {
      setSubmitting(true);
      await dispatch(deleteItem({ section, itemId })).unwrap();
      SweetAlertService.success('Success', 'Item deleted successfully');
      dispatch(fetchCrfSettings());
      setDeleteDialog({ open: false, section: '', itemId: '' });
    } catch (err) {
      SweetAlertService.error('Error', 'Failed to delete item');
    } finally {
      setSubmitting(false);
    }
  };

  // Open add dialog
  const openAddDialog = (section: string) => {
    const fields = getDialogFields(section);
    const initialItem: any = {};
    fields.forEach(field => {
      if (field.type === 'boolean') {
        initialItem[field.key] = false;
      } else if (field.type === 'text') {
        initialItem[field.key] = '';
      }
    });
    setItemDialog({
      open: true,
      section,
      item: initialItem,
      isEdit: false,
      editIndex: undefined,
    });
  };

  // Open edit dialog
  const openEditDialog = (section: string, item: any, index?: number) => {
    const config = sectionConfig[section];

    if (config?.type === 'string-array') {
      setItemDialog({
        open: true,
        section,
        item: { value: item },
        isEdit: true,
        editIndex: index,
      });
    } else {
      setItemDialog({
        open: true,
        section,
        item: { ...item },
        isEdit: true,
        editIndex: index,
      });
    }
  };

  // Render list items
  const renderListItems = (items: any[], section: string) => {
    if (!items || items.length === 0) {
      return (
        <div className="text-center py-8 text-gray-500">
          No items found. Click &quot;Add New&quot; to create one.
        </div>
      );
    }

    const config = sectionConfig[section];
    const isStringArray = config?.type === 'string-array';
    const idField = config?.idField || 'id';

    let displayFields: string[] = [];
    if (isStringArray) {
      displayFields = ['value'];
    } else if (section === 'client_info_labels' || section === 'facility_info' ||
               section === 'staffing_requirements' || section === 'schedule_coverage' ||
               section === 'payment_preferences' || section === 'access_site_details') {
      displayFields = ['key', 'label', 'placeholder', 'required'];
    } else {
      displayFields = ['id', 'label'];
    }

    return (
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>#</TableHead>
            {displayFields.map(field => (
              <TableHead key={field} className="capitalize">{field}</TableHead>
            ))}
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.map((item, index) => {
            const itemId = isStringArray ? item : String(item[idField] || index);

            return (
              <TableRow key={isStringArray ? `${index}-${item}` : itemId}>
                <TableCell>{index + 1}</TableCell>
                {displayFields.map(field => {
                  let value = item;
                  if (!isStringArray) {
                    value = item[field];
                  }

                  if (field === 'required' && typeof value === 'boolean') {
                    return (
                      <TableCell key={field}>
                        <Badge variant={value ? 'default' : 'outline'}>
                          {value ? 'Yes' : 'No'}
                        </Badge>
                      </TableCell>
                    );
                  }

                  return (
                    <TableCell key={field}>
                      {value || '-'}
                    </TableCell>
                  );
                })}
                <TableCell className="text-right">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => openEditDialog(section, item, index)}
                  >
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setDeleteDialog({
                        open: true,
                        section,
                        itemId: isStringArray ? item : String(item[idField]),
                      });
                    }}
                  >
                    <Trash2 className="h-4 w-4 text-red-500" />
                  </Button>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    );
  };

  // Handle dialog save
  const handleDialogSave = () => {
    const config = sectionConfig[itemDialog.section];
    const fields = getDialogFields(itemDialog.section);
    const updatedItem: any = {};

    // Collect all field values
    let hasError = false;
    fields.forEach(field => {
      if (config?.type === 'string-array') {
        const input = document.getElementById(`dialog-${field.key}`) as HTMLInputElement;
        if (input) {
          updatedItem[field.key] = input.value;
          if (field.required && !input.value.trim()) {
            hasError = true;
          }
        }
        return;
      }

      if (field.type === 'boolean') {
        updatedItem[field.key] = itemDialog.item[field.key] ?? false;
      } else {
        const input = document.getElementById(`dialog-${field.key}`) as HTMLInputElement;
        if (input) {
          updatedItem[field.key] = input.value;
          if (field.required && !input.value.trim()) {
            hasError = true;
          }
        }
      }
    });

    if (hasError) {
      SweetAlertService.error('Error', 'Please fill in all required fields');
      return;
    }

    // Handle string arrays (facility_types, gender_options)
    if (config?.type === 'string-array') {
      const newValue = updatedItem.value;

      if (itemDialog.isEdit) {
        const currentItems = data?.[itemDialog.section as keyof typeof data] as any[] || [];

        if (itemDialog.editIndex !== undefined && itemDialog.editIndex < currentItems.length) {
          const oldValue = currentItems[itemDialog.editIndex];
          handleUpdateItem(itemDialog.section, oldValue, newValue);
        } else {
          SweetAlertService.error('Error', 'Item not found for update');
        }
      } else {
        handleAddItem(itemDialog.section, newValue);
      }
      return;
    }

    // Handle object arrays
    const idField = config?.idField;
    const payload = { ...updatedItem };

    if (itemDialog.isEdit) {
      const fieldsToSend: any = {};
      Object.keys(payload).forEach(key => {
        if (key !== idField) {
          fieldsToSend[key] = payload[key];
        }
      });

      const itemId = String(itemDialog.item[idField || 'id'] || '');

      if (!itemId) {
        SweetAlertService.error('Error', 'Item ID not found for update');
        return;
      }

      handleUpdateItem(itemDialog.section, itemId, fieldsToSend);
    } else {
      handleAddItem(itemDialog.section, payload);
    }
  };

  if (loading && !data) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <Loader2 className="h-10 w-10 animate-spin text-gray-500" />
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* HEADER */}
      <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">CRF Settings</h1>
          <p className="text-gray-600 text-sm">
            Manage CRF form configuration, labels, and dropdown options
          </p>
        </div>
        <Badge variant="outline">
          Last updated: {data?.updatedAt ? new Date(data.updatedAt).toLocaleString() : 'Never'}
        </Badge>
      </div>

      <Separator />

      {/* TABS */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-2">
          <TabsTrigger value="general">General</TabsTrigger>
          <TabsTrigger value="client-info">Client Info</TabsTrigger>
          <TabsTrigger value="facility">Facility</TabsTrigger>
          <TabsTrigger value="security">Security</TabsTrigger>
          <TabsTrigger value="services">Services</TabsTrigger>
          <TabsTrigger value="staffing">Staffing</TabsTrigger>
          <TabsTrigger value="schedule">Schedule</TabsTrigger>
          <TabsTrigger value="payment">Payment</TabsTrigger>
        </TabsList>

        {/* GENERAL TAB - INLINE EDITING ONLY */}
        <TabsContent value="general" className="space-y-6 mt-6">
          {/* Title Management */}
          <Card>
            <CardHeader>
              <CardTitle>Page Title</CardTitle>
              <CardDescription>Update the main title of the CRF form page</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex gap-4">
                <Input
                  defaultValue={data?.title || ''}
                  placeholder="Enter page title"
                  className="flex-1"
                  id="page-title"
                />
                <Button
                  onClick={() => {
                    const title = (document.getElementById('page-title') as HTMLInputElement)?.value;
                    if (title) handleUpdateTitle(title);
                  }}
                  disabled={submitting}
                >
                  <Save className="h-4 w-4 mr-2" />
                  Update Title
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Banner Image */}
          <Card>
            <CardHeader>
              <CardTitle>Banner Image</CardTitle>
              <CardDescription>Upload a banner image for the CRF form</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {data?.banner_image && (
                <div className="relative">
                  <img
                    src={data.banner_image}
                    alt="Current banner"
                    className="max-h-40 object-contain border rounded-lg p-2"
                  />
                  <Badge variant="outline" className="absolute top-2 right-2">
                    Current
                  </Badge>
                </div>
              )}
              <div className="space-y-2">
                <Label>Upload New Banner</Label>
                <Input
                  type="file"
                  accept="image/*"
                  onChange={handleBannerImageChange}
                />
                {bannerPreview && (
                  <div className="relative">
                    <img
                      src={bannerPreview}
                      alt="Preview"
                      className="max-h-40 object-contain border rounded-lg p-2"
                    />
                    <Button
                      variant="ghost"
                      size="sm"
                      className="absolute top-2 right-2"
                      onClick={() => {
                        setBannerImage(null);
                        setBannerPreview(null);
                      }}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                )}
              </div>
            </CardContent>
            <CardFooter>
              <Button
                onClick={handleSubmitBanner}
                disabled={!bannerImage || submitting}
              >
                <Upload className="h-4 w-4 mr-2" />
                Upload Banner
              </Button>
            </CardFooter>
          </Card>

          {/* CRF File */}
          <Card>
            <CardHeader>
              <CardTitle>CRF Document</CardTitle>
              <CardDescription>Upload the CRF template document</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {data?.crf_file && (
                <div className="flex items-center justify-between p-3 border rounded-lg bg-gray-50">
                  <div className="flex items-center gap-2">
                    <FileText className="h-4 w-4 text-gray-600" />
                    <span className="text-sm">CRF Document</span>
                  </div>
                  <a
                    href={data.crf_file}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 text-blue-600 text-sm hover:underline"
                  >
                    <Eye className="h-4 w-4" />
                    View
                  </a>
                </div>
              )}
              <div className="space-y-2">
                <Label>Upload New CRF File</Label>
                <Input
                  type="file"
                  accept=".pdf,.doc,.docx"
                  onChange={handleCrfFileChange}
                />
                {crfFile && (
                  <div className="text-sm text-gray-600 flex items-center gap-2">
                    <Upload className="h-4 w-4" />
                    Selected: {crfFile.name}
                  </div>
                )}
              </div>
            </CardContent>
            <CardFooter>
              <Button
                onClick={handleSubmitCrfFile}
                disabled={!crfFile || submitting}
              >
                <Save className="h-4 w-4 mr-2" />
                Update CRF File
              </Button>
            </CardFooter>
          </Card>

          {/* Footer & Submit Button */}
          <Card>
            <CardHeader>
              <CardTitle>Footer & Submit Button</CardTitle>
              <CardDescription>Customize the footer text and submit button</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Footer Text</Label>
                <Textarea
                  defaultValue={data?.footer_text || ''}
                  placeholder="Enter footer text"
                  className="min-h-[80px]"
                  id="footer-text"
                />
                <Button
                  onClick={() => {
                    const text = (document.getElementById('footer-text') as HTMLTextAreaElement)?.value;
                    if (text) handleUpdateFooter(text);
                  }}
                  disabled={submitting}
                >
                  <Save className="h-4 w-4 mr-2" />
                  Update Footer
                </Button>
              </div>
              <Separator />
              <div className="space-y-2">
                <Label>Submit Button Text</Label>
                <Input
                  defaultValue={data?.submit_button_text || ''}
                  placeholder="Enter submit button text"
                  id="submit-button-text"
                />
                <Button
                  onClick={() => {
                    const text = (document.getElementById('submit-button-text') as HTMLInputElement)?.value;
                    if (text) handleUpdateSubmitButton(text);
                  }}
                  disabled={submitting}
                >
                  <Save className="h-4 w-4 mr-2" />
                  Update Button
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Additional Notes - Object Section */}
          <Card>
            <CardHeader>
              <CardTitle>Additional Notes</CardTitle>
              <CardDescription>Configure the additional notes section</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4 items-center">
                <Label>Label</Label>
                <Input
                  defaultValue={data?.additional_notes?.label || ''}
                  placeholder="Enter label"
                  id="additional-notes-label"
                  onBlur={(e) => handleUpdateObjectSection('additional_notes', 'label', e.target.value)}
                />
              </div>
              <div className="grid grid-cols-2 gap-4 items-center">
                <Label>Placeholder</Label>
                <Textarea
                  defaultValue={data?.additional_notes?.placeholder || ''}
                  placeholder="Enter placeholder text"
                  className="min-h-[80px]"
                  id="additional-notes-placeholder"
                  onBlur={(e) => handleUpdateObjectSection('additional_notes', 'placeholder', e.target.value)}
                />
              </div>
            </CardContent>
          </Card>

          {/* Client Confirmation - Object Section */}
          <Card>
            <CardHeader>
              <CardTitle>Client Confirmation</CardTitle>
              <CardDescription>Configure the client confirmation section</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4 items-start">
                <Label>Confirmation Text</Label>
                <Textarea
                  defaultValue={data?.client_confirmation?.confirmation_text || ''}
                  placeholder="Enter confirmation text"
                  className="min-h-[100px]"
                  id="confirmation-text"
                  onBlur={(e) => handleUpdateObjectSection('client_confirmation', 'confirmation_text', e.target.value)}
                />
              </div>
              <div className="grid grid-cols-2 gap-4 items-center">
                <Label>Signature Label</Label>
                <Input
                  defaultValue={data?.client_confirmation?.signature_label || ''}
                  placeholder="Enter signature label"
                  id="signature-label"
                  onBlur={(e) => handleUpdateObjectSection('client_confirmation', 'signature_label', e.target.value)}
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* CLIENT INFO TAB */}
        <TabsContent value="client-info" className="space-y-6 mt-6">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <div>
                  <CardTitle>Client Information Fields</CardTitle>
                  <CardDescription>Manage client information field labels and placeholders</CardDescription>
                </div>
                <Button
                  size="sm"
                  onClick={() => openAddDialog('client_info_labels')}
                >
                  <Plus className="h-4 w-4 mr-1" />
                  Add Field
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {renderListItems(
                data?.client_info_labels || [],
                'client_info_labels'
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* FACILITY TAB */}
        <TabsContent value="facility" className="space-y-6 mt-6">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <div>
                  <CardTitle>Facility Information Fields</CardTitle>
                  <CardDescription>Manage facility information field labels and placeholders</CardDescription>
                </div>
                <Button
                  size="sm"
                  onClick={() => openAddDialog('facility_info')}
                >
                  <Plus className="h-4 w-4 mr-1" />
                  Add Field
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {renderListItems(
                data?.facility_info || [],
                'facility_info'
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <div>
                  <CardTitle>Facility Types</CardTitle>
                  <CardDescription>Manage facility type options</CardDescription>
                </div>
                <Button
                  size="sm"
                  onClick={() => openAddDialog('facility_types')}
                >
                  <Plus className="h-4 w-4 mr-1" />
                  Add Type
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {renderListItems(
                data?.facility_types || [],
                'facility_types'
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* SECURITY TAB */}
        <TabsContent value="security" className="space-y-6 mt-6">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <div>
                  <CardTitle>Security Concerns</CardTitle>
                  <CardDescription>Manage security concern options</CardDescription>
                </div>
                <Button
                  size="sm"
                  onClick={() => openAddDialog('security_concerns')}
                >
                  <Plus className="h-4 w-4 mr-1" />
                  Add Concern
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {renderListItems(
                data?.security_concerns || [],
                'security_concerns'
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* SERVICES TAB */}
        <TabsContent value="services" className="space-y-6 mt-6">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <div>
                  <CardTitle>Requested Security Services</CardTitle>
                  <CardDescription>Manage security service options</CardDescription>
                </div>
                <Button
                  size="sm"
                  onClick={() => openAddDialog('requested_services')}
                >
                  <Plus className="h-4 w-4 mr-1" />
                  Add Service
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {renderListItems(
                data?.requested_services || [],
                'requested_services'
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* STAFFING TAB */}
        <TabsContent value="staffing" className="space-y-6 mt-6">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <div>
                  <CardTitle>Staffing Requirements Fields</CardTitle>
                  <CardDescription>Manage staffing field labels and placeholders</CardDescription>
                </div>
                <Button
                  size="sm"
                  onClick={() => openAddDialog('staffing_requirements')}
                >
                  <Plus className="h-4 w-4 mr-1" />
                  Add Field
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {renderListItems(
                data?.staffing_requirements || [],
                'staffing_requirements'
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <div>
                  <CardTitle>Gender Options</CardTitle>
                  <CardDescription>Manage gender preference options</CardDescription>
                </div>
                <Button
                  size="sm"
                  onClick={() => openAddDialog('gender_options')}
                >
                  <Plus className="h-4 w-4 mr-1" />
                  Add Option
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {renderListItems(
                data?.gender_options || [],
                'gender_options'
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* SCHEDULE TAB */}
        <TabsContent value="schedule" className="space-y-6 mt-6">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <div>
                  <CardTitle>Schedule & Coverage Fields</CardTitle>
                  <CardDescription>Manage schedule field labels and placeholders</CardDescription>
                </div>
                <Button
                  size="sm"
                  onClick={() => openAddDialog('schedule_coverage')}
                >
                  <Plus className="h-4 w-4 mr-1" />
                  Add Field
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {renderListItems(
                data?.schedule_coverage || [],
                'schedule_coverage'
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <div>
                  <CardTitle>Days of Week</CardTitle>
                  <CardDescription>Manage days of week options</CardDescription>
                </div>
                <Button
                  size="sm"
                  onClick={() => openAddDialog('days_of_week')}
                >
                  <Plus className="h-4 w-4 mr-1" />
                  Add Day
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {renderListItems(
                data?.days_of_week || [],
                'days_of_week'
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <div>
                  <CardTitle>Shift Options</CardTitle>
                  <CardDescription>Manage shift options</CardDescription>
                </div>
                <Button
                  size="sm"
                  onClick={() => openAddDialog('shift_options')}
                >
                  <Plus className="h-4 w-4 mr-1" />
                  Add Shift
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {renderListItems(
                data?.shift_options || [],
                'shift_options'
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <div>
                  <CardTitle>Duration Options</CardTitle>
                  <CardDescription>Manage duration options</CardDescription>
                </div>
                <Button
                  size="sm"
                  onClick={() => openAddDialog('duration_options')}
                >
                  <Plus className="h-4 w-4 mr-1" />
                  Add Duration
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {renderListItems(
                data?.duration_options || [],
                'duration_options'
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* PAYMENT TAB */}
        <TabsContent value="payment" className="space-y-6 mt-6">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <div>
                  <CardTitle>Payment Preferences Fields</CardTitle>
                  <CardDescription>Manage payment field labels and placeholders</CardDescription>
                </div>
                <Button
                  size="sm"
                  onClick={() => openAddDialog('payment_preferences')}
                >
                  <Plus className="h-4 w-4 mr-1" />
                  Add Field
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {renderListItems(
                data?.payment_preferences || [],
                'payment_preferences'
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <div>
                  <CardTitle>Payment Methods</CardTitle>
                  <CardDescription>Manage payment method options</CardDescription>
                </div>
                <Button
                  size="sm"
                  onClick={() => openAddDialog('payment_methods')}
                >
                  <Plus className="h-4 w-4 mr-1" />
                  Add Method
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {renderListItems(
                data?.payment_methods || [],
                'payment_methods'
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <div>
                  <CardTitle>Billing Frequencies</CardTitle>
                  <CardDescription>Manage billing frequency options</CardDescription>
                </div>
                <Button
                  size="sm"
                  onClick={() => openAddDialog('billing_frequencies')}
                >
                  <Plus className="h-4 w-4 mr-1" />
                  Add Frequency
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {renderListItems(
                data?.billing_frequencies || [],
                'billing_frequencies'
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* ITEM DIALOG */}
      <Dialog
        open={itemDialog.open}
        onOpenChange={(open) => setItemDialog({ ...itemDialog, open })}
      >
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>
              {itemDialog.isEdit ? 'Edit Item' : 'Add New Item'}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            {itemDialog.item && getDialogFields(itemDialog.section).map((field) => {
              const config = sectionConfig[itemDialog.section];
              const isIdentifierField = field.key === config?.idField;
              const isAutoGenerated = field.autoGenerate && isIdentifierField;

              if (config?.type === 'string-array') {
                return (
                  <div key={field.key} className="space-y-2">
                    <Label>{field.label} *</Label>
                    <Input
                      defaultValue={itemDialog.item[field.key] || ''}
                      placeholder={`Enter ${field.label.toLowerCase()}`}
                      id={`dialog-${field.key}`}
                    />
                  </div>
                );
              }

              if (field.type === 'boolean') {
                return (
                  <div key={field.key} className="space-y-2">
                    <Label>{field.label}</Label>
                    <Select
                      defaultValue={String(itemDialog.item[field.key] ?? false)}
                      onValueChange={(value) => {
                        const updatedItem = { ...itemDialog.item };
                        updatedItem[field.key] = value === 'true';
                        setItemDialog({ ...itemDialog, item: updatedItem });
                      }}
                    >
                      <SelectTrigger id={`dialog-${field.key}`}>
                        <SelectValue placeholder="Select option" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="true">Yes</SelectItem>
                        <SelectItem value="false">No</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                );
              }

              return (
                <div key={field.key} className="space-y-2">
                  <Label>
                    {field.label} {field.required && '*'}
                    {isAutoGenerated && ' (auto-generated)'}
                  </Label>
                  <Input
                    defaultValue={itemDialog.item[field.key] || ''}
                    placeholder={`Enter ${field.label.toLowerCase()}`}
                    id={`dialog-${field.key}`}
                    readOnly={isAutoGenerated && itemDialog.isEdit}
                    className={isAutoGenerated && itemDialog.isEdit ? 'bg-gray-100 text-gray-600 cursor-not-allowed' : ''}
                    onChange={(e) => {
                      if (field.key === 'label' && isAutoGenerated && !itemDialog.isEdit) {
                        const newId = generateId(e.target.value);
                        const idInput = document.getElementById(`dialog-${config?.idField}`) as HTMLInputElement;
                        if (idInput) {
                          idInput.value = newId;
                        }
                      }
                    }}
                  />
                  {isAutoGenerated && !itemDialog.isEdit && (
                    <p className="text-xs text-muted-foreground">
                      ID will be auto-generated from the label
                    </p>
                  )}
                </div>
              );
            })}
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setItemDialog({ open: false, section: '', item: null, isEdit: false, editIndex: undefined })}
            >
              Cancel
            </Button>
            <Button
              onClick={handleDialogSave}
              disabled={submitting}
            >
              {submitting && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              {itemDialog.isEdit ? 'Update' : 'Add'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* DELETE CONFIRMATION DIALOG */}
      <AlertDialog
        open={deleteDialog.open}
        onOpenChange={(open) => setDeleteDialog({ ...deleteDialog, open })}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the item.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => handleDeleteItem(deleteDialog.section, deleteDialog.itemId)}
              className="bg-red-500 hover:bg-red-600"
            >
              {submitting && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
