// components/faqs/faq-form.tsx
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
import { Loader2, HelpCircle } from "lucide-react"
import { Checkbox } from "../ui/checkbox"
import { createFAQ, updateFAQ } from '@/store/slices/faqSlice'
import SweetAlertService from '@/lib/sweetAlert'
import { useAppDispatch } from '@/hooks/useAppDispatch'
import { FAQ } from '@/app/types/faq.types'
import { Badge } from '../ui/badge'

interface FAQFormProps {
    isOpen: boolean
    onOpenChange: (open: boolean) => void
    faq?: FAQ | null
    refreshData?: () => void
}

interface FAQFormData {
    question: string
    answer: string
    
}

const CATEGORY_OPTIONS = [
    { value: 'General', label: 'General' },
    { value: 'Services', label: 'Services' },
    { value: 'Pricing', label: 'Pricing' },
    { value: 'Technical', label: 'Technical' },
    { value: 'Support', label: 'Support' },
    { value: 'Billing', label: 'Billing' },
    { value: 'Other', label: 'Other' },
]

export function FAQForm({ 
    isOpen, 
    onOpenChange, 
    faq, 
    refreshData 
}: FAQFormProps) {
    const dispatch = useAppDispatch()
    const isEditMode = !!faq

    // Form state
    const [formData, setFormData] = useState<FAQFormData>({
        question: '',
        answer: ''
    })

    // Loading state
    const [isLoading, setIsLoading] = useState(false)

    // Populate form when editing
    useEffect(() => {
        if (faq) {
            setFormData({
                question: faq.question || '',
                answer: faq.answer || '',
                
            })
        } else {
            resetForm()
        }
    }, [faq])

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target
        setFormData(prev => ({
            ...prev,
            [name]: value
        }))
    }

    const handleSelectChange = (name: string, value: string) => {
        setFormData(prev => ({
            ...prev,
            [name]: value
        }))
    }

    const handleNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target
        setFormData(prev => ({
            ...prev,
            [name]: parseInt(value) || 0
        }))
    }

    const handleCheckboxChange = (checked: boolean) => {
        setFormData(prev => ({
            ...prev,
            isActive: checked
        }))
    }

    const resetForm = () => {
        setFormData({
            question: '',
            answer: '',
            
        })
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()

        // Validation
        if (!formData.question || !formData.answer) {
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
            submitData.append('question', formData.question)
            submitData.append('answer', formData.answer)
            
            let response
            if (isEditMode && faq) {
                // Update existing FAQ
                response = await dispatch(updateFAQ({ 
                    id: faq.id, 
                    data: submitData 
                })).unwrap()
                
                SweetAlertService.success(
                    'FAQ Updated',
                    'The FAQ has been updated successfully.',
                    { timer: 1500, showConfirmButton: false }
                )
            } else {
                // Create new FAQ
                response = await dispatch(createFAQ(submitData)).unwrap()
                
                SweetAlertService.success(
                    'FAQ Created',
                    'The FAQ has been created successfully.',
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
                `There was an error ${isEditMode ? 'updating' : 'creating'} the FAQ. Please try again.`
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
                    <DialogTitle>{isEditMode ? 'Edit FAQ' : 'Add New FAQ'}</DialogTitle>
                </DialogHeader>
                <div className="flex items-center gap-2 text-lg font-semibold mb-4 sm:mb-6">
                    <HelpCircle className="h-5 w-5" />
                    <span className="whitespace-nowrap">
                        {isEditMode ? 'Edit FAQ' : 'Add New FAQ'}
                    </span>
                    {isEditMode && faq && (
                        <Badge variant="outline" className="ml-2">
                            ID: #{faq.id}
                        </Badge>
                    )}
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="grid grid-cols-2 gap-3 sm:gap-4 mb-4">
                        
                        {/* Question */}
                        <div className="col-span-2">
                            <FloatingLabelInput 
                                label="Question *"
                                name="question"
                                value={formData.question}
                                onChange={handleInputChange}
                                required
                            />
                        </div>

                        {/* Category */}
                        {/* <div className="col-span-1">
                            <FloatingLabelSelect
                                label="Category"
                                name="category"
                                value={formData.category}
                                onValueChange={(value) => handleSelectChange('category', value)}
                                options={CATEGORY_OPTIONS}
                                placeholder="Select a category"
                            />
                        </div> */}

                        {/* Order */}
                        {/* <div className="col-span-1">
                            <FloatingLabelInput 
                                label="Display Order"
                                name="order"
                                type="number"
                                value={formData.order.toString()}
                                onChange={handleNumberChange}
                                min={0}
                            />
                            <p className="text-xs text-gray-500 mt-1">
                                Lower numbers appear first
                            </p>
                        </div> */}

                        {/* Answer/Content */}
                        <div className="col-span-2">
                            <FloatingLabelTextarea
                                label="Answer *"
                                name="answer"
                                value={formData.answer}
                                onChange={handleInputChange}
                                required
                                rows={6}
                            />
                        </div>

                        {/* Active Status */}
                        {/* <div className="col-span-2 flex items-center space-x-2 mt-2">
                            <Checkbox 
                                id="isActive" 
                                checked={formData.isActive}
                                onCheckedChange={handleCheckboxChange}
                            />
                            <Label htmlFor="isActive" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                                Active (FAQ will be visible on the website)
                            </Label>
                        </div> */}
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
                                isEditMode ? 'Update FAQ' : 'Create FAQ'
                            )}
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    )
}