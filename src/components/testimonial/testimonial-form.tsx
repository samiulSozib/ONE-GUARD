// components/testimonials/TestimonialForm.tsx
'use client'

import { useState, useEffect } from 'react'
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import Image from "next/image"
import { FloatingLabelInput } from "../ui/floating-input"
import { FloatingLabelSelect } from "../ui/floating-select"
import { FloatingLabelTextarea } from "../ui/floating-textarea"
import { Loader2, Star, Upload, X } from "lucide-react"
import { Checkbox } from "../ui/checkbox"
import { createTestimonial, updateTestimonial } from '@/store/slices/testimonialSlice'
import SweetAlertService from '@/lib/sweetAlert'
import { useAppDispatch } from '@/hooks/useAppDispatch'
import { Testimonial } from '@/app/types/testimonial'
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar"

interface TestimonialFormProps {
    isOpen: boolean
    onOpenChange: (open: boolean) => void
    testimonial?: Testimonial | null
    refreshData?: () => void
}

interface TestimonialFormData {
    name: string
    role: string
    company: string
    content: string
    rating: number
    image: File | null
    existingImage?: string
}

export function TestimonialForm({ 
    isOpen, 
    onOpenChange, 
    testimonial, 
    refreshData 
}: TestimonialFormProps) {
    const dispatch = useAppDispatch()
    const isEditMode = !!testimonial

    // Form state
    const [formData, setFormData] = useState<TestimonialFormData>({
        name: '',
        role: '',
        company: '',
        content: '',
        rating: 5,
        image: null,
        existingImage: ''
    })

    // Preview image URL
    const [imagePreview, setImagePreview] = useState<string>('')
    
    // Loading state
    const [isLoading, setIsLoading] = useState(false)

    // Rating hover state
    const [hoverRating, setHoverRating] = useState<number | null>(null)

    // Populate form when editing
    useEffect(() => {
        if (testimonial) {
            setFormData({
                name: testimonial.name || '',
                role: testimonial.role || '',
                company: testimonial.company || '',
                content: testimonial.content || '',
                rating: testimonial.rating || 5,
                image: null,
                existingImage: testimonial.image || ''
            })
            setImagePreview(testimonial.image || '')
        } else {
            resetForm()
        }
    }, [testimonial])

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

    const handleRatingClick = (rating: number) => {
        setFormData(prev => ({ ...prev, rating }))
    }

    const resetForm = () => {
        setFormData({
            name: '',
            role: '',
            company: '',
            content: '',
            rating: 5,
            image: null,
            existingImage: ''
        })
        setImagePreview('')
        setHoverRating(null)
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()

        // Validation
        if (!formData.name || !formData.role || !formData.company || !formData.content) {
            SweetAlertService.error(
                'Validation Error',
                'Please fill in all required fields.'
            )
            return
        }

        setIsLoading(true)

        try {
            // Create FormData for API
            const submitData = new FormData()
            submitData.append('name', formData.name)
            submitData.append('role', formData.role)
            submitData.append('company', formData.company)
            submitData.append('content', formData.content)
            submitData.append('rating', formData.rating.toString())
            
            if (formData.image) {
                submitData.append('image', formData.image)
            }

            let response
            if (isEditMode && testimonial) {
                // Update existing testimonial
                response = await dispatch(updateTestimonial({ 
                    id: testimonial.id, 
                    data: submitData 
                })).unwrap()
                
                SweetAlertService.success(
                    'Testimonial Updated',
                    `${formData.name}'s testimonial has been updated successfully.`,
                    { timer: 1500, showConfirmButton: false }
                )
            } else {
                // Create new testimonial
                response = await dispatch(createTestimonial(submitData)).unwrap()
                
                SweetAlertService.success(
                    'Testimonial Created',
                    `${formData.name}'s testimonial has been created successfully.`,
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
                `There was an error ${isEditMode ? 'updating' : 'creating'} the testimonial. Please try again.`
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
            <DialogContent className="sm:max-w-[800px] w-[80vw] max-w-[80vw] mx-auto max-h-[80vh] overflow-y-auto dark:bg-gray-900 p-4 sm:p-6">
                {/* Header */}
                <DialogHeader className="hidden">
                    <DialogTitle>{isEditMode ? 'Edit Testimonial' : 'Add New Testimonial'}</DialogTitle>
                </DialogHeader>
                <div className="flex items-center gap-2 text-lg font-semibold mb-4 sm:mb-6">
                    <Image src="/images/logo.png" alt="" width={24} height={24} />
                    <span className="whitespace-nowrap">
                        {isEditMode ? 'Edit Testimonial' : 'Add New Testimonial'}
                    </span>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="grid grid-cols-2 gap-3 sm:gap-4 mb-4">
                        
                        {/* Image Upload Section */}
                        <div className="col-span-2 mb-2">
                            <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 block">
                                Profile Image
                            </label>
                            <div className="flex items-start gap-4">
                                {/* Image Preview */}
                                <div className="relative">
                                    <Avatar className="w-24 h-24 border-2 border-gray-200">
                                        {imagePreview ? (
                                            <AvatarImage src={imagePreview} alt="Preview" />
                                        ) : (
                                            <AvatarFallback className="bg-[#b9a58b] text-white text-2xl">
                                                {formData.name ? formData.name.charAt(0).toUpperCase() : 'TM'}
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

                                {/* Upload Button */}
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
                                        Supported formats: JPG, PNG, GIF (Max 5MB)
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Name */}
                        <div className="col-span-1">
                            <FloatingLabelInput 
                                label="Full Name *"
                                name="name"
                                value={formData.name}
                                onChange={handleInputChange}
                                required
                            />
                        </div>

                        {/* Role */}
                        <div className="col-span-1">
                            <FloatingLabelInput 
                                label="Role/Position *"
                                name="role"
                                value={formData.role}
                                onChange={handleInputChange}
                                required
                            />
                        </div>

                        {/* Company */}
                        <div className="col-span-1">
                            <FloatingLabelInput 
                                label="Company/Organization *"
                                name="company"
                                value={formData.company}
                                onChange={handleInputChange}
                                required
                            />
                        </div>

                        {/* Rating */}
                        <div className="col-span-2">
                            <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 block">
                                Rating *
                            </label>
                            <div className="flex items-center gap-1">
                                {[1, 2, 3, 4, 5].map((star) => (
                                    <button
                                        key={star}
                                        type="button"
                                        onClick={() => handleRatingClick(star)}
                                        onMouseEnter={() => setHoverRating(star)}
                                        onMouseLeave={() => setHoverRating(null)}
                                        className="focus:outline-none"
                                    >
                                        <Star
                                            size={32}
                                            className={`cursor-pointer transition-colors ${
                                                (hoverRating !== null ? star <= hoverRating : star <= formData.rating)
                                                    ? "fill-yellow-400 text-yellow-400"
                                                    : "text-gray-300"
                                            }`}
                                        />
                                    </button>
                                ))}
                                <span className="ml-2 text-sm text-gray-600">
                                    {formData.rating} out of 5 stars
                                </span>
                            </div>
                        </div>

                        {/* Content/Testimonial Text */}
                        <div className="col-span-2">
                            <FloatingLabelTextarea
                                label="Testimonial Content *"
                                name="content"
                                value={formData.content}
                                onChange={handleInputChange}
                                required
                                rows={4}
                            />
                        </div>
                    </div>

                    {/* Footer Actions */}
                    <div className="flex justify-end gap-3 pt-4 border-t mt-6">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={closeDialog}
                            disabled={isLoading}
                        >
                            Cancel
                        </Button>
                        
                        <Button
                            type="button"
                            variant="outline"
                            onClick={resetForm}
                            disabled={isLoading}
                        >
                            Reset
                        </Button>
                        
                        <Button
                            type="submit"
                            disabled={isLoading}
                        >
                            {isLoading ? (
                                <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    {isEditMode ? 'Updating...' : 'Creating...'}
                                </>
                            ) : (
                                isEditMode ? 'Update Testimonial' : 'Create Testimonial'
                            )}
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    )
}