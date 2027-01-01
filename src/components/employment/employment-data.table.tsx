// components/employment/employment-data-table.tsx
"use client";

import { EmploymentContent, EmploymentItem } from "@/store/slices/employmentSlice";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardTitle,
} from "@/components/ui/card";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { useAppDispatch } from "@/hooks/useAppDispatch";
import { useAppSelector } from "@/hooks/useAppSelector";
import SweetAlertService from "@/lib/sweetAlert";
import {
    fetchEmploymentContent,
    addEmploymentItem,
    updateEmploymentItem,
    deleteEmploymentItem,
    updatePageHeader,
    clearEmploymentMessage,
    clearEmploymentError
} from "@/store/slices/employmentSlice";
import {
    Plus,
    Pencil,
    Trash2,
    RefreshCw,
    FolderOpen,
    Award,
    Calendar,
    Shield,
    Activity,
    Star,
    GraduationCap,
    Clock,
    Briefcase,
    Heart,
    AlertCircle,
    X,
    ChevronRight,
    DollarSign,
    Users,
    CheckCircle,
    Zap,
    Target,
    TrendingUp,
    ThumbsUp,
    Smile,
    Gem,
    Sparkles,
    Crown,
    Medal,
    Trophy,
    Gift,
    Coffee,
    Home,
    Car,
    Phone,
    Mail,
    Lock,
    Eye,
    Bell,
    Settings,
    User,
    FileText,
    Video,
    Music,
    Book,
    Globe,
    Map,
    Compass,
    Flag,
    Sun,
    Moon,
    Cloud,
    Droplet,
    Wind,
    Flame,
    Camera,
    Smartphone,
    Monitor,
    Tablet,
    Watch,
    Headphones,
    Speaker,
    Mic,
    Volume2,
    Wifi,
    Battery,
    Plug,
    Database,
    Server,
    AlertTriangle,
    Info,
    HelpCircle,
    BookOpen,
    MapPin,
    Image as ImageIcon,
    Edit,
} from "lucide-react";
import { useEffect, useState, useRef } from "react";
import { Badge } from "../ui/badge";
import { Label } from "../ui/label";
import { Input } from "../ui/input";
import { Textarea } from "../ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

// Available Lucide icons for benefits dropdown
const AVAILABLE_ICONS = [
    { value: "DollarSign", label: "Dollar Sign", icon: DollarSign },
    { value: "Heart", label: "Heart", icon: Heart },
    { value: "Award", label: "Award", icon: Award },
    { value: "Users", label: "Users", icon: Users },
    { value: "Shield", label: "Shield", icon: Shield },
    { value: "Briefcase", label: "Briefcase", icon: Briefcase },
    { value: "Clock", label: "Clock", icon: Clock },
    { value: "MapPin", label: "Map Pin", icon: MapPin },
    { value: "CheckCircle", label: "Check Circle", icon: CheckCircle },
    { value: "Zap", label: "Zap", icon: Zap },
    { value: "Target", label: "Target", icon: Target },
    { value: "TrendingUp", label: "Trending Up", icon: TrendingUp },
    { value: "ThumbsUp", label: "Thumbs Up", icon: ThumbsUp },
    { value: "Smile", label: "Smile", icon: Smile },
    { value: "Gem", label: "Gem", icon: Gem },
    { value: "Sparkles", label: "Sparkles", icon: Sparkles },
    { value: "Crown", label: "Crown", icon: Crown },
    { value: "Medal", label: "Medal", icon: Medal },
    { value: "Trophy", label: "Trophy", icon: Trophy },
    { value: "Gift", label: "Gift", icon: Gift },
    { value: "Coffee", label: "Coffee", icon: Coffee },
    { value: "Home", label: "Home", icon: Home },
    { value: "Car", label: "Car", icon: Car },
    { value: "Phone", label: "Phone", icon: Phone },
    { value: "Mail", label: "Mail", icon: Mail },
    { value: "Lock", label: "Lock", icon: Lock },
    { value: "Eye", label: "Eye", icon: Eye },
    { value: "Bell", label: "Bell", icon: Bell },
    { value: "Settings", label: "Settings", icon: Settings },
    { value: "User", label: "User", icon: User },
    { value: "FileText", label: "File Text", icon: FileText },
    { value: "Video", label: "Video", icon: Video },
    { value: "Music", label: "Music", icon: Music },
    { value: "Book", label: "Book", icon: Book },
    { value: "Globe", label: "Globe", icon: Globe },
    { value: "Map", label: "Map", icon: Map },
    { value: "Compass", label: "Compass", icon: Compass },
    { value: "Flag", label: "Flag", icon: Flag },
    { value: "Sun", label: "Sun", icon: Sun },
    { value: "Moon", label: "Moon", icon: Moon },
    { value: "Cloud", label: "Cloud", icon: Cloud },
    { value: "Droplet", label: "Droplet", icon: Droplet },
    { value: "Wind", label: "Wind", icon: Wind },
    { value: "Flame", label: "Flame", icon: Flame },
    { value: "Camera", label: "Camera", icon: Camera },
    { value: "Smartphone", label: "Smartphone", icon: Smartphone },
    { value: "Monitor", label: "Monitor", icon: Monitor },
    { value: "Tablet", label: "Tablet", icon: Tablet },
    { value: "Watch", label: "Watch", icon: Watch },
    { value: "Headphones", label: "Headphones", icon: Headphones },
    { value: "Speaker", label: "Speaker", icon: Speaker },
    { value: "Mic", label: "Mic", icon: Mic },
    { value: "Volume2", label: "Volume", icon: Volume2 },
    { value: "Wifi", label: "WiFi", icon: Wifi },
    { value: "Battery", label: "Battery", icon: Battery },
    { value: "Plug", label: "Plug", icon: Plug },
    { value: "Database", label: "Database", icon: Database },
    { value: "Server", label: "Server", icon: Server },
    { value: "AlertTriangle", label: "Alert Triangle", icon: AlertTriangle },
    { value: "Info", label: "Info", icon: Info },
    { value: "HelpCircle", label: "Help Circle", icon: HelpCircle },
    { value: "BookOpen", label: "Book Open", icon: BookOpen },
];

