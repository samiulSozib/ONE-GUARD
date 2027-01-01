// app/dashboard/settings/hero/page.tsx
'use client'

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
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
import { Separator } from '@/components/ui/separator';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import {
    Loader2,
    Save,
    Upload,
    X,
    Shield,
    Plus,
    Trash2,
    RefreshCw,
    Eye,
    ArrowLeft,
    BadgeCheck,
    Clock,
    Award,
    Users,
    Star,
    Heart,
    ThumbsUp,
    Zap,
    CheckCircle
} from 'lucide-react';
import { useAppDispatch } from '@/hooks/useAppDispatch';
import { useAppSelector } from '@/hooks/useAppSelector';
import { fetchHeroSection, updateHeroSection } from '@/store/slices/heroSlice';
import SweetAlertService from '@/lib/sweetAlert';
import { HeroBadge, AVAILABLE_ICONS } from '@/app/types/hero.type';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";

// Icon mapping for display
const IconMap: { [key: string]: React.ElementType } = {
    BadgeCheck,
    Clock,
    Award,
    Shield,
    Users,
    Star,
    Heart,
    ThumbsUp,
    Zap,
    CheckCircle
};

export default function HeroSettingsPage() {
    const router = useRouter();
    const dispatch = useAppDispatch();

    // Get hero from Redux store
    const { hero, loading, error, success, message } = useAppSelector((state) => state.hero);

    // Form state
    const [formData, setFormData] = useState({
        title: '',
        subtitle: '',
        description: '',
        cta_primary_text: '',
        cta_primary_link: '',
        cta_secondary_text: '',
        cta_secondary_link: ''
    });

    // Badges state
    const [badges, setBadges] = useState<HeroBadge[]>([]);

    // File state
    const [shieldImageFile, setShieldImageFile] = useState<File | null>(null);
    const [shieldImagePreview, setShieldImagePreview] = useState<string>('');

    // UI states
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [newBadge, setNewBadge] = useState<HeroBadge>({ icon: 'BadgeCheck', text: '' });
    const [isAddingBadge, setIsAddingBadge] = useState(false);

    // Fetch hero on component mount
    useEffect(() => {
        dispatch(fetchHeroSection());
    }, [dispatch]);

    // Populate form when hero is loaded
    useEffect(() => {
        if (hero) {
            setFormData({
                title: hero.title || '',
                subtitle: hero.subtitle || '',
                description: hero.description || '',
                cta_primary_text: hero.cta_primary_text || '',
                cta_primary_link: hero.cta_primary_link || '',
                cta_secondary_text: hero.cta_secondary_text || '',
                cta_secondary_link: hero.cta_secondary_link || ''
            });
            setBadges(hero.badges || []);
            setShieldImagePreview(hero.shield_image || '');
        }
    }, [hero]);

    // Handle input changes
    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    // Handle shield image upload
    const handleShieldImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            // Validate file type
            if (!file.type.startsWith('image/')) {
                SweetAlertService.error('Invalid File', 'Please select an image file.');
                return;
            }

            // Validate file size (max 2MB)
            if (file.size > 2 * 1024 * 1024) {
                SweetAlertService.error('File Too Large', 'Image must be less than 2MB.');
                return;
            }

            setShieldImageFile(file);
            const reader = new FileReader();
            reader.onloadend = () => {
                setShieldImagePreview(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    // Remove shield image
    const handleRemoveShieldImage = () => {
        setShieldImageFile(null);
        setShieldImagePreview('');
    };

    // Add badge
    const handleAddBadge = () => {
        if (!newBadge.text.trim()) {
            SweetAlertService.error('Validation Error', 'Please enter badge text.');
            return;
        }

        setBadges([...badges, { ...newBadge }]);
        setNewBadge({ icon: 'BadgeCheck', text: '' });
        setIsAddingBadge(false);
    };

    // Remove badge
    const handleRemoveBadge = (index: number) => {
        setBadges(badges.filter((_, i) => i !== index));
    };

    // Get icon component
    const getIconComponent = (iconName: string) => {
        const IconComponent = IconMap[iconName];
        return IconComponent ? <IconComponent className="h-4 w-4" /> : <BadgeCheck className="h-4 w-4" />;
    };

    // Handle form submit
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        // Validation
        if (!formData.title) {
            SweetAlertService.error('Validation Error', 'Title is required.');
            return;
        }

        if (!formData.cta_primary_text) {
            SweetAlertService.error('Validation Error', 'Primary CTA text is required.');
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

            // Append badges as JSON string
            submitData.append('badges', JSON.stringify(badges));

            // Append file if changed
            if (shieldImageFile) {
                submitData.append('shield_image', shieldImageFile);
            }

            // Dispatch update action
            await dispatch(updateHeroSection(submitData)).unwrap();

            SweetAlertService.success(
                'Hero Section Updated',
                'Hero section has been updated successfully.',
                { timer: 1500, showConfirmButton: false }
            );

            // Refresh hero
            dispatch(fetchHeroSection());

        } catch (error) {
            SweetAlertService.error(
                'Update Failed',
                'There was an error updating the hero section. Please try again.'
            );
        } finally {
            setIsSubmitting(false);
        }
    };

    // Handle reset
    const handleReset = () => {
        if (hero) {
            setFormData({
                title: hero.title || '',
                subtitle: hero.subtitle || '',
                description: hero.description || '',
                cta_primary_text: hero.cta_primary_text || '',
                cta_primary_link: hero.cta_primary_link || '',
                cta_secondary_text: hero.cta_secondary_text || '',
                cta_secondary_link: hero.cta_secondary_link || ''
            });
            setBadges(hero.badges || []);
            setShieldImagePreview(hero.shield_image || '');
            setShieldImageFile(null);

            SweetAlertService.info('Form Reset', 'Form has been reset to saved values.');
        }
    };

    // Loading state
    if (loading && !hero) {
        return (
            <div className="flex justify-center items-center min-h-[60vh]">
                <div className="text-center">
                    <Loader2 className="h-12 w-12 animate-spin text-[#6b0016] mx-auto mb-4" />
                    <p className="text-gray-600">Loading hero section...</p>
                </div>
            </div>
        );
    }

    // Error state
    if (error && !hero) {
        return (
            <div className="flex justify-center items-center min-h-[60vh]">
                <div className="text-center">
                    <div className="bg-red-50 text-red-600 p-4 rounded-lg mb-4">
                        Error loading hero section: {error}
                    </div>
                    <Button onClick={() => dispatch(fetchHeroSection())}>
                        <RefreshCw className="h-4 w-4 mr-2" />
                        Try Again
                    </Button>
                </div>
            </div>
        );
    }

    return (
        <div className="container mx-auto py-6 space-y-6 p-6">
            {/* Header with back button */}
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 md:gap-4">

  <div className="flex flex-col">
    <h1 className="text-xl md:text-3xl font-bold text-gray-900">
      Hero Section
    </h1>
    <p className="text-sm md:text-base text-gray-600">
      Manage your homepage hero section
    </p>
  </div>

  <Badge
    variant="outline"
    className="px-2 py-1 text-xs md:text-sm w-fit"
  >
    Last updated: {hero ? new Date(hero.updatedAt).toLocaleString() : "Never"}
  </Badge>

</div>

            <Separator />

            <form onSubmit={handleSubmit}>
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Main Content - Left Column */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Hero Content Card */}
                        <Card>
                            <CardHeader>
                                <CardTitle>Hero Content</CardTitle>
                                <CardDescription>
                                    Configure the main content of your hero section
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-6">
                                {/* Title */}
                                <div className="space-y-2">
                                    <Label htmlFor="title" className="text-sm font-medium">
                                        Title <span className="text-red-500">*</span>
                                    </Label>
                                    <Input
                                        id="title"
                                        name="title"
                                        value={formData.title}
                                        onChange={handleInputChange}
                                        placeholder="Secure Your World with One Guard"
                                        required
                                    />
                                </div>

                                {/* Subtitle */}
                                <div className="space-y-2">
                                    <Label htmlFor="subtitle">Subtitle</Label>
                                    <Input
                                        id="subtitle"
                                        name="subtitle"
                                        value={formData.subtitle}
                                        onChange={handleInputChange}
                                        placeholder="Security Guard Services, California"
                                    />
                                </div>

                                {/* Description */}
                                <div className="space-y-2">
                                    <Label htmlFor="description">Description</Label>
                                    <Textarea
                                        id="description"
                                        name="description"
                                        value={formData.description}
                                        onChange={handleInputChange}
                                        placeholder="Describe your security services..."
                                        rows={4}
                                    />
                                </div>
                            </CardContent>
                        </Card>

                        {/* Call to Action Card */}
                        <Card>
                            <CardHeader>
                                <CardTitle>Call to Action Buttons</CardTitle>
                                <CardDescription>
                                    Configure the CTA buttons in your hero section
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-6">
                                <div className="grid grid-cols-2 gap-4">
                                    {/* Primary CTA */}
                                    <div className="space-y-4">
                                        <h3 className="font-medium text-[#6b0016]">Primary Button</h3>
                                        <div className="space-y-2">
                                            <Label htmlFor="cta_primary_text">Button Text <span className="text-red-500">*</span></Label>
                                            <Input
                                                id="cta_primary_text"
                                                name="cta_primary_text"
                                                value={formData.cta_primary_text}
                                                onChange={handleInputChange}
                                                placeholder="Request A Quote"
                                                required
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="cta_primary_link">Button Link</Label>
                                            <Input
                                                id="cta_primary_link"
                                                name="cta_primary_link"
                                                value={formData.cta_primary_link}
                                                onChange={handleInputChange}
                                                placeholder="/request-quote"
                                            />
                                        </div>
                                    </div>

                                    {/* Secondary CTA */}
                                    <div className="space-y-4">
                                        <h3 className="font-medium text-gray-600">Secondary Button</h3>
                                        <div className="space-y-2">
                                            <Label htmlFor="cta_secondary_text">Button Text</Label>
                                            <Input
                                                id="cta_secondary_text"
                                                name="cta_secondary_text"
                                                value={formData.cta_secondary_text}
                                                onChange={handleInputChange}
                                                placeholder="Our Services"
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="cta_secondary_link">Button Link</Label>
                                            <Input
                                                id="cta_secondary_link"
                                                name="cta_secondary_link"
                                                value={formData.cta_secondary_link}
                                                onChange={handleInputChange}
                                                placeholder="/services"
                                            />
                                        </div>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Badges Card */}
                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between">
                                <div>
                                    <CardTitle>Feature Badges</CardTitle>
                                    <CardDescription>
                                        Add badges to highlight your key features
                                    </CardDescription>
                                </div>
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={() => setIsAddingBadge(true)}
                                    className="gap-2"
                                >
                                    <Plus className="h-4 w-4" />
                                    Add Badge
                                </Button>
                            </CardHeader>
                            <CardContent>
                                {/* Add Badge Form */}
                                {isAddingBadge && (
                                    <div className="mb-6 p-4 border rounded-lg bg-gray-50">
                                        <h4 className="text-sm font-medium mb-3">Add New Badge</h4>
                                        <div className="space-y-4">
                                            <div className="space-y-2">
                                                <Label>Icon</Label>
                                                <Select
                                                    value={newBadge.icon}
                                                    onValueChange={(value) => setNewBadge({ ...newBadge, icon: value })}
                                                >
                                                    <SelectTrigger>
                                                        <SelectValue placeholder="Select an icon" />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        {AVAILABLE_ICONS.map((icon) => (
                                                            <SelectItem key={icon.value} value={icon.value}>
                                                                <div className="flex items-center gap-2">
                                                                    {getIconComponent(icon.value)}
                                                                    <span>{icon.label}</span>
                                                                </div>
                                                            </SelectItem>
                                                        ))}
                                                    </SelectContent>
                                                </Select>
                                            </div>

                                            <div className="space-y-2">
                                                <Label>Badge Text</Label>
                                                <Input
                                                    value={newBadge.text}
                                                    onChange={(e) => setNewBadge({ ...newBadge, text: e.target.value })}
                                                    placeholder="Licensed & Insured"
                                                />
                                            </div>

                                            <div className="flex justify-end gap-2">
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={() => setIsAddingBadge(false)}
                                                >
                                                    Cancel
                                                </Button>
                                                <Button
                                                    type="button"
                                                    size="sm"
                                                    onClick={handleAddBadge}
                                                    className="bg-[#6b0016] hover:bg-[#8b001c] text-white"
                                                >
                                                    Add Badge
                                                </Button>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {/* Badges List */}
                                {badges.length === 0 ? (
                                    <div className="text-center py-8 text-gray-500 border-2 border-dashed rounded-lg">
                                        <BadgeCheck className="h-8 w-8 mx-auto mb-2 text-gray-400" />
                                        <p>No badges added yet.</p>
                                        <Button
                                            type="button"
                                            variant="link"
                                            onClick={() => setIsAddingBadge(true)}
                                            className="mt-2"
                                        >
                                            Add your first badge
                                        </Button>
                                    </div>
                                ) : (
                                    <div className="space-y-3">
                                        {badges.map((badge, index) => (
                                            <div
                                                key={index}
                                                className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border"
                                            >
                                                <div className="flex items-center gap-3">
                                                    <div className="text-[#6b0016]">
                                                        {getIconComponent(badge.icon)}
                                                    </div>
                                                    <span className="font-medium">{badge.text}</span>
                                                </div>
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={() => handleRemoveBadge(index)}
                                                    className="text-red-600 hover:text-red-700 hover:bg-red-50"
                                                >
                                                    <Trash2 className="h-4 w-4" />
                                                </Button>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </div>

                    {/* Right Column - Shield Image */}
                    <div className="lg:col-span-1 space-y-6">
                        <Card>
                            <CardHeader>
                                <CardTitle>Shield Image</CardTitle>
                                <CardDescription>
                                    Upload the shield/hero image
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                {/* Image Preview */}
                                <div className="relative">
                                    <div className="aspect-square rounded-lg border-2 border-dashed border-gray-300 bg-gray-50 flex items-center justify-center overflow-hidden">
                                        {shieldImagePreview ? (
                                            <img
                                                src={shieldImagePreview}
                                                alt="Shield"
                                                className="w-full h-full object-contain"
                                            />
                                        ) : (
                                            <div className="text-center p-6">
                                                <Shield className="h-12 w-12 mx-auto text-gray-400 mb-2" />
                                                <p className="text-sm text-gray-500">No image uploaded</p>
                                            </div>
                                        )}
                                    </div>

                                    {shieldImagePreview && (
                                        <Button
                                            type="button"
                                            variant="destructive"
                                            size="icon"
                                            className="absolute top-2 right-2 h-8 w-8 rounded-full"
                                            onClick={handleRemoveShieldImage}
                                        >
                                            <X className="h-4 w-4" />
                                        </Button>
                                    )}
                                </div>

                                {/* Upload Button */}
                                <div className="space-y-2">
                                    <input
                                        type="file"
                                        id="shield-image-upload"
                                        accept="image/*"
                                        className="hidden"
                                        onChange={handleShieldImageChange}
                                    />
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={() => document.getElementById('shield-image-upload')?.click()}
                                        className="w-full"
                                    >
                                        <Upload className="h-4 w-4 mr-2" />
                                        {shieldImagePreview ? 'Change Image' : 'Upload Image'}
                                    </Button>
                                    <p className="text-xs text-gray-500 text-center">
                                        Recommended: Square image, PNG or JPG. Max 2MB
                                    </p>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Preview Card */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Eye className="h-4 w-4" />
                                    Live Preview
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="bg-gradient-to-br from-gray-50 to-gray-100 p-4 rounded-lg">
                                    <h3 className="text-lg font-bold text-[#6b0016] mb-1">
                                        {formData.title || 'Hero Title'}
                                    </h3>
                                    <p className="text-sm text-gray-600 mb-2">
                                        {formData.subtitle || 'Hero Subtitle'}
                                    </p>
                                    <p className="text-xs text-gray-500 line-clamp-2 mb-3">
                                        {formData.description || 'Hero description will appear here...'}
                                    </p>

                                    {/* Badges Preview */}
                                    {badges.length > 0 && (
                                        <div className="flex flex-wrap gap-2 mb-3">
                                            {badges.slice(0, 2).map((badge, index) => (
                                                <div key={index} className="flex items-center gap-1 text-xs bg-white px-2 py-1 rounded-full border">
                                                    {getIconComponent(badge.icon)}
                                                    <span>{badge.text}</span>
                                                </div>
                                            ))}
                                            {badges.length > 2 && (
                                                <Badge variant="secondary">+{badges.length - 2}</Badge>
                                            )}
                                        </div>
                                    )}

                                    {/* Buttons Preview */}
                                    <div className="flex gap-2">
                                        {formData.cta_primary_text && (
                                            <Button size="sm" className="bg-[#6b0016] text-white h-8 text-xs">
                                                {formData.cta_primary_text}
                                            </Button>
                                        )}
                                        {formData.cta_secondary_text && (
                                            <Button size="sm" variant="outline" className="h-8 text-xs">
                                                {formData.cta_secondary_text}
                                            </Button>
                                        )}
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>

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