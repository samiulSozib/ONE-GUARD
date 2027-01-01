// components/policies/policy-form.tsx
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
import { FloatingLabelInput } from "../ui/floating-input"
import { Loader2, FileEdit, FolderOpen } from "lucide-react"
import { Checkbox } from "../ui/checkbox"
import { createPolicy, updatePolicy, fetchCategories } from '@/store/slices/policySlice'
import SweetAlertService from '@/lib/sweetAlert'
import { useAppDispatch } from '@/hooks/useAppDispatch'
import { useAppSelector } from '@/hooks/useAppSelector'
import { Policy, Category } from '@/app/types/policy.type'
import { Badge } from '../ui/badge'
import TiptapEditor from '@/components/cms/tiptap-editor'
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { CategoryManagementDialog } from './category-management-dialog'

interface PolicyFormProps {
    isOpen: boolean
    onOpenChange: (open: boolean) => void
    policy?: Policy | null
    refreshData?: () => void
}

interface PolicyFormData {
    title: string
    description: string
    category_id: number | null
    isActive: boolean
}

export function PolicyForm({
    isOpen,
    onOpenChange,
    policy,
    refreshData
}: PolicyFormProps) {
    const dispatch = useAppDispatch()
    const isEditMode = !!policy

    // Get categories from Redux
    const { categories, loading: categoriesLoading } = useAppSelector((state) => state.policy)

    // Form state
    const [formData, setFormData] = useState<PolicyFormData>({
        title: '',
        description: '',
        category_id: null,
        isActive: true
    })

    // Loading state
    const [isLoading, setIsLoading] = useState(false)
    const [mounted, setMounted] = useState(false)
    const [categoryDialogOpen, setCategoryDialogOpen] = useState(false)

    // Fetch categories on mount
    useEffect(() => {
        dispatch(fetchCategories({ isActive: true }))
    }, [dispatch])

    // Populate form when editing
    useEffect(() => {
        if (policy) {
            setFormData({
                title: policy.title || '',
                description: policy.description || '',
                category_id: policy.category_id || null,
                isActive: policy.isActive !== undefined ? policy.isActive : true
            })
        }
    }, [policy])

    // Reset form when dialog closes
    useEffect(() => {
        if (!isOpen) {
            resetForm()
        }
    }, [isOpen])

    useEffect(() => {
        setMounted(true)
    }, [])

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target
        setFormData(prev => ({
            ...prev,
            [name]: value
        }))
    }

    const handleEditorChange = (content: string) => {
        setFormData(prev => ({
            ...prev,
            description: content
        }))
    }

    const handleCheckboxChange = (checked: boolean) => {
        setFormData(prev => ({
            ...prev,
            isActive: checked
        }))
    }

    const handleCategoryChange = (value: string) => {
        setFormData(prev => ({
            ...prev,
            category_id: value === 'none' ? null : Number(value)
        }))
    }

    const resetForm = () => {
        setFormData({
            title: '',
            description: '',
            category_id: null,
            isActive: true
        })
    }

    const handleCategoryCreated = () => {
        dispatch(fetchCategories({ isActive: true }))
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()

        if (!formData.title) {
            SweetAlertService.error('Validation Error', 'Please enter a title for the policy.')
            return
        }

        const plainText = formData.description.replace(/<[^>]*>/g, '').trim()
        if (!plainText) {
            SweetAlertService.error('Validation Error', 'Please add content to the policy description.')
            return
        }

        setIsLoading(true)

        try {
            if (isEditMode && policy) {
                await dispatch(updatePolicy({
                    id: policy.id,
                    title: formData.title,
                    description: formData.description,
                    category_id: formData.category_id,
                    isActive: formData.isActive
                })).unwrap()

                SweetAlertService.success(
                    'Policy Updated',
                    'The policy has been updated successfully.',
                    { timer: 1500, showConfirmButton: false }
                )
            } else {
                await dispatch(createPolicy({
                    title: formData.title,
                    description: formData.description,
                    category_id: formData.category_id,
                    isActive: formData.isActive
                })).unwrap()

                SweetAlertService.success(
                    'Policy Created',
                    'The policy has been created successfully.',
                    { timer: 1500, showConfirmButton: false }
                )
            }

            if (refreshData) {
                refreshData()
            }

            onOpenChange(false)
            resetForm()
        } catch (error: any) {
            SweetAlertService.error(
                isEditMode ? 'Update Failed' : 'Create Failed',
                error.message || `There was an error ${isEditMode ? 'updating' : 'creating'} the policy.`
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
        <>
            <Dialog open={isOpen} onOpenChange={onOpenChange}>
                <DialogContent className="sm:max-w-[900px] w-[90vw] max-w-[90vw] mx-auto max-h-[90vh] overflow-y-auto dark:bg-gray-900 p-4 sm:p-6">
                    <DialogHeader className="hidden">
                        <DialogTitle>{isEditMode ? 'Edit Policy' : 'Add New Policy'}</DialogTitle>
                    </DialogHeader>
                    <div className="flex items-center gap-2 text-lg font-semibold mb-4 sm:mb-6">
                        <FileEdit className="h-5 w-5" />
                        <span className="whitespace-nowrap">
                            {isEditMode ? 'Edit Policy' : 'Add New Policy'}
                        </span>
                        {isEditMode && policy && (
                            <Badge variant="outline" className="ml-2">
                                ID: #{policy.id}
                            </Badge>
                        )}
                    </div>

                    <form onSubmit={handleSubmit}>
                        <div className="grid grid-cols-1 gap-6 mb-4">
                            {/* Title */}
                            <div>
                                <FloatingLabelInput                                    label="Title *"
                                    name="title"
                                    value={formData.title}
                                    onChange={handleInputChange}
                                    required
                                />
                            </div>

                            {/* Category */}
                            <div className="space-y-2">
                                <Label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                    Category
                                </Label>
                                <div className="flex gap-2">
                                    <div className="flex-1">
                                        <Select
                                            value={formData.category_id === null ? 'none' : String(formData.category_id)}
                                            onValueChange={handleCategoryChange}
                                            disabled={categoriesLoading}
                                        >
                                            <SelectTrigger className="w-full">
                                                <SelectValue placeholder={categoriesLoading ? "Loading categories..." : "Select a category (optional)"} />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="none">No Category</SelectItem>
                                                {categories.map((category: Category) => (
                                                    <SelectItem key={category.id} value={String(category.id)}>
                                                        {category.name}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="icon"
                                        onClick={() => setCategoryDialogOpen(true)}
                                        className="flex-shrink-0"
                                        title="Manage Categories"
                                    >
                                        <FolderOpen className="h-4 w-4" />
                                    </Button>
                                </div>
                                <p className="text-xs text-gray-500">
                                    Select a category for this policy or leave empty for uncategorized.
                                </p>
                            </div>

                            {/* Description */}
                            <div className="w-full">
                                <Label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 block">
                                    Description / Content <span className="text-red-500">*</span>
                                </Label>
                                {mounted && (
                                    <div className="min-h-[400px]">
                                        <TiptapEditor
                                            content={formData.description}
                                            onChange={handleEditorChange}
                                            editable={!isLoading}
                                            placeholder="Write your policy content here..."
                                        />
                                    </div>
                                )}
                                {!mounted && (
                                    <textarea
                                        rows={12}
                                        className="w-full rounded-md border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 p-3 text-sm min-h-[400px]"
                                        placeholder="Loading editor..."
                                        disabled
                                    />
                                )}
                                <p className="text-xs text-gray-500 mt-2">
                                    Use the editor toolbar to format your content.
                                </p>
                            </div>

                            {/* Active Status */}
                            <div className="flex items-center space-x-2 mt-2">
                                <Checkbox
                                    id="isActive"
                                    checked={formData.isActive}
                                    onCheckedChange={handleCheckboxChange}
                                />
                                <Label htmlFor="isActive" className="text-sm font-medium leading-none">
                                    Active (Policy will be visible on the website)
                                </Label>
                            </div>
                        </div>

                        <div className="flex justify-end gap-3 pt-4 border-t mt-6">
                            <Button type="button" variant="outline" onClick={closeDialog} disabled={isLoading}>
                                Cancel
                            </Button>
                            <Button type="button" variant="outline" onClick={resetForm} disabled={isLoading}>
                                Reset
                            </Button>
                            <Button type="submit" disabled={isLoading} className="bg-[#6b0016] hover:bg-[#8b001c] text-white">
                                {isLoading ? (
                                    <>
                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                        {isEditMode ? 'Updating...' : 'Creating...'}
                                    </>
                                ) : (
                                    isEditMode ? 'Update Policy' : 'Create Policy'
                                )}
                            </Button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>

            <CategoryManagementDialog
                isOpen={categoryDialogOpen}
                onOpenChange={setCategoryDialogOpen}
                onCategoryCreated={handleCategoryCreated}
            />
        </>
    )
}