// Section configuration
const SECTIONS: { 
    key: keyof EmploymentContent; 
    label: string; 
    icon: React.ComponentType<{ className?: string }>;
    fields: { name: string; label: string; type: 'text' | 'textarea' | 'image' | 'select'; options?: typeof AVAILABLE_ICONS }[];
}[] = [
    {
        key: 'career_categories',
        label: 'Career Categories',
        icon: FolderOpen,
        fields: [
            { name: 'title', label: 'Title', type: 'text' },
            { name: 'description', label: 'Description', type: 'textarea' },
            { name: 'image', label: 'Image', type: 'image' },
            { name: 'link', label: 'Link', type: 'text' },
        ]
    },
    {
        key: 'benefits',
        label: 'Benefits',
        icon: Heart,
        fields: [
            { name: 'icon', label: 'Icon', type: 'select', options: AVAILABLE_ICONS },
            { name: 'title', label: 'Title', type: 'text' },
            { name: 'description', label: 'Description', type: 'textarea' },
        ]
    },
    {
        key: 'stats',
        label: 'Statistics',
        icon: Activity,
        fields: [
            { name: 'value', label: 'Value', type: 'text' },
            { name: 'label', label: 'Label', type: 'text' },
        ]
    },
    {
        key: 'days_of_week',
        label: 'Days of Week',
        icon: Calendar,
        fields: [
            { name: 'label', label: 'Day Name', type: 'text' },
        ]
    },
    {
        key: 'security_skills_options',
        label: 'Security Skills',
        icon: Shield,
        fields: [
            { name: 'label', label: 'Skill Name', type: 'text' },
        ]
    },
    {
        key: 'physical_capabilities_options',
        label: 'Physical Capabilities',
        icon: Activity,
        fields: [
            { name: 'label', label: 'Capability Name', type: 'text' },
        ]
    },
    {
        key: 'professional_traits_options',
        label: 'Professional Traits',
        icon: Star,
        fields: [
            { name: 'label', label: 'Trait Name', type: 'text' },
        ]
    },
    {
        key: 'certification_options',
        label: 'Certifications',
        icon: Award,
        fields: [
            { name: 'label', label: 'Certification Name', type: 'text' },
        ]
    },
    {
        key: 'education_levels',
        label: 'Education Levels',
        icon: GraduationCap,
        fields: [
            { name: 'label', label: 'Education Level', type: 'text' },
        ]
    },
    {
        key: 'shift_preferences',
        label: 'Shift Preferences',
        icon: Clock,
        fields: [
            { name: 'label', label: 'Shift Name', type: 'text' },
        ]
    },
    {
        key: 'availability_options',
        label: 'Availability Options',
        icon: Briefcase,
        fields: [
            { name: 'label', label: 'Availability Type', type: 'text' },
        ]
    },
    {
        key: 'years_experience_options',
        label: 'Years Experience',
        icon: Clock,
        fields: [
            { name: 'label', label: 'Years', type: 'text' },
        ]
    }
];

// Rotating words section (special)
const ROTATING_WORDS_KEY = 'rotating_words';

// Helper function to convert label to value (underscore format)
const convertToValue = (label: string, section: string): string => {
    if (!label) return '';
    
    // For years experience - extract number
    if (section === 'years_experience_options') {
        const match = label.match(/\d+/);
        return match ? match[0] : '';
    }
    
    // For days of week - convert to 3-letter lowercase
    if (section === 'days_of_week') {
        return label.toLowerCase().substring(0, 3);
    }
    
    // For all other option sections - convert to underscore format
    return label
        .toLowerCase()
        .replace(/[^a-z0-9]/g, '_') // Replace any non-alphanumeric with underscore
        .replace(/_+/g, '_') // Replace multiple underscores with single
        .replace(/^_|_$/g, ''); // Remove leading/trailing underscores
};

// Helper function to extract only number from string
const extractNumber = (value: string): string => {
    if (!value) return '';
    const match = value.match(/\d+/);
    return match ? match[0] : '';
};

