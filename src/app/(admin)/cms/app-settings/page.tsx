// app/dashboard/settings/app-settings/page.tsx
'use client'

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
    CardFooter
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import {
    Loader2,
    Save,
    Upload,
    X,
    Globe,
    Mail,
    Phone,
    MapPin,
    Facebook,
    Twitter,
    Linkedin,
    Instagram,
    Eye,
    RefreshCw
} from 'lucide-react';
import { useAppDispatch } from '@/hooks/useAppDispatch';
import { useAppSelector } from '@/hooks/useAppSelector';
import { fetchAppSettings, updateAppSettings } from '@/store/slices/appSettingsSlice';
import SweetAlertService from '@/lib/sweetAlert';

export default function AppSettingsPage() {
    const router = useRouter();
    const dispatch = useAppDispatch();

    // Get settings from Redux store
    const { settings, loading, error, success, message } = useAppSelector((state) => state.appSettings);

    // Form state
    const [formData, setFormData] = useState({
        site_title: '',
        phone: '',
        email: '',
        address: '',
        phone1: '',
        email1: '',
        address1: '',
        facebook: '',
        twitter: '',
        linkedin: '',
        instagram: '',
        copyright_text: '',
        meta_title: '',
        meta_description: '',
        ppo: '',
        ppo1: ''
    });

    // File states
    const [logoFile, setLogoFile] = useState<File | null>(null);
    const [faviconFile, setFaviconFile] = useState<File | null>(null);
    const [logoPreview, setLogoPreview] = useState<string>('');
    const [faviconPreview, setFaviconPreview] = useState<string>('');

    // UI states
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [activeTab, setActiveTab] = useState('general');

    // Fetch settings on component mount
    useEffect(() => {
        dispatch(fetchAppSettings());
    }, [dispatch]);

    // Populate form when settings are loaded
    useEffect(() => {
        if (settings) {
            setFormData({
                site_title: settings.site_title || '',
                phone: settings.phone || '',
                email: settings.email || '',
                address: settings.address || '',
                phone1: settings.phone1 || '',
                email1: settings.email1 || '',
                address1: settings.address1 || '',
                facebook: settings.facebook || '',
                twitter: settings.twitter || '',
                linkedin: settings.linkedin || '',
                instagram: settings.instagram || '',
                copyright_text: settings.copyright_text || '',
                meta_title: settings.meta_title || '',
                meta_description: settings.meta_description || '',
                ppo: settings.ppo || '',
                ppo1: settings.ppo1 || ''
            });
            setLogoPreview(settings.logo || '');
            setFaviconPreview(settings.favicon || '');
        }
    }, [settings]);

    // Handle input changes
    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    // Handle logo upload
    const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            // Validate file type
            if (!file.type.startsWith('image/')) {
                SweetAlertService.error('Invalid File', 'Please select an image file.');
                return;
            }

            // Validate file size (max 2MB)
            if (file.size > 2 * 1024 * 1024) {
                SweetAlertService.error('File Too Large', 'Logo image must be less than 2MB.');
                return;
            }

            setLogoFile(file);
            const reader = new FileReader();
            reader.onloadend = () => {
                setLogoPreview(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    // Handle favicon upload
    const handleFaviconChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            // Validate file type
            if (!file.type.startsWith('image/')) {
                SweetAlertService.error('Invalid File', 'Please select an image file.');
                return;
            }

            // Validate file size (max 1MB for favicon)
            if (file.size > 1 * 1024 * 1024) {
                SweetAlertService.error('File Too Large', 'Favicon must be less than 1MB.');
                return;
            }

            setFaviconFile(file);
            const reader = new FileReader();
            reader.onloadend = () => {
                setFaviconPreview(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    // Remove logo
    const handleRemoveLogo = () => {
        setLogoFile(null);
        setLogoPreview('');
    };

    // Remove favicon
    const handleRemoveFavicon = () => {
        setFaviconFile(null);
        setFaviconPreview('');
    };

    // Handle form submit
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        // Validation
        if (!formData.site_title) {
            SweetAlertService.error('Validation Error', 'Site title is required.');
            return;
        }

        if (!formData.email) {
            SweetAlertService.error('Validation Error', 'Email is required.');
            return;
        }

        setIsSubmitting(true);

        try {
            // Create FormData for API
            const submitData = new FormData();

            // Append all text fields
            Object.entries(formData).forEach(([key, value]) => {
                submitData.append(key, value);
            });

            // Append files if changed
            if (logoFile) {
                submitData.append('logo', logoFile);
            }

            if (faviconFile) {
                submitData.append('favicon', faviconFile);
            }

            // Dispatch update action
            await dispatch(updateAppSettings(submitData)).unwrap();

            SweetAlertService.success(
                'Settings Updated',
                'Application settings have been updated successfully.',
                { timer: 1500, showConfirmButton: false }
            );

            // Refresh settings
            dispatch(fetchAppSettings());

        } catch (error) {
            SweetAlertService.error(
                'Update Failed',
                'There was an error updating the settings. Please try again.'
            );
        } finally {
            setIsSubmitting(false);
        }
    };

    // Handle reset
    const handleReset = () => {
        if (settings) {
            setFormData({
                site_title: settings.site_title || '',
                phone: settings.phone || '',
                email: settings.email || '',
                address: settings.address || '',
                phone1: settings.phone1 || '',
                email1: settings.email1 || '',
                address1: settings.address1 || '',
                facebook: settings.facebook || '',
                twitter: settings.twitter || '',
                linkedin: settings.linkedin || '',
                instagram: settings.instagram || '',
                copyright_text: settings.copyright_text || '',
                meta_title: settings.meta_title || '',
                meta_description: settings.meta_description || '',
                ppo:settings.ppo || '',
                ppo1:settings.ppo1 || ''
            });
            setLogoPreview(settings.logo || '');
            setFaviconPreview(settings.favicon || '');
            setLogoFile(null);
            setFaviconFile(null);

            SweetAlertService.info('Form Reset', 'Form has been reset to saved values.');
        }
    };

    // Loading state
    if (loading && !settings) {
        return (
            <div className="flex justify-center items-center min-h-[60vh]">
                <div className="text-center">
                    <Loader2 className="h-12 w-12 animate-spin text-[#6b0016] mx-auto mb-4" />
                    <p className="text-gray-600">Loading settings...</p>
                </div>
            </div>
        );
    }

    // Error state
    if (error && !settings) {
        return (
            <div className="flex justify-center items-center min-h-[60vh]">
                <div className="text-center">
                    <div className="bg-red-50 text-red-600 p-4 rounded-lg mb-4">
                        Error loading settings: {error}
                    </div>
                    <Button onClick={() => dispatch(fetchAppSettings())}>
                        <RefreshCw className="h-4 w-4 mr-2" />
                        Try Again
                    </Button>
                </div>
            </div>
        );
    }

    return (
        <div className="container mx-auto py-6 space-y-6 p-6">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-2 md:gap-4">

                <div>
                    <h1 className="text-xl md:text-3xl font-bold text-gray-900">
                        App Settings
                    </h1>
                    <p className="text-sm md:text-base text-gray-600 mt-1">
                        Manage your application configuration
                    </p>
                </div>

                <Badge
                    variant="outline"
                    className="px-2 py-1 text-xs md:text-sm w-fit"
                >
                    Last updated: {settings ? new Date(settings.updatedAt).toLocaleString() : "Never"}
                </Badge>

            </div>

            <Separator />

            <form onSubmit={handleSubmit}>
                <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
                    <TabsList className="grid grid-cols-4 w-full max-w-2xl">
                        <TabsTrigger value="general">General</TabsTrigger>
                        <TabsTrigger value="contact">Contact</TabsTrigger>
                        <TabsTrigger value="social">Social Media</TabsTrigger>
                        <TabsTrigger value="seo">SEO</TabsTrigger>
                    </TabsList>

                    {/* General Tab */}
                    <TabsContent value="general" className="space-y-6">
                        <Card>
                            <CardHeader>
                                <CardTitle>General Settings</CardTitle>
                                <CardDescription>
                                    Configure basic site information and branding
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-6">
                                {/* Site Title */}
                                <div className="space-y-2">
                                    <Label htmlFor="site_title" className="text-sm font-medium">
                                        Site Title <span className="text-red-500">*</span>
                                    </Label>
                                    <Input
                                        id="site_title"
                                        name="site_title"
                                        value={formData.site_title}
                                        onChange={handleInputChange}
                                        placeholder="Enter your site title"
                                        required
                                    />
                                    <p className="text-xs text-gray-500">
                                        This will appear in the browser tab and header
                                    </p>
                                </div>

                                {/* Logo Upload */}
                                <div className="space-y-2">
                                    <Label className="text-sm font-medium">Site Logo</Label>
                                    <div className="flex items-start gap-6">
                                        <div className="relative">
                                            <Avatar className="w-24 h-24 rounded-lg border-2 border-gray-200">
                                                {logoPreview ? (
                                                    <AvatarImage src={logoPreview} alt="Logo" className="object-contain" />
                                                ) : (
                                                    <AvatarFallback className="bg-gray-100 rounded-lg">
                                                        <Globe className="h-8 w-8 text-gray-400" />
                                                    </AvatarFallback>
                                                )}
                                            </Avatar>
                                            {logoPreview && (
                                                <Button
                                                    type="button"
                                                    variant="destructive"
                                                    size="icon"
                                                    className="absolute -top-2 -right-2 h-6 w-6 rounded-full"
                                                    onClick={handleRemoveLogo}
                                                >
                                                    <X className="h-3 w-3" />
                                                </Button>
                                            )}
                                        </div>

                                        <div className="flex-1">
                                            <input
                                                type="file"
                                                id="logo-upload"
                                                accept="image/*"
                                                className="hidden"
                                                onChange={handleLogoChange}
                                            />
                                            <Button
                                                type="button"
                                                variant="outline"
                                                onClick={() => document.getElementById('logo-upload')?.click()}
                                                className="w-full h-24 border-dashed flex flex-col gap-2"
                                            >
                                                <Upload className="h-6 w-6" />
                                                <span className="text-sm">Click to upload new logo</span>
                                            </Button>
                                            <p className="text-xs text-gray-500 mt-1">
                                                Recommended size: 200x50px. Max size: 2MB
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                {/* Favicon Upload */}
                                <div className="space-y-2">
                                    <Label className="text-sm font-medium">Favicon</Label>
                                    <div className="flex items-start gap-6">
                                        <div className="relative">
                                            <Avatar className="w-16 h-16 border-2 border-gray-200">
                                                {faviconPreview ? (
                                                    <AvatarImage src={faviconPreview} alt="Favicon" />
                                                ) : (
                                                    <AvatarFallback className="bg-gray-100">
                                                        <Globe className="h-6 w-6 text-gray-400" />
                                                    </AvatarFallback>
                                                )}
                                            </Avatar>
                                            {faviconPreview && (
                                                <Button
                                                    type="button"
                                                    variant="destructive"
                                                    size="icon"
                                                    className="absolute -top-2 -right-2 h-6 w-6 rounded-full"
                                                    onClick={handleRemoveFavicon}
                                                >
                                                    <X className="h-3 w-3" />
                                                </Button>
                                            )}
                                        </div>

                                        <div className="flex-1">
                                            <input
                                                type="file"
                                                id="favicon-upload"
                                                accept="image/x-icon,image/png"
                                                className="hidden"
                                                onChange={handleFaviconChange}
                                            />
                                            <Button
                                                type="button"
                                                variant="outline"
                                                onClick={() => document.getElementById('favicon-upload')?.click()}
                                                className="w-full h-16 border-dashed flex flex-col gap-2"
                                            >
                                                <Upload className="h-4 w-4" />
                                                <span className="text-sm">Upload favicon</span>
                                            </Button>
                                            <p className="text-xs text-gray-500 mt-1">
                                                Recommended: 32x32px ICO or PNG. Max size: 1MB
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                {/* Copyright Text */}
                                <div className="space-y-2">
                                    <Label htmlFor="copyright_text">Copyright Text</Label>
                                    <Input
                                        id="copyright_text"
                                        name="copyright_text"
                                        value={formData.copyright_text}
                                        onChange={handleInputChange}
                                        placeholder="© 2026 Your Company. All rights reserved."
                                    />
                                </div>

                            </CardContent>
                        </Card>
                    </TabsContent>

                    {/* Contact Tab */}
                    <TabsContent value="contact" className="space-y-6">
                        <Card>
                            <CardHeader>
                                <CardTitle>Contact Information</CardTitle>
                                <CardDescription>
                                    Manage your business contact details
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-6">
                                {/* Phone */}
                                <div className="space-y-2">
                                    <Label htmlFor="phone" className="flex items-center gap-2">
                                        <Phone className="h-4 w-4" /> Phone Number
                                    </Label>
                                    <Input
                                        id="phone"
                                        name="phone"
                                        value={formData.phone}
                                        onChange={handleInputChange}
                                        placeholder="+1 234 567 8900"
                                    />
                                </div>

                                {/* Email */}
                                <div className="space-y-2">
                                    <Label htmlFor="email" className="flex items-center gap-2">
                                        <Mail className="h-4 w-4" /> Email Address <span className="text-red-500">*</span>
                                    </Label>
                                    <Input
                                        id="email"
                                        name="email"
                                        type="email"
                                        value={formData.email}
                                        onChange={handleInputChange}
                                        placeholder="info@yourcompany.com"
                                        required
                                    />
                                </div>

                                {/* Address */}
                                <div className="space-y-2">
                                    <Label htmlFor="address" className="flex items-center gap-2">
                                        <MapPin className="h-4 w-4" /> Address
                                    </Label>
                                    <Textarea
                                        id="address"
                                        name="address"
                                        value={formData.address}
                                        onChange={handleInputChange}
                                        placeholder="Enter your full address"
                                        rows={3}
                                    />
                                </div>

                                {/* Copyright Text */}
                                <div className="space-y-2">
                                    <Label htmlFor="copyright_text">Private Patrol Operator</Label>
                                    <Input
                                        id="oop"
                                        name="ppo"
                                        value={formData.ppo}
                                        onChange={handleInputChange}
                                        placeholder="123456"
                                    />
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>

                    {/* Contact Tab */}
                    <TabsContent value="contact" className="space-y-6">
                        <Card>
                            <CardHeader>
                                <CardTitle>Contact Information 2</CardTitle>
                                <CardDescription>
                                    Manage your business contact details
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-6">
                                {/* Phone */}
                                <div className="space-y-2">
                                    <Label htmlFor="phone" className="flex items-center gap-2">
                                        <Phone className="h-4 w-4" /> Phone Number
                                    </Label>
                                    <Input
                                        id="phone1"
                                        name="phone1"
                                        value={formData.phone1}
                                        onChange={handleInputChange}
                                        placeholder="+1 234 567 8900"
                                    />
                                </div>

                                {/* Email */}
                                <div className="space-y-2">
                                    <Label htmlFor="email" className="flex items-center gap-2">
                                        <Mail className="h-4 w-4" /> Email Address <span className="text-red-500">*</span>
                                    </Label>
                                    <Input
                                        id="email1"
                                        name="email1"
                                        type="email1"
                                        value={formData.email1}
                                        onChange={handleInputChange}
                                        placeholder="info@yourcompany.com"
                                        required
                                    />
                                </div>

                                {/* Address */}
                                <div className="space-y-2">
                                    <Label htmlFor="address" className="flex items-center gap-2">
                                        <MapPin className="h-4 w-4" /> Address
                                    </Label>
                                    <Textarea
                                        id="address1"
                                        name="address1"
                                        value={formData.address1}
                                        onChange={handleInputChange}
                                        placeholder="Enter your full address"
                                        rows={3}
                                    />
                                </div>

                                {/* Copyright Text */}
                                <div className="space-y-2">
                                    <Label htmlFor="copyright_text">Private Patrol Operator</Label>
                                    <Input
                                        id="ppo1"
                                        name="ppo1"
                                        value={formData.ppo1}
                                        onChange={handleInputChange}
                                        placeholder="123456"
                                    />
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>

                    {/* Social Media Tab */}
                    <TabsContent value="social" className="space-y-6">
                        <Card>
                            <CardHeader>
                                <CardTitle>Social Media Links</CardTitle>
                                <CardDescription>
                                    Add links to your social media profiles
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-6">
                                {/* Facebook */}
                                <div className="space-y-2">
                                    <Label htmlFor="facebook" className="flex items-center gap-2">
                                        <Facebook className="h-4 w-4 text-blue-600" /> Facebook URL
                                    </Label>
                                    <Input
                                        id="facebook"
                                        name="facebook"
                                        value={formData.facebook}
                                        onChange={handleInputChange}
                                        placeholder="https://facebook.com/yourpage"
                                    />
                                </div>

                                {/* Twitter */}
                                <div className="space-y-2">
                                    <Label htmlFor="twitter" className="flex items-center gap-2">
                                        <Twitter className="h-4 w-4 text-blue-400" /> Twitter URL
                                    </Label>
                                    <Input
                                        id="twitter"
                                        name="twitter"
                                        value={formData.twitter}
                                        onChange={handleInputChange}
                                        placeholder="https://twitter.com/yourhandle"
                                    />
                                </div>

                                {/* LinkedIn */}
                                <div className="space-y-2">
                                    <Label htmlFor="linkedin" className="flex items-center gap-2">
                                        <Linkedin className="h-4 w-4 text-blue-700" /> LinkedIn URL
                                    </Label>
                                    <Input
                                        id="linkedin"
                                        name="linkedin"
                                        value={formData.linkedin}
                                        onChange={handleInputChange}
                                        placeholder="https://linkedin.com/company/yourcompany"
                                    />
                                </div>

                                {/* Instagram */}
                                <div className="space-y-2">
                                    <Label htmlFor="instagram" className="flex items-center gap-2">
                                        <Instagram className="h-4 w-4 text-pink-600" /> Instagram URL
                                    </Label>
                                    <Input
                                        id="instagram"
                                        name="instagram"
                                        value={formData.instagram}
                                        onChange={handleInputChange}
                                        placeholder="https://instagram.com/yourhandle"
                                    />
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>

                    {/* SEO Tab */}
                    <TabsContent value="seo" className="space-y-6">
                        <Card>
                            <CardHeader>
                                <CardTitle>SEO Settings</CardTitle>
                                <CardDescription>
                                    Configure meta information for search engines
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-6">
                                {/* Meta Title */}
                                <div className="space-y-2">
                                    <Label htmlFor="meta_title">Meta Title</Label>
                                    <Input
                                        id="meta_title"
                                        name="meta_title"
                                        value={formData.meta_title}
                                        onChange={handleInputChange}
                                        placeholder="Your Site Title - Best Services"
                                    />
                                    <p className="text-xs text-gray-500">
                                        Recommended length: 50-60 characters
                                    </p>
                                </div>

                                {/* Meta Description */}
                                <div className="space-y-2">
                                    <Label htmlFor="meta_description">Meta Description</Label>
                                    <Textarea
                                        id="meta_description"
                                        name="meta_description"
                                        value={formData.meta_description}
                                        onChange={handleInputChange}
                                        placeholder="Describe your website for search engines..."
                                        rows={4}
                                    />
                                    <p className="text-xs text-gray-500">
                                        Recommended length: 150-160 characters
                                    </p>
                                </div>

                                {/* Preview Card */}
                                <div className="bg-gray-50 p-4 rounded-lg border">
                                    <h4 className="text-sm font-medium mb-2 flex items-center gap-2">
                                        <Eye className="h-4 w-4" /> Search Result Preview
                                    </h4>
                                    <div className="bg-white p-3 rounded border">
                                        <div className="text-blue-600 text-lg font-medium truncate">
                                            {formData.meta_title || formData.site_title || 'Your Site Title'}
                                        </div>
                                        <div className="text-green-700 text-sm truncate">
                                            {window.location.origin}
                                        </div>
                                        <div className="text-gray-600 text-sm line-clamp-2">
                                            {formData.meta_description || 'Your meta description will appear here...'}
                                        </div>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>
                </Tabs>

                {/* Form Actions */}
                <Card className="mt-6">
                    <CardFooter className="flex justify-end gap-3 py-4">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={handleReset}
                            disabled={isSubmitting}
                        >
                            <RefreshCw className="h-4 w-4 mr-2" />
                            Reset
                        </Button>

                        <Button
                            type="submit"
                            disabled={isSubmitting || loading}
                            className="bg-[#6b0016] hover:bg-[#8b001c] text-white min-w-[150px]"
                        >
                            {isSubmitting ? (
                                <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    Saving...
                                </>
                            ) : (
                                <>
                                    <Save className="mr-2 h-4 w-4" />
                                    Save Changes
                                </>
                            )}
                        </Button>
                    </CardFooter>
                </Card>
            </form>
        </div>
    );
}
