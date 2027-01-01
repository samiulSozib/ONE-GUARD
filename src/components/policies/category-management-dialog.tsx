// components/policies/category-management-dialog.tsx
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
import { Input } from "@/components/ui/input"
import { Loader2, Plus, Trash2, Edit2, X, FolderTree } from "lucide-react"
import { Checkbox } from "../ui/checkbox"
import { useAppDispatch } from '@/hooks/useAppDispatch'
import { useAppSelector } from '@/hooks/useAppSelector'
import {
    fetchCategories,
    createCategory,
    updateCategory,
    deleteCategory,
    toggleCategoryStatus
} from '@/store/slices/policySlice'
import SweetAlertService from '@/lib/sweetAlert'
import { Badge } from '../ui/badge'
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog"

interface CategoryManagementDialogProps {
    isOpen: boolean
    onOpenChange: (open: boolean) => void
    onCategoryCreated?: () => void
}

export function CategoryManagementDialog({
    isOpen,
    onOpenChange,
    onCategoryCreated
}: CategoryManagementDialogProps) {
    const dispatch = useAppDispatch()
    const { categories, loading, categoryCount } = useAppSelector((state) => state.policy)

    const [editingCategory, setEditingCategory] = useState<{ id: number; name: string } | null>(null)
    const [newCategoryName, setNewCategoryName] = useState('')
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
    const [categoryToDelete, setCategoryToDelete] = useState<{ id: number; name: string } | null>(null)

    useEffect(() => {
        if (isOpen) {
            dispatch(fetchCategories())
        }
    }, [isOpen, dispatch])

    const handleCreateCategory = async () => {
        if (!newCategoryName.trim()) {
            SweetAlertService.error('Validation Error', 'Please enter a category name.')
            return
        }

        setIsSubmitting(true)
        try {
            await dispatch(createCategory({ name: newCategoryName.trim(), isActive: true })).unwrap()
            SweetAlertService.success(
                'Category Created',
                'The category has been created successfully.',
                { timer: 1500, showConfirmButton: false }
            )
            setNewCategoryName('')
            dispatch(fetchCategories())
            if (onCategoryCreated) onCategoryCreated()
        } catch (error: any) {
            SweetAlertService.error(
                'Create Failed',
                error.message || 'There was an error creating the category.'
            )
        } finally {
            setIsSubmitting(false)
        }
    }

    const handleUpdateCategory = async () => {
        if (!editingCategory || !editingCategory.name.trim()) {
            SweetAlertService.error('Validation Error', 'Please enter a category name.')
            return
        }

        setIsSubmitting(true)
        try {
            await dispatch(updateCategory({
                id: editingCategory.id,
                name: editingCategory.name.trim()
            })).unwrap()
            SweetAlertService.success(
                'Category Updated',
                'The category has been updated successfully.',
                { timer: 1500, showConfirmButton: false }
            )
            setEditingCategory(null)
            dispatch(fetchCategories())
            if (onCategoryCreated) onCategoryCreated()
        } catch (error: any) {
            SweetAlertService.error(
                'Update Failed',
                error.message || 'There was an error updating the category.'
            )
        } finally {
            setIsSubmitting(false)
        }
    }

    const handleToggleStatus = async (id: number, currentStatus: boolean) => {
        try {
            await dispatch(toggleCategoryStatus(id)).unwrap()
            SweetAlertService.success(
                currentStatus ? 'Category Deactivated' : 'Category Activated',
                `The category has been ${currentStatus ? 'deactivated' : 'activated'} successfully.`,
                { timer: 1500, showConfirmButton: false }
            )
            dispatch(fetchCategories())
            if (onCategoryCreated) onCategoryCreated()
        } catch (error: any) {
            SweetAlertService.error(
                'Status Update Failed',
                error.message || 'There was an error updating the category status.'
            )
        }
    }

    const handleDeleteCategory = async () => {
        if (!categoryToDelete) return

        try {
            await dispatch(deleteCategory(categoryToDelete.id)).unwrap()
            SweetAlertService.success(
                'Category Deleted',
                'The category has been deleted successfully.',
                { timer: 1500, showConfirmButton: false }
            )
            setDeleteDialogOpen(false)
            setCategoryToDelete(null)
            dispatch(fetchCategories())
            if (onCategoryCreated) onCategoryCreated()
        } catch (error: any) {
            SweetAlertService.error(
                'Delete Failed',
                error.message || 'There was an error deleting the category.'
            )
        }
    }

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        })
    }

    return (
        <>
            <Dialog open={isOpen} onOpenChange={onOpenChange}>
                <DialogContent className="sm:max-w-[800px] w-[95vw] max-h-[85vh] overflow-hidden flex flex-col p-0">
                    {/* Header */}
                    <div className="flex items-center justify-between p-4 sm:p-6 border-b sticky top-0 bg-white dark:bg-gray-900 z-10">
                        <DialogHeader className="p-0">
                            <DialogTitle className="text-xl font-semibold flex items-center gap-2">
                                <FolderTree className="h-5 w-5" />
                                Manage Categories
                            </DialogTitle>
                        </DialogHeader>
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => onOpenChange(false)}
                            className="h-8 w-8"
                        >
                            <X className="h-4 w-4" />
                        </Button>
                    </div>

                    {/* Content */}
                    <div className="flex-1 overflow-y-auto p-4 sm:p-6">
                        {/* Add Category Form */}
                        <div className="flex gap-3 mb-6">
                            <Input
                                placeholder="Enter category name..."
                                value={newCategoryName}
                                onChange={(e) => setNewCategoryName(e.target.value)}
                                className="flex-1"
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') handleCreateCategory()
                                }}
                            />
                            <Button
                                onClick={handleCreateCategory}
                                disabled={isSubmitting || !newCategoryName.trim()}
                                className="bg-[#6b0016] hover:bg-[#8b001c] text-white whitespace-nowrap"
                            >
                                {isSubmitting ? (
                                    <Loader2 className="h-4 w-4 animate-spin" />
                                ) : (
                                    <>
                                        <Plus className="h-4 w-4 mr-1" />
                                        Add Category
                                    </>
                                )}
                            </Button>
                        </div>

                        {/* Categories Table */}
                        {loading ? (
                            <div className="flex justify-center items-center py-8">
                                <Loader2 className="h-8 w-8 animate-spin text-[#6b0016]" />
                            </div>
                        ) : categories.length === 0 ? (
                            <div className="text-center py-8 text-gray-500">
                                <FolderTree className="h-12 w-12 mx-auto mb-3 text-gray-400" />
                                <p>No categories found.</p>
                                <p className="text-sm">Create your first category above.</p>
                            </div>
                        ) : (
                            <div className="border rounded-lg overflow-hidden">
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>ID</TableHead>
                                            <TableHead>Name</TableHead>
                                            <TableHead>Slug</TableHead>
                                            <TableHead>Status</TableHead>
                                            <TableHead>Created</TableHead>
                                            <TableHead className="w-[180px]">Actions</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {categories.map((category) => (
                                            <TableRow key={category.id}>
                                                <TableCell className="font-medium">#{category.id}</TableCell>
                                                <TableCell>
                                                    {editingCategory?.id === category.id ? (
                                                        <Input
                                                            value={editingCategory.name}
                                                            onChange={(e) => setEditingCategory({
                                                                ...editingCategory,
                                                                name: e.target.value
                                                            })}
                                                            className="max-w-[200px]"
                                                            autoFocus
                                                            onKeyDown={(e) => {
                                                                if (e.key === 'Enter') handleUpdateCategory()
                                                                if (e.key === 'Escape') setEditingCategory(null)
                                                            }}
                                                        />
                                                    ) : (
                                                        <span className="font-medium">{category.name}</span>
                                                    )}
                                                </TableCell>
                                                <TableCell>
                                                    <Badge variant="outline" className="text-xs">
                                                        {category.slug}
                                                    </Badge>
                                                </TableCell>
                                                <TableCell>
                                                    <Badge className={category.isActive ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}>
                                                        {category.isActive ? 'Active' : 'Inactive'}
                                                    </Badge>
                                                </TableCell>
                                                <TableCell className="text-sm">
                                                    {formatDate(category.createdAt)}
                                                </TableCell>
                                                <TableCell>
                                                    {editingCategory?.id === category.id ? (
                                                        <div className="flex gap-2">
                                                            <Button
                                                                size="sm"
                                                                onClick={handleUpdateCategory}
                                                                disabled={isSubmitting}
                                                                className="bg-green-600 hover:bg-green-700 text-white"
                                                            >
                                                                {isSubmitting ? (
                                                                    <Loader2 className="h-3 w-3 animate-spin" />
                                                                ) : (
                                                                    'Save'
                                                                )}
                                                            </Button>
                                                            <Button
                                                                size="sm"
                                                                variant="outline"
                                                                onClick={() => setEditingCategory(null)}
                                                            >
                                                                Cancel
                                                            </Button>
                                                        </div>
                                                    ) : (
                                                        <div className="flex gap-2">
                                                            <Button
                                                                size="sm"
                                                                variant="outline"
                                                                onClick={() => setEditingCategory({
                                                                    id: category.id,
                                                                    name: category.name
                                                                })}
                                                            >
                                                                <Edit2 className="h-3 w-3" />
                                                            </Button>
                                                            <Button
                                                                size="sm"
                                                                variant="outline"
                                                                onClick={() => handleToggleStatus(category.id, category.isActive)}
                                                                className={category.isActive ? 'text-orange-600' : 'text-green-600'}
                                                            >
                                                                {category.isActive ? 'Deactivate' : 'Activate'}
                                                            </Button>
                                                            <Button
                                                                size="sm"
                                                                variant="outline"
                                                                className="text-red-600 hover:text-red-700"
                                                                onClick={() => {
                                                                    setCategoryToDelete({
                                                                        id: category.id,
                                                                        name: category.name
                                                                    })
                                                                    setDeleteDialogOpen(true)
                                                                }}
                                                            >
                                                                <Trash2 className="h-3 w-3" />
                                                            </Button>
                                                        </div>
                                                    )}
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </div>
                        )}

                        {/* Category Count */}
                        {categories.length > 0 && (
                            <div className="text-sm text-gray-500 mt-4">
                                Total: {categoryCount} Categories
                            </div>
                        )}
                    </div>
                </DialogContent>
            </Dialog>

            {/* Delete Confirmation Dialog */}
            <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Delete Category</AlertDialogTitle>
                        <AlertDialogDescription>
                            Are you sure you want to delete the category <strong className="text-[#6b0016]">"{categoryToDelete?.name}"</strong>?
                            <br />
                            <br />
                            <span className="text-red-500">Note:</span> Categories with associated policies cannot be deleted. Please remove or reassign policies first.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                            onClick={handleDeleteCategory}
                            className="bg-red-600 hover:bg-red-700 text-white"
                        >
                            Delete
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </>
    )
}
