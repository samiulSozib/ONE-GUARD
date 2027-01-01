// components/sections/section-form.tsx
'use client'

import { useState, useEffect } from 'react'
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { Loader2, LayoutGrid } from "lucide-react"
import { createSection, updateSection } from '@/store/slices/sectionSlice'
import SweetAlertService from '@/lib/sweetAlert'
import { useAppDispatch } from '@/hooks/useAppDispatch'
import { ParsedSection } from '@/app/types/section.type'

interface SectionFormProps {
    isOpen: boolean
    onOpenChange: (open: boolean) => void
    section?: ParsedSection | null
    refreshData?: () => void
}

interface SectionFormData {
    name: string
    slug: string
    status: boolean
    header: string
    title: string
    subTitle: string
}

export function SectionForm({ 
    isOpen, 
    onOpenChange, 
    section, 
    refreshData 
}: SectionFormProps) {
    const dispatch = useAppDispatch()
    const isEditMode = !!section

    // Form state
    const [formData, setFormData] = useState<SectionFormData>({
        name: '',
        slug: '',
        status: true,
        header: '',
        title: '',
        subTitle: ''
    })

    // Loading state
    const [isLoading, setIsLoading] = useState(false)

    // Generate slug from name
    const generateSlug = (name: string) => {
        return name
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '_')
            .replace(/^_+|_+$/g, '');
    };

    // Populate form when editing
    useEffect(() => {
        if (section) {
            setFormData({
                name: section.name || '',
                slug: section.slug || '',
                status: section.status !== false,
                header: section.header || '',
                title: section.title || '',
                subTitle: section.subTitle || ''
            })
        } else {
            resetForm()
        }
    }, [section])

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target
        
        if (name === 'name' && !isEditMode) {
            // Auto-generate slug when name changes in create mode
            setFormData(prev => ({
                ...prev,
                [name]: value,
                slug: generateSlug(value)
            }))
        } else {
            setFormData(prev => ({
                ...prev,
                [name]: value
            }))
        }
    }

    const handleSlugChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = generateSlug(e.target.value);
        setFormData(prev => ({
            ...prev,
            slug: value
        }));
    };

    const handleStatusChange = (checked: boolean) => {
        setFormData(prev => ({
            ...prev,
            status: checked
        }))
    }

    const resetForm = () => {
        setFormData({
            name: '',
            slug: '',
            status: true,
            header: '',
            title: '',
            subTitle: ''
        })
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()

        // Validation
        if (!formData.name) {
            SweetAlertService.error('Validation Error', 'Section name is required.')
            return
        }

        if (!formData.slug) {
            SweetAlertService.error('Validation Error', 'Section slug is required.')
            return
        }

        setIsLoading(true)

        try {
            if (isEditMode && section) {
                // Update existing section
                await dispatch(updateSection({ 
                    id: section.id, 
                    data: formData 
                })).unwrap()
                
                SweetAlertService.success(
                    'Section Updated',
                    `Section "${formData.name}" has been updated successfully.`,
                    { timer: 1500, showConfirmButton: false }
                )
            } else {
                // Create new section
                await dispatch(createSection(formData)).unwrap()
                
                SweetAlertService.success(
                    'Section Created',
                    `Section "${formData.name}" has been created successfully.`,
                    { timer: 1500, showConfirmButton: false }
                )
            }

            // Refresh data if callback provided
            if (refreshData) {
                refreshData()
            }

            // Close dialog and reset form
            onOpenChange(false)
            resetForm()
        } catch (error) {
            SweetAlertService.error(
                isEditMode ? 'Update Failed' : 'Create Failed',
                `There was an error ${isEditMode ? 'updating' : 'creating'} the section. Please try again.`
            )
        } finally {
            setIsLoading(false)
        }
    }

    const closeDialog = () => {
        onOpenChange(false)
        resetForm()
    }

    return (
        <Dialog open={isOpen} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[600px] max-h-[80vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle className="text-xl font-semibold flex items-center gap-2">
                        <LayoutGrid className="h-5 w-5" />
                        {isEditMode ? 'Edit Section' : 'Add New Section'}
                    </DialogTitle>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Name */}
                    <div className="space-y-2">
                        <Label htmlFor="name">
                            Section Name <span className="text-red-500">*</span>
                        </Label>
                        <Input
                            id="name"
                            name="name"
                            value={formData.name}
                            onChange={handleInputChange}
                            placeholder="e.g., Services, About Us, Industries"
                            required
                        />
                    </div>

                    {/* Slug */}
                    <div className="space-y-2">
                        <Label htmlFor="slug">
                            Slug <span className="text-red-500">*</span>
                        </Label>
                        <Input
                            id="slug"
                            name="slug"
                            value={formData.slug}
                            onChange={handleSlugChange}
                            placeholder="services, about_us, industries"
                            required
                        />
                        <p className="text-xs text-gray-500">
                            URL-friendly identifier (lowercase, underscores only)
                        </p>
                    </div>

                    {/* Status */}
                    <div className="flex items-center justify-between">
                        <div>
                            <Label htmlFor="status">Status</Label>
                            <p className="text-xs text-gray-500">
                                Enable or disable this section
                            </p>
                        </div>
                        <Switch
                            id="status"
                            checked={formData.status}
                            onCheckedChange={handleStatusChange}
                        />
                    </div>

                    {/* Header */}
                    <div className="space-y-2">
                        <Label htmlFor="header">Header Text</Label>
                        <Input
                            id="header"
                            name="header"
                            value={formData.header}
                            onChange={handleInputChange}
                            placeholder="e.g., What We Offer, Serving Allover State Of California"
                        />
                        <p className="text-xs text-gray-500">
                            Small heading text above the main title
                        </p>
                    </div>

                    {/* Title */}
                    <div className="space-y-2">
                        <Label htmlFor="title">Title</Label>
                        <Input
                            id="title"
                            name="title"
                            value={formData.title}
                            onChange={handleInputChange}
                            placeholder="e.g., Our Services, Industries We Serve"
                        />
                    </div>

                    {/* SubTitle */}
                    <div className="space-y-2">
                        <Label htmlFor="subTitle">Subtitle / Description</Label>
                        <Textarea
                            id="subTitle"
                            name="subTitle"
                            value={formData.subTitle}
                            onChange={handleInputChange}
                            placeholder="Enter a brief description for this section..."
                            rows={3}
                        />
                    </div>

                    {/* Footer Actions */}
                    <div className="flex justify-end gap-3 pt-4 border-t">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={closeDialog}
                            disabled={isLoading}
                        >
                            Cancel
                        </Button>
                        
                        <Button
                            type="submit"
                            disabled={isLoading}
                            className="bg-[#6b0016] hover:bg-[#8b001c] text-white"
                        >
                            {isLoading ? (
                                <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    {isEditMode ? 'Updating...' : 'Creating...'}
                                </>
                            ) : (
                                isEditMode ? 'Update Section' : 'Create Section'
                            )}
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    )
}