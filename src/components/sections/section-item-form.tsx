// components/sections/section-item-form.tsx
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
import { Loader2, ListChecks, Upload, X, Plus, Trash2 } from "lucide-react"
import { createSectionItem, updateSectionItem } from '@/store/slices/sectionSlice'
import SweetAlertService from '@/lib/sweetAlert'
import { useAppDispatch } from '@/hooks/useAppDispatch'
import { ParsedSectionItem } from '@/app/types/section.type'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import {
    Tabs,
    TabsContent,
    TabsList,
    TabsTrigger,
} from "@/components/ui/tabs"

interface SectionItemFormProps {
    isOpen: boolean
    onOpenChange: (open: boolean) => void
    sectionId: number
    item?: ParsedSectionItem | null
    refreshData?: () => void
}

interface SectionItemFormData {
    title: string
    subTitle: string
    content: string
    features: string[]
    image: File | null
    existingImage?: string
}

export function SectionItemForm({
    isOpen,
    onOpenChange,
    sectionId,
    item,
    refreshData
}: SectionItemFormProps) {
    const dispatch = useAppDispatch()
    const isEditMode = !!item

    // Form state
    const [formData, setFormData] = useState<SectionItemFormData>({
        title: '',
        subTitle: '',
        content: '',
        features: [],
        image: null,
        existingImage: ''
    })

    // Feature input state
    const [featureInput, setFeatureInput] = useState('')

    // Image preview
    const [imagePreview, setImagePreview] = useState<string>('')

    // Loading state
    const [isLoading, setIsLoading] = useState(false)

    // Populate form when editing
    useEffect(() => {
        if (item) {
            setFormData({
                title: item.title || '',
                subTitle: item.subTitle || '',
                content: item.content || '',
                features: item.features || [],
                image: null,
                existingImage: item.image || ''
            })
            setImagePreview(item.image || '')
        } else {
            resetForm()
        }
    }, [item])

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target
        setFormData(prev => ({
            ...prev,
            [name]: value
        }))
    }

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (file) {
            if (!file.type.startsWith('image/')) {
                SweetAlertService.error('Invalid File', 'Please select an image file.')
                return
            }

            if (file.size > 2 * 1024 * 1024) {
                SweetAlertService.error('File Too Large', 'Image must be less than 2MB.')
                return
            }

            setFormData(prev => ({ ...prev, image: file }))
            const reader = new FileReader()
            reader.onloadend = () => {
                setImagePreview(reader.result as string)
            }
            reader.readAsDataURL(file)
        }
    }

    const handleRemoveImage = () => {
        setFormData(prev => ({ ...prev, image: null, existingImage: '' }))
        setImagePreview('')
    }

    // Feature management
    const handleAddFeature = () => {
        if (featureInput.trim()) {
            setFormData(prev => ({
                ...prev,
                features: [...prev.features, featureInput.trim()]
            }))
            setFeatureInput('')
        }
    }

    const handleRemoveFeature = (index: number) => {
        setFormData(prev => ({
            ...prev,
            features: prev.features.filter((_, i) => i !== index)
        }))
    }

    const resetForm = () => {
        setFormData({
            title: '',
            subTitle: '',
            content: '',
            features: [],
            image: null,
            existingImage: ''
        })
        setImagePreview('')
        setFeatureInput('')
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()

        if (!formData.title) {
            SweetAlertService.error('Validation Error', 'Title is required.')
            return
        }

        setIsLoading(true)

        try {
            const submitData = new FormData()
            submitData.append('section_id', sectionId.toString())
            submitData.append('title', formData.title)
            submitData.append('subTitle', formData.subTitle || '')
            submitData.append('content', formData.content || '')
            submitData.append('features', JSON.stringify(formData.features))

            if (formData.image) {
                submitData.append('image', formData.image)
            }

            if (isEditMode && item) {
                await dispatch(updateSectionItem({
                    id: item.id,
                    data: submitData
                })).unwrap()

                SweetAlertService.success(
                    'Item Updated',
                    `"${formData.title}" has been updated successfully.`,
                    { timer: 1500, showConfirmButton: false }
                )
            } else {
                await dispatch(createSectionItem(submitData)).unwrap()

                SweetAlertService.success(
                    'Item Created',
                    `"${formData.title}" has been created successfully.`,
                    { timer: 1500, showConfirmButton: false }
                )
            }

            if (refreshData) {
                refreshData()
            }

            onOpenChange(false)
            resetForm()
        } catch (error) {
            SweetAlertService.error(
                isEditMode ? 'Update Failed' : 'Create Failed',
                `There was an error ${isEditMode ? 'updating' : 'creating'} the item. Please try again.`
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
            <DialogContent className="sm:max-w-[700px] max-h-[80vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle className="text-xl font-semibold flex items-center gap-2">
                        <ListChecks className="h-5 w-5" />
                        {isEditMode ? 'Edit Section Item' : 'Add New Section Item'}
                    </DialogTitle>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-6">
                    <Tabs defaultValue="basic" className="w-full">
                        <TabsList className="grid grid-cols-3 mb-4">
                            <TabsTrigger value="basic">Basic Info</TabsTrigger>
                            {/* <TabsTrigger value="content">Content</TabsTrigger> */}
                            <TabsTrigger value="features">Features</TabsTrigger>
                        </TabsList>

                        <TabsContent value="basic" className="space-y-4">
                            {/* Title */}
                            <div className="space-y-2">
                                <Label htmlFor="title">
                                    Title <span className="text-red-500">*</span>
                                </Label>
                                <Input
                                    id="title"
                                    name="title"
                                    value={formData.title}
                                    onChange={handleInputChange}
                                    placeholder="Enter item title"
                                    required
                                />
                            </div>

                            {/* Subtitle */}
                            <div className="space-y-2">
                                <Label htmlFor="subTitle">Subtitle</Label>
                                <Textarea
                                    id="subTitle"
                                    name="subTitle"
                                    value={formData.subTitle}
                                    onChange={handleInputChange}
                                    placeholder="Enter subtitle (optional)"
                                />
                            </div>

                            {/* Image Upload */}
                            <div className="space-y-2">
                                <Label>Image</Label>
                                <div className="flex items-start gap-4">
                                    <div className="relative">
                                        <Avatar className="w-24 h-24 rounded-lg border-2 border-gray-200">
                                            {imagePreview ? (
                                                <AvatarImage src={imagePreview} alt="Preview" className="object-cover" />
                                            ) : (
                                                <AvatarFallback className="bg-gray-100 rounded-lg">
                                                    <Upload className="h-8 w-8 text-gray-400" />
                                                </AvatarFallback>
                                            )}
                                        </Avatar>
                                        {imagePreview && (
                                            <Button
                                                type="button"
                                                variant="destructive"
                                                size="icon"
                                                className="absolute -top-2 -right-2 h-6 w-6 rounded-full"
                                                onClick={handleRemoveImage}
                                            >
                                                <X className="h-3 w-3" />
                                            </Button>
                                        )}
                                    </div>

                                    <div className="flex-1">
                                        <input
                                            type="file"
                                            id="image-upload"
                                            accept="image/*"
                                            className="hidden"
                                            onChange={handleImageChange}
                                        />
                                        <Button
                                            type="button"
                                            variant="outline"
                                            onClick={() => document.getElementById('image-upload')?.click()}
                                            className="w-full h-24 border-dashed flex flex-col gap-2"
                                        >
                                            <Upload className="h-6 w-6" />
                                            <span className="text-sm">Click to upload image</span>
                                        </Button>
                                        <p className="text-xs text-gray-500 mt-1">
                                            Max size: 2MB. Supported: JPG, PNG, GIF
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </TabsContent>
                                        {/* content */}
                        {/* <TabsContent value="content" className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="content">Content (HTML supported)</Label>
                                <Textarea
                                    id="content"
                                    name="content"
                                    value={formData.content}
                                    onChange={handleInputChange}
                                    placeholder="Enter HTML content or description..."
                                    rows={8}
                                />
                                <p className="text-xs text-gray-500">
                                    You can use HTML tags for formatting
                                </p>
                            </div>
                        </TabsContent> */}

                        <TabsContent value="features" className="space-y-4">
                            {/* Features List */}
                            <div className="space-y-4">
                                <Label>Features</Label>

                                {/* Add Feature Input */}
                                <div className="flex gap-2">
                                    <Input
                                        value={featureInput}
                                        onChange={(e) => setFeatureInput(e.target.value)}
                                        placeholder="Enter a feature"
                                        onKeyPress={(e) => {
                                            if (e.key === 'Enter') {
                                                e.preventDefault();
                                                handleAddFeature();
                                            }
                                        }}
                                    />
                                    <Button
                                        type="button"
                                        onClick={handleAddFeature}
                                        variant="outline"
                                    >
                                        <Plus className="h-4 w-4" />
                                    </Button>
                                </div>

                                {/* Features List */}
                                {formData.features.length > 0 ? (
                                    <div className="space-y-2 border rounded-lg p-3 max-h-[200px] overflow-y-auto">
                                        {formData.features.map((feature, index) => (
                                            <div
                                                key={index}
                                                className="flex items-center justify-between p-2 bg-gray-50 rounded"
                                            >
                                                <span className="text-sm">{feature}</span>
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={() => handleRemoveFeature(index)}
                                                    className="text-red-600 h-6 w-6 p-0"
                                                >
                                                    <Trash2 className="h-3 w-3" />
                                                </Button>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <p className="text-sm text-gray-500 text-center py-4 border rounded-lg">
                                        No features added yet
                                    </p>
                                )}
                            </div>
                        </TabsContent>
                    </Tabs>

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
                                isEditMode ? 'Update Item' : 'Create Item'
                            )}
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    )
}