export function EmploymentDataTable() {
    const dispatch = useAppDispatch();
    const fileInputRef = useRef<HTMLInputElement>(null);
    const headerImageInputRef = useRef<HTMLInputElement>(null);

    const { content, loading, error, success, message } = useAppSelector((state) => state.employment || {});

    // Fix hydration mismatch
    const [mounted, setMounted] = useState(false);

    // Dialog states
    const [activeTab, setActiveTab] = useState<string>(SECTIONS[0].key);
    const [formDialogOpen, setFormDialogOpen] = useState(false);
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [rotatingWordsDialogOpen, setRotatingWordsDialogOpen] = useState(false);
    const [headerDialogOpen, setHeaderDialogOpen] = useState(false);
    
    // Form states
    const [editingItem, setEditingItem] = useState<EmploymentItem | null>(null);
    const [deletingItem, setDeletingItem] = useState<{ section: keyof EmploymentContent; item: EmploymentItem } | null>(null);
    const [formLabel, setFormLabel] = useState<string>("");
    const [formTitle, setFormTitle] = useState<string>("");
    const [formDescription, setFormDescription] = useState<string>("");
    const [formIcon, setFormIcon] = useState<string>("");
    const [formLink, setFormLink] = useState<string>("");
    const [formValue, setFormValue] = useState<string>("");
    const [selectedImage, setSelectedImage] = useState<File | null>(null);
    const [imagePreview, setImagePreview] = useState<string>("");
    const [validationError, setValidationError] = useState<string>("");
    
    // Header states
    const [headerTitle, setHeaderTitle] = useState("");
    const [headerBannerFile, setHeaderBannerFile] = useState<File | null>(null);
    const [headerBannerPreview, setHeaderBannerPreview] = useState("");
    
    // Rotating words state
    const [rotatingWords, setRotatingWords] = useState<string[]>([]);
    const [newWord, setNewWord] = useState("");

    // Set mounted to true after hydration
    useEffect(() => {
        setMounted(true);
    }, []);

    // Fetch content on mount
    useEffect(() => {
        if (mounted) {
            dispatch(fetchEmploymentContent());
        }
    }, [dispatch, mounted]);

    // Handle success/error messages
    useEffect(() => {
        if (success && message) {
            SweetAlertService.success('Success', message, {
                timer: 1500,
                showConfirmButton: false,
            });
            dispatch(clearEmploymentMessage());
            dispatch(fetchEmploymentContent());
        }
        if (error) {
            SweetAlertService.error('Error', error);
            dispatch(clearEmploymentError());
        }
    }, [success, message, error, dispatch]);

    // Populate rotating words when content loads
    useEffect(() => {
        if (content?.rotating_words && Array.isArray(content.rotating_words)) {
            setRotatingWords(content.rotating_words);
        }
    }, [content]);

    const refreshData = () => {
        dispatch(fetchEmploymentContent());
    };

    const openAddForm = (section: keyof EmploymentContent) => {
        setEditingItem(null);
        setFormLabel("");
        setFormTitle("");
        setFormDescription("");
        setFormIcon("");
        setFormLink("");
        setFormValue("");
        setSelectedImage(null);
        setImagePreview("");
        setValidationError("");
        setActiveTab(section);
        setFormDialogOpen(true);
    };

    const openEditForm = (section: keyof EmploymentContent, item: EmploymentItem) => {
        setEditingItem(item);
        setFormTitle(item.title || "");
        setFormDescription(item.description || "");
        setFormIcon(item.icon || "");
        setFormLink(item.link || "");
        setFormValue(item.value || "");
        
        // Set label based on section
        if (section === 'years_experience_options') {
            setFormLabel(item.label || "");
        } else if (section === 'days_of_week') {
            setFormLabel(item.label || "");
        } else if (section === 'security_skills_options' || 
                   section === 'physical_capabilities_options' ||
                   section === 'professional_traits_options' ||
                   section === 'certification_options' ||
                   section === 'education_levels' ||
                   section === 'shift_preferences' ||
                   section === 'availability_options') {
            setFormLabel(item.label || "");
        } else {
            setFormLabel("");
        }
        
        setSelectedImage(null);
        setValidationError("");
        setImagePreview(item.image || "");
        setActiveTab(section);
        setFormDialogOpen(true);
    };

    const openDeleteConfirm = (section: keyof EmploymentContent, item: EmploymentItem) => {
        setDeletingItem({ section, item });
        setDeleteDialogOpen(true);
    };

    const validateForm = (): boolean => {
        const section = activeTab as keyof EmploymentContent;
        
        // For years_experience_options - validate number
        if (section === 'years_experience_options') {
            if (!formLabel || !/^\d+$/.test(formLabel)) {
                setValidationError("Years Experience must contain only numbers (e.g., 5)");
                return false;
            }
            if (parseInt(formLabel) < 0 || parseInt(formLabel) > 50) {
                setValidationError("Years Experience must be between 0 and 50");
                return false;
            }
        }
        
        // For days_of_week - validate letters only
        if (section === 'days_of_week') {
            if (!formLabel || !/^[a-zA-Z]+$/.test(formLabel)) {
                setValidationError("Day name must contain only letters (e.g., Monday)");
                return false;
            }
        }
        
        // For other sections - validate not empty
        if ((section === 'security_skills_options' || 
             section === 'physical_capabilities_options' ||
             section === 'professional_traits_options' ||
             section === 'certification_options' ||
             section === 'education_levels' ||
             section === 'shift_preferences' ||
             section === 'availability_options') && !formLabel) {
            setValidationError("Label is required");
            return false;
        }
        
        setValidationError("");
        return true;
    };

    const handleFormSubmit = async () => {
        if (!validateForm()) {
            return;
        }
        
        const formDataToSend = new FormData();
        const section = activeTab as keyof EmploymentContent;
        
        formDataToSend.append("section", section);
        
        if (editingItem) {
            formDataToSend.append("itemId", String(editingItem.id));
        }
        
        const itemData: Record<string, unknown> = {};
        
        // Handle different sections
        if (section === 'career_categories') {
            itemData.title = formTitle;
            itemData.description = formDescription;
            itemData.link = formLink;
            if (editingItem) itemData.id = editingItem.id;
        } 
        else if (section === 'benefits') {
            itemData.icon = formIcon;
            itemData.title = formTitle;
            itemData.description = formDescription;
            if (editingItem) itemData.id = editingItem.id;
        }
        else if (section === 'stats') {
            itemData.value = formValue;
            itemData.label = formLabel;
            if (editingItem) itemData.id = editingItem.id;
        }
        else if (section === 'years_experience_options') {
            // For years experience: value = number, label = number + " years"
            const numberValue = extractNumber(formLabel);
            itemData.value = numberValue;
            itemData.label = formLabel;
            if (editingItem) itemData.id = editingItem.id;
        }
        else if (section === 'days_of_week') {
            // For days of week: value = 3-letter code, label = full name
            itemData.value = convertToValue(formLabel, section);
            itemData.label = formLabel;
            if (editingItem) itemData.id = editingItem.id;
        }
        else if (section === 'security_skills_options' || 
                 section === 'physical_capabilities_options' ||
                 section === 'professional_traits_options' ||
                 section === 'certification_options' ||
                 section === 'education_levels' ||
                 section === 'shift_preferences' ||
                 section === 'availability_options') {
            // For option sections: value = underscore format, label = user input
            itemData.value = convertToValue(formLabel, section);
            itemData.label = formLabel;
            if (editingItem) itemData.id = editingItem.id;
        }
        
        formDataToSend.append("item", JSON.stringify(itemData));
        
        if (selectedImage) {
            formDataToSend.append("image", selectedImage);
        }
        
        if (editingItem) {
            await dispatch(updateEmploymentItem(formDataToSend));
        } else {
            await dispatch(addEmploymentItem(formDataToSend));
        }
        
        setFormDialogOpen(false);
        setFormLabel("");
        setFormTitle("");
        setFormDescription("");
        setFormIcon("");
        setFormLink("");
        setFormValue("");
        setSelectedImage(null);
        setImagePreview("");
        setEditingItem(null);
        setValidationError("");
    };

    const handleDeleteConfirm = async () => {
        if (deletingItem && deletingItem.item.id) {
            await dispatch(deleteEmploymentItem({
                section: deletingItem.section,
                itemId: deletingItem.item.id
            }));
            setDeleteDialogOpen(false);
            setDeletingItem(null);
        }
    };

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setSelectedImage(file);
            const reader = new FileReader();
            reader.onloadend = () => {
                setImagePreview(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleHeaderImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setHeaderBannerFile(file);
            const reader = new FileReader();
            reader.onloadend = () => {
                setHeaderBannerPreview(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleHeaderSubmit = async () => {
        const formData = new FormData();
        formData.append("title", headerTitle);
        if (headerBannerFile) {
            formData.append("banner_image", headerBannerFile);
        }
        
        const result = await dispatch(updatePageHeader(formData));
        
        if (updatePageHeader.fulfilled.match(result)) {
            SweetAlertService.success("Success", result.payload.message);
            setHeaderDialogOpen(false);
            setHeaderBannerFile(null);
            setHeaderBannerPreview("");
        }
    };

    const handleAddRotatingWord = async () => {
        if (!newWord.trim()) return;
        SweetAlertService.info('Note', 'Rotating words update requires API modification. Please contact administrator.');
        setNewWord("");
    };

    const handleRemoveRotatingWord = (index: number) => {
        const updatedWords = rotatingWords.filter((_, i) => i !== index);
        setRotatingWords(updatedWords);
    };

    const handleLabelChange = (value: string) => {
        const section = activeTab as keyof EmploymentContent;
        
        // For years_experience - only numbers
        if (section === 'years_experience_options') {
            const numbersOnly = value.replace(/[^0-9]/g, '');
            if (numbersOnly.length <= 2) {
                setFormLabel(numbersOnly);
                setValidationError("");
            }
            return;
        }
        
        // For days_of_week - only letters
        if (section === 'days_of_week') {
            const lettersOnly = value.replace(/[^a-zA-Z]/g, '');
            setFormLabel(lettersOnly);
            setValidationError("");
            return;
        }
        
        // For other sections - allow any characters (will be converted to underscore)
        setFormLabel(value);
        setValidationError("");
    };

    const getSectionItems = (section: keyof EmploymentContent): EmploymentItem[] => {
        if (!content) return [];
        const items = content[section];
        return Array.isArray(items) ? items as EmploymentItem[] : [];
    };

    const getSectionIcon = (sectionKey: string) => {
        const section = SECTIONS.find(s => s.key === sectionKey);
        if (section) {
            const Icon = section.icon;
            return <Icon className="h-4 w-4" />;
        }
        return <FolderOpen className="h-4 w-4" />;
    };

    const getDisplayValue = (item: EmploymentItem, fieldName: string, section: string) => {
        if (section === 'years_experience_options' && fieldName === 'label') {
            return item.label ? `${item.label} years` : '-';
        }
        if (section === 'years_experience_options' && fieldName === 'value') {
            return item.value || '-';
        }
        return item[fieldName as keyof EmploymentItem] || '-';
    };

    const hasContent = content !== null;

    const ImageCell = ({ imageUrl, alt }: { imageUrl: string | undefined; alt: string }) => {
        if (!imageUrl || imageUrl === '') {
            return (
                <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gray-100 rounded flex items-center justify-center">
                    <FolderOpen className="h-5 w-5 sm:h-6 sm:w-6 text-gray-400" />
                </div>
            );
        }
        
        return (
            <div className="relative w-10 h-10 sm:w-12 sm:h-12">
                <img
                    src={imageUrl}
                    alt={alt}
                    className="w-full h-full object-cover rounded"
                    onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.style.display = 'none';
                    }}
                />
            </div>
        );
    };

    // Prevent hydration mismatch by not rendering until mounted
    if (!mounted) {
        return (
            <Card className="shadow-sm rounded-2xl">
                <div className="bg-[#F4F6F8] p-5 -mt-6 rounded-t-md">
                    <div className="flex justify-center items-center py-8">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#6b0016]"></div>
                    </div>
                </div>
            </Card>
        );
    }

    // Get fields for current section
    const getCurrentFields = () => {
        const section = activeTab as keyof EmploymentContent;
        
        if (section === 'career_categories') {
            return [
                { name: 'title', label: 'Title', type: 'text' },
                { name: 'description', label: 'Description', type: 'textarea' },
                { name: 'image', label: 'Image', type: 'image' },
                { name: 'link', label: 'Link', type: 'text' },
            ];
        }
        if (section === 'benefits') {
            return [
                { name: 'icon', label: 'Icon', type: 'select' },
                { name: 'title', label: 'Title', type: 'text' },
                { name: 'description', label: 'Description', type: 'textarea' },
            ];
        }
        if (section === 'stats') {
            return [
                { name: 'value', label: 'Value', type: 'text' },
                { name: 'label', label: 'Label', type: 'text' },
            ];
        }
        if (section === 'years_experience_options') {
            return [
                { name: 'label', label: 'Years', type: 'number' },
            ];
        }
        return [
            { name: 'label', label: 'Label', type: 'text' },
        ];
    };

    const getTableFields = () => {
        const section = activeTab as keyof EmploymentContent;
        
        if (section === 'career_categories') {
            return ['title', 'description', 'image', 'link'];
        }
        if (section === 'benefits') {
            return ['icon', 'title', 'description'];
        }
        if (section === 'stats') {
            return ['value', 'label'];
        }
        if (section === 'years_experience_options') {
            return ['value', 'label'];
        }
        return ['value', 'label'];
    };

    return (
        <>
            <Card className="shadow-sm rounded-2xl">
                {/* Header */}
                <div className="bg-[#F4F6F8] p-4 sm:p-5 -mt-6 rounded-t-md">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="flex items-center gap-4">
                            <CardTitle className="text-base sm:text-lg flex items-center gap-2 dark:text-black">
                                <Briefcase className="h-5 w-5" />
                                Employment Page Management
                            </CardTitle>
                        </div>

                        <div className="flex gap-2">
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => setRotatingWordsDialogOpen(true)}
                                className="text-xs sm:text-sm"
                            >
                                <RefreshCw className="h-3 w-3 sm:h-4 sm:w-4 mr-1" />
                                <span className="hidden sm:inline">Rotating Words</span>
                                <span className="sm:hidden">Words</span>
                            </Button>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={refreshData}
                                disabled={loading}
                                className="text-xs sm:text-sm"
                            >
                                <RefreshCw className={`h-3 w-3 sm:h-4 sm:w-4 mr-1 ${loading ? 'animate-spin' : ''}`} />
                                <span className="hidden sm:inline">Refresh</span>
                                <span className="sm:hidden">Sync</span>
                            </Button>
                        </div>
                    </div>
                </div>

                {/* Page Header Section */}
                <div className="border-b border-gray-200 px-4 sm:px-6 py-3 sm:py-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                            <ImageIcon className="h-5 w-5 text-[#6b0016]" />
                            <div>
                                <h3 className="text-sm sm:text-base font-semibold">Page Header</h3>
                                <p className="text-xs sm:text-sm text-gray-500">Manage title and banner image</p>
                            </div>
                        </div>
                        <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                                setHeaderTitle(content?.title || "");
                                setHeaderBannerPreview(content?.banner_image || "");
                                setHeaderBannerFile(null);
                                setHeaderDialogOpen(true);
                            }}
                            className="w-full sm:w-auto"
                        >
                            <Edit className="h-3 w-3 mr-1" />
                            Edit Header
                        </Button>
                    </div>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 mt-3">
                        <div>
                            <Label className="text-xs text-gray-500">Title</Label>
                            <p className="text-sm font-medium break-words">{content?.title || "Not set"}</p>
                        </div>
                        <div>
                            <Label className="text-xs text-gray-500">Banner Image</Label>
                            {content?.banner_image ? (
                                <div className="relative w-full h-16 sm:h-20 mt-1 rounded overflow-hidden">
                                    <img
                                        src={content.banner_image}
                                        alt="Banner"
                                        className="w-full h-full object-cover rounded"
                                    />
                                </div>
                            ) : (
                                <p className="text-sm text-gray-400">No image</p>
                            )}
                        </div>
                    </div>
                </div>

                <CardContent className="p-0">
                    {/* Loading State */}
                    {loading && !hasContent && (
                        <div className="flex justify-center items-center p-8">
                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#6b0016]"></div>
                            <span className="ml-2">Loading employment content...</span>
                        </div>
                    )}

                    {/* Error State */}
                    {error && !loading && !hasContent && (
                        <div className="p-4 text-center">
                            <div className="bg-red-50 text-red-600 p-4 rounded-lg inline-block">
                                Error loading content: {error}
                            </div>
                        </div>
                    )}

                    {/* Content Management Tabs */}
                    {hasContent && !loading && (
                        <div className="p-3 sm:p-4">
                            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                                <TabsList className="flex flex-wrap h-auto gap-1 mb-4 bg-gray-100 p-1">
                                    {SECTIONS.map((section) => (
                                        <TabsTrigger
                                            key={section.key}
                                            value={section.key}
                                            className="data-[state=active]:bg-[#6b0016] data-[state=active]:text-white text-xs sm:text-sm px-2 sm:px-3 py-1 sm:py-1.5"
                                        >
                                            {getSectionIcon(section.key)}
                                            <span className="ml-1 sm:ml-2 hidden xs:inline">{section.label}</span>
                                            <span className="ml-1 xs:hidden">{section.label.charAt(0)}</span>
                                        </TabsTrigger>
                                    ))}
                                </TabsList>

                                {SECTIONS.map((section) => (
                                    <TabsContent key={section.key} value={section.key} className="mt-4">
                                        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-4">
                                            <div className="flex items-center gap-2">
                                                {getSectionIcon(section.key)}
                                                <h3 className="text-base sm:text-lg font-semibold">{section.label}</h3>
                                                <Badge variant="secondary" className="text-xs">
                                                    {getSectionItems(section.key).length} items
                                                </Badge>
                                            </div>
                                            <Button
                                                size="sm"
                                                onClick={() => openAddForm(section.key)}
                                                className="bg-[#6b0016] hover:bg-[#8b001c] w-full sm:w-auto"
                                            >
                                                <Plus className="h-4 w-4 mr-1" />
                                                Add {section.label.slice(0, -1)}
                                            </Button>
                                        </div>

                                        {/* Mobile Card View */}
                                        <div className="block sm:hidden space-y-3">
                                            {getSectionItems(section.key).length === 0 ? (
                                                <div className="text-center text-gray-500 py-8 border rounded-lg">
                                                    No {section.label.toLowerCase()} found.
                                                </div>
                                            ) : (
                                                getSectionItems(section.key).map((item) => (
                                                    <div key={item.id} className="border rounded-lg p-3 bg-white">
                                                        {getTableFields().map((fieldName) => (
                                                            <div key={fieldName} className="mb-2">
                                                                <Label className="text-xs text-gray-500">
                                                                    {fieldName.charAt(0).toUpperCase() + fieldName.slice(1)}
                                                                </Label>
                                                                <div className="mt-1">
                                                                    {fieldName === 'image' ? (
                                                                        <ImageCell 
                                                                            imageUrl={item.image}
                                                                            alt={item.title || ''}
                                                                        />
                                                                    ) : fieldName === 'icon' ? (
                                                                        <div className="flex items-center gap-2">
                                                                            {(() => {
                                                                                const IconComponent = AVAILABLE_ICONS.find(i => i.value === item.icon)?.icon || Heart;
                                                                                return <IconComponent className="h-5 w-5 text-gold" />;
                                                                            })()}
                                                                            <span className="text-sm">{item.icon || '-'}</span>
                                                                        </div>
                                                                    ) : (
                                                                        <p className="text-sm break-words">
                                                                            {getDisplayValue(item, fieldName, section.key)}
                                                                        </p>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        ))}
                                                        <div className="flex gap-2 mt-3 pt-2 border-t">
                                                            <Button
                                                                size="sm"
                                                                variant="outline"
                                                                onClick={() => openEditForm(section.key, item)}
                                                                className="flex-1"
                                                            >
                                                                <Pencil className="h-3 w-3 mr-1" />
                                                                Edit
                                                            </Button>
                                                            <Button
                                                                size="sm"
                                                                variant="destructive"
                                                                onClick={() => openDeleteConfirm(section.key, item)}
                                                                className="flex-1"
                                                            >
                                                                <Trash2 className="h-3 w-3 mr-1" />
                                                                Delete
                                                            </Button>
                                                        </div>
                                                    </div>
                                                ))
                                            )}
                                        </div>

                                        {/* Desktop Table View */}
                                        <div className="hidden sm:block rounded-md border overflow-x-auto">
                                            <Table>
                                                <TableHeader>
                                                    <TableRow>
                                                        {getTableFields().map((fieldName) => (
                                                            <TableHead key={fieldName}>
                                                                {fieldName.charAt(0).toUpperCase() + fieldName.slice(1)}
                                                            </TableHead>
                                                        ))}
                                                        <TableHead className="w-[100px]">Actions</TableHead>
                                                    </TableRow>
                                                </TableHeader>
                                                <TableBody>
                                                    {getSectionItems(section.key).length === 0 ? (
                                                        <TableRow>
                                                            <TableCell colSpan={getTableFields().length + 1} className="text-center text-gray-500 py-8">
                                                                No {section.label.toLowerCase()} found. Click &quot;Add&quot; to create one.
                                                            </TableCell>
                                                        </TableRow>
                                                    ) : (
                                                        getSectionItems(section.key).map((item) => (
                                                            <TableRow key={item.id} className="hover:bg-gray-50">
                                                                {getTableFields().map((fieldName) => (
                                                                    <TableCell key={fieldName}>
                                                                        {fieldName === 'image' ? (
                                                                            <ImageCell 
                                                                                imageUrl={item.image}
                                                                                alt={item.title || ''}
                                                                            />
                                                                        ) : fieldName === 'icon' ? (
                                                                            <div className="flex items-center gap-2">
                                                                                {(() => {
                                                                                    const IconComponent = AVAILABLE_ICONS.find(i => i.value === item.icon)?.icon || Heart;
                                                                                    return <IconComponent className="h-5 w-5 text-gold" />;
                                                                                })()}
                                                                                <span className="text-sm text-muted-foreground">{item.icon || '-'}</span>
                                                                            </div>
                                                                        ) : (
                                                                            <div className="max-w-[200px] truncate">
                                                                                {getDisplayValue(item, fieldName, section.key)}
                                                                            </div>
                                                                        )}
                                                                    </TableCell>
                                                                ))}
                                                                <TableCell>
                                                                    <DropdownMenu>
                                                                        <DropdownMenuTrigger asChild>
                                                                            <Button variant="ghost" className="h-8 w-8 p-0">
                                                                                <ChevronRight className="h-4 w-4" />
                                                                            </Button>
                                                                        </DropdownMenuTrigger>
                                                                        <DropdownMenuContent align="end">
                                                                            <DropdownMenuItem onClick={() => openEditForm(section.key, item)}>
                                                                                <Pencil className="h-4 w-4 mr-2" />
                                                                                Edit
                                                                            </DropdownMenuItem>
                                                                            <DropdownMenuSeparator />
                                                                            <DropdownMenuItem
                                                                                onClick={() => openDeleteConfirm(section.key, item)}
                                                                                className="text-red-600"
                                                                            >
                                                                                <Trash2 className="h-4 w-4 mr-2" />
                                                                                Delete
                                                                            </DropdownMenuItem>
                                                                        </DropdownMenuContent>
                                                                    </DropdownMenu>
                                                                </TableCell>
                                                            </TableRow>
                                                        ))
                                                    )}
                                                </TableBody>
                                            </Table>
                                        </div>
                                    </TabsContent>
                                ))}
                            </Tabs>
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Add/Edit Form Dialog */}
            <Dialog open={formDialogOpen} onOpenChange={setFormDialogOpen}>
                <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto w-[95vw] sm:w-full">
                    <DialogHeader>
                        <DialogTitle className="text-base sm:text-lg">
                            {editingItem ? `Edit ${SECTIONS.find(s => s.key === activeTab)?.label.slice(0, -1)}` : `Add ${SECTIONS.find(s => s.key === activeTab)?.label.slice(0, -1)}`}
                        </DialogTitle>
                        <DialogDescription className="text-xs sm:text-sm">
                            {editingItem ? "Update the item details below." : "Fill in the details to add a new item."}
                        </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-4 py-4">
                        {getCurrentFields().map((field) => (
                            <div key={field.name} className="space-y-2">
                                <Label className="text-sm">
                                    {field.label}
                                    {activeTab === 'years_experience_options' && (
                                        <span className="text-xs text-red-500 ml-2">(Numbers only - will be stored as number)</span>
                                    )}
                                    {(activeTab === 'security_skills_options' || 
                                      activeTab === 'physical_capabilities_options' ||
                                      activeTab === 'professional_traits_options' ||
                                      activeTab === 'certification_options' ||
                                      activeTab === 'education_levels' ||
                                      activeTab === 'shift_preferences' ||
                                      activeTab === 'availability_options') && (
                                        <span className="text-xs text-green-500 ml-2">(Value will be auto-generated from label)</span>
                                    )}
                                    {activeTab === 'days_of_week' && (
                                        <span className="text-xs text-green-500 ml-2">(Value will be auto-generated as 3-letter code)</span>
                                    )}
                                </Label>
                                
                                {field.type === 'select' ? (
                                    <Select
                                        value={formIcon}
                                        onValueChange={setFormIcon}
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select icon" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {AVAILABLE_ICONS.map((option) => {
                                                const IconComponent = option.icon;
                                                return (
                                                    <SelectItem key={option.value} value={option.value}>
                                                        <div className="flex items-center gap-2">
                                                            <IconComponent className="h-4 w-4" />
                                                            <span>{option.label}</span>
                                                        </div>
                                                    </SelectItem>
                                                );
                                            })}
                                        </SelectContent>
                                    </Select>
                                ) : field.type === 'textarea' ? (
                                    <Textarea
                                        value={formDescription}
                                        onChange={(e) => setFormDescription(e.target.value)}
                                        rows={3}
                                        className="text-sm"
                                        placeholder="Enter description"
                                    />
                                ) : field.type === 'image' ? (
                                    <div className="space-y-2">
                                        <Input
                                            type="file"
                                            accept="image/*"
                                            onChange={handleImageChange}
                                            ref={fileInputRef}
                                            className="text-sm"
                                        />
                                        {imagePreview && (
                                            <div className="relative w-full h-32 mt-2 border rounded overflow-hidden bg-gray-50">
                                                <img
                                                    src={imagePreview}
                                                    alt="Preview"
                                                    className="w-full h-full object-contain"
                                                />
                                            </div>
                                        )}
                                    </div>
                                ) : field.type === 'number' ? (
                                    <Input
                                        type="text"
                                        value={formLabel}
                                        onChange={(e) => handleLabelChange(e.target.value)}
                                        placeholder="Enter years (e.g., 5)"
                                        className="text-sm"
                                        maxLength={2}
                                    />
                                ) : (
                                    <Input
                                        type="text"
                                        value={
                                            activeTab === 'career_categories' && field.name === 'title' ? formTitle :
                                            activeTab === 'career_categories' && field.name === 'link' ? formLink :
                                            activeTab === 'benefits' && field.name === 'title' ? formTitle :
                                            activeTab === 'stats' && field.name === 'value' ? formValue :
                                            activeTab === 'stats' && field.name === 'label' ? formLabel :
                                            formLabel
                                        }
                                        onChange={(e) => {
                                            if (activeTab === 'career_categories' && field.name === 'title') {
                                                setFormTitle(e.target.value);
                                            } else if (activeTab === 'career_categories' && field.name === 'link') {
                                                setFormLink(e.target.value);
                                            } else if (activeTab === 'benefits' && field.name === 'title') {
                                                setFormTitle(e.target.value);
                                            } else if (activeTab === 'stats' && field.name === 'value') {
                                                setFormValue(e.target.value);
                                            } else if (activeTab === 'stats' && field.name === 'label') {
                                                setFormLabel(e.target.value);
                                            } else {
                                                handleLabelChange(e.target.value);
                                            }
                                        }}
                                        placeholder={
                                            activeTab === 'years_experience_options' ? "Enter number only, e.g., 5" :
                                            activeTab === 'days_of_week' ? "Enter full day name, e.g., Monday" :
                                            activeTab === 'stats' && field.name === 'value' ? "Enter value, e.g., 200+" :
                                            activeTab === 'stats' && field.name === 'label' ? "Enter label, e.g., Active Officers" :
                                            `Enter ${field.label.toLowerCase()}`
                                        }
                                        className="text-sm"
                                    />
                                )}
                                
                                {/* Preview auto-generated value */}
                                {activeTab !== 'career_categories' && activeTab !== 'benefits' && activeTab !== 'stats' && formLabel && (
                                    <div className="mt-1">
                                        {activeTab === 'years_experience_options' && (
                                            <p className="text-xs text-green-600">
                                                Value to be stored: <strong>{extractNumber(formLabel)}</strong> | Label: <strong>{formLabel} years</strong>
                                            </p>
                                        )}
                                        {(activeTab === 'security_skills_options' || 
                                          activeTab === 'physical_capabilities_options' ||
                                          activeTab === 'professional_traits_options' ||
                                          activeTab === 'certification_options' ||
                                          activeTab === 'education_levels' ||
                                          activeTab === 'shift_preferences' ||
                                          activeTab === 'availability_options') && (
                                            <p className="text-xs text-green-600">
                                                Value (auto-generated): <strong>{convertToValue(formLabel, activeTab)}</strong> | Label: <strong>{formLabel}</strong>
                                            </p>
                                        )}
                                        {activeTab === 'days_of_week' && (
                                            <p className="text-xs text-green-600">
                                                Value (auto-generated): <strong>{convertToValue(formLabel, activeTab)}</strong> | Label: <strong>{formLabel}</strong>
                                            </p>
                                        )}
                                    </div>
                                )}
                            </div>
                        ))}
                        
                        {/* Validation Error Message */}
                        {validationError && (
                            <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                                <p className="text-sm text-red-600 flex items-center gap-2">
                                    <AlertCircle className="h-4 w-4" />
                                    {validationError}
                                </p>
                            </div>
                        )}
                    </div>

                    <DialogFooter className="flex-col sm:flex-row gap-2">
                        <Button variant="outline" onClick={() => {
                            setFormDialogOpen(false);
                            setValidationError("");
                        }} className="w-full sm:w-auto">
                            Cancel
                        </Button>
                        <Button onClick={handleFormSubmit} className="bg-[#6b0016] hover:bg-[#8b001c] w-full sm:w-auto">
                            {editingItem ? "Update" : "Add"}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Delete Confirmation Dialog */}
            <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
                <DialogContent className="sm:max-w-[425px] w-[95vw] sm:w-full">
                    <DialogHeader>
                        <DialogTitle className="text-base sm:text-xl font-semibold text-red-600">
                            Delete Item
                        </DialogTitle>
                        <DialogDescription className="text-xs sm:text-sm">
                            Are you sure you want to delete this item?
                        </DialogDescription>
                    </DialogHeader>

                    {deletingItem && (
                        <div className="py-4">
                            <div className="bg-red-50 border border-red-200 rounded-lg p-3 sm:p-4">
                                <div className="flex items-start gap-3">
                                    <AlertCircle className="h-5 w-5 text-red-600 mt-0.5 flex-shrink-0" />
                                    <div>
                                        <p className="font-medium text-sm sm:text-base break-words">
                                            {deletingItem.item.title || deletingItem.item.label || `Item #${deletingItem.item.id}`}
                                        </p>
                                        {deletingItem.item.description && (
                                            <p className="text-xs sm:text-sm text-gray-600 mt-1 break-words">
                                                {deletingItem.item.description}
                                            </p>
                                        )}
                                    </div>
                                </div>
                            </div>
                            <p className="text-xs sm:text-sm text-red-600 mt-3">
                                This action cannot be undone. The item will be permanently deleted.
                            </p>
                        </div>
                    )}

                    <DialogFooter className="flex-col sm:flex-row gap-2">
                        <Button variant="outline" onClick={() => setDeleteDialogOpen(false)} className="w-full sm:w-auto">
                            Cancel
                        </Button>
                        <Button variant="destructive" onClick={handleDeleteConfirm} className="w-full sm:w-auto">
                            Delete Item
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Rotating Words Dialog */}
            <Dialog open={rotatingWordsDialogOpen} onOpenChange={setRotatingWordsDialogOpen}>
                <DialogContent className="sm:max-w-[500px] w-[95vw] sm:w-full">
                    <DialogHeader>
                        <DialogTitle className="text-base sm:text-lg">Rotating Words</DialogTitle>
                        <DialogDescription className="text-xs sm:text-sm">
                            Manage the words that rotate in the hero section.
                        </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-4 py-4">
                        <div className="flex gap-2">
                            <Input
                                placeholder="Enter a word (e.g., Growth, Strength)"
                                value={newWord}
                                onChange={(e) => setNewWord(e.target.value)}
                                onKeyPress={(e) => e.key === 'Enter' && handleAddRotatingWord()}
                                className="text-sm"
                            />
                            <Button onClick={handleAddRotatingWord} size="sm">
                                <Plus className="h-4 w-4" />
                            </Button>
                        </div>

                        <div className="space-y-2">
                            <Label className="text-sm">Current Words</Label>
                            <div className="flex flex-wrap gap-2">
                                {rotatingWords.map((word, index) => (
                                    <Badge key={index} variant="secondary" className="text-xs sm:text-sm py-1.5">
                                        {word}
                                        <button
                                            onClick={() => handleRemoveRotatingWord(index)}
                                            className="ml-2 hover:text-red-600"
                                        >
                                            <X className="h-3 w-3" />
                                        </button>
                                    </Badge>
                                ))}
                                {rotatingWords.length === 0 && (
                                    <p className="text-gray-500 text-xs sm:text-sm">No words added yet.</p>
                                )}
                            </div>
                        </div>

                        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                            <p className="text-xs sm:text-sm text-yellow-800">
                                <AlertCircle className="h-4 w-4 inline mr-1" />
                                Note: Rotating words update requires backend API modification. Please contact administrator to save changes.
                            </p>
                        </div>
                    </div>

                    <DialogFooter>
                        <Button variant="outline" onClick={() => setRotatingWordsDialogOpen(false)} className="w-full sm:w-auto">
                            Close
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Page Header Edit Dialog */}
            <Dialog open={headerDialogOpen} onOpenChange={setHeaderDialogOpen}>
                <DialogContent className="sm:max-w-[500px] w-[95vw] sm:w-full">
                    <DialogHeader>
                        <DialogTitle className="text-base sm:text-lg">Edit Page Header</DialogTitle>
                        <DialogDescription className="text-xs sm:text-sm">
                            Update the title and banner image for the employment page.
                        </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-4 py-4">
                        <div className="space-y-2">
                            <Label htmlFor="header-title" className="text-sm">Page Title</Label>
                            <Input
                                id="header-title"
                                type="text"
                                value={headerTitle}
                                onChange={(e) => setHeaderTitle(e.target.value)}
                                placeholder="Enter page title"
                                className="text-sm"
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="header-banner" className="text-sm">Banner Image</Label>
                            <Input
                                id="header-banner"
                                type="file"
                                accept="image/*"
                                onChange={handleHeaderImageChange}
                                ref={headerImageInputRef}
                                className="text-sm"
                            />
                            {headerBannerPreview && (
                                <div className="relative w-full h-32 sm:h-40 mt-2 border rounded overflow-hidden bg-gray-50">
                                    <div className="absolute top-2 right-2 z-10">
                                        <Button
                                            variant="destructive"
                                            size="sm"
                                            type="button"
                                            onClick={() => {
                                                setHeaderBannerFile(null);
                                                setHeaderBannerPreview("");
                                                if (headerImageInputRef.current) {
                                                    headerImageInputRef.current.value = "";
                                                }
                                            }}
                                        >
                                            <X className="h-3 w-3 sm:h-4 sm:w-4" />
                                        </Button>
                                    </div>
                                    <img
                                        src={headerBannerPreview}
                                        alt="Banner preview"
                                        className="w-full h-full object-contain"
                                    />
                                </div>
                            )}
                            <p className="text-xs text-gray-500">
                                Recommended size: 1920x400 pixels. Max file size: 5MB.
                            </p>
                        </div>
                    </div>

                    <DialogFooter className="flex-col sm:flex-row gap-2">
                        <Button variant="outline" onClick={() => setHeaderDialogOpen(false)} className="w-full sm:w-auto">
                            Cancel
                        </Button>
                        <Button 
                            onClick={handleHeaderSubmit} 
                            className="bg-[#6b0016] hover:bg-[#8b001c] w-full sm:w-auto"
                            disabled={loading}
                        >
                            {loading ? "Saving..." : "Save Changes"}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}