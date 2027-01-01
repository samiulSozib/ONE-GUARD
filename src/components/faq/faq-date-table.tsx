// components/faqs/faq-data-table.tsx
"use client";

import { EllipsisVertical, Plus, HelpCircle } from "lucide-react";
import {
    Card,
    CardTitle,
    CardContent,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Checkbox } from "../ui/checkbox";
import { Badge } from "../ui/badge";

import { useState, useEffect } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { FAQ } from "@/app/types/faq.types";
import SweetAlertService from "@/lib/sweetAlert";
import { useAppDispatch } from "@/hooks/useAppDispatch";
import { useAppSelector } from "@/hooks/useAppSelector";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { deleteFAQ, fetchFAQs } from "@/store/slices/faqSlice";
import { FAQForm } from "./faq-form";

export function FAQDataTable() {
    const dispatch = useAppDispatch();

    // Get FAQs from Redux store
    const { faqs, count, loading, error } = useAppSelector((state) => state.faq);

    // Dialog states
    const [addDialogOpen, setAddDialogOpen] = useState(false);
    const [editDialogOpen, setEditDialogOpen] = useState(false);
    const [viewDialogOpen, setViewDialogOpen] = useState(false);
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    
    // Selected FAQ states
    const [selectedFAQ, setSelectedFAQ] = useState<FAQ | null>(null);
    const [faqToEdit, setFaqToEdit] = useState<FAQ | null>(null);
    const [faqToDelete, setFaqToDelete] = useState<FAQ | null>(null);
    const [selectedFAQs, setSelectedFAQs] = useState<number[]>([]);

    // Fetch FAQs on component mount
    useEffect(() => {
        dispatch(fetchFAQs());
    }, [dispatch]);

    const handleAddClick = () => {
        setAddDialogOpen(true);
    };

    const viewDetails = (e: React.MouseEvent, faq: FAQ) => {
        e.stopPropagation();
        setSelectedFAQ(faq);
        setViewDialogOpen(true);
    };

    const handleEditClick = (e: React.MouseEvent, faq: FAQ) => {
        e.stopPropagation();
        setFaqToEdit(faq);
        setEditDialogOpen(true);
    };

    const handleDeleteClick = (e: React.MouseEvent, faq: FAQ) => {
        e.stopPropagation();
        setFaqToDelete(faq);
        setDeleteDialogOpen(true);
    };

    const handleConfirmDelete = async () => {
        if (faqToDelete) {
            try {
                await dispatch(deleteFAQ(faqToDelete.id)).unwrap();

                SweetAlertService.success(
                    'FAQ Deleted',
                    'The FAQ has been deleted successfully.',
                    {
                        timer: 1500,
                        showConfirmButton: false,
                    }
                );

                setDeleteDialogOpen(false);
                setFaqToDelete(null);
            } catch (error) {
                SweetAlertService.error(
                    'Delete Failed',
                    'There was an error deleting the FAQ. Please try again.'
                );
            }
        }
    };

    const handleSelectAll = (checked: boolean) => {
        if (checked) {
            setSelectedFAQs(faqs.map((faq: FAQ) => faq.id));
        } else {
            setSelectedFAQs([]);
        }
    };

    const handleSelectFAQ = (faqId: number, checked: boolean) => {
        if (checked) {
            setSelectedFAQs(prev => [...prev, faqId]);
        } else {
            setSelectedFAQs(prev => prev.filter(id => id !== faqId));
        }
    };

    // Format date
    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    };

    // Truncate text
    const truncateText = (text: string, maxLength: number = 100) => {
        if (text.length <= maxLength) return text;
        return text.substring(0, maxLength) + '...';
    };

    // Get category badge color
    const getCategoryColor = (category?: string) => {
        const colors: { [key: string]: string } = {
            'General': 'bg-blue-100 text-blue-800',
            'Services': 'bg-green-100 text-green-800',
            'Pricing': 'bg-purple-100 text-purple-800',
            'Technical': 'bg-orange-100 text-orange-800',
            'Support': 'bg-indigo-100 text-indigo-800',
            'Billing': 'bg-pink-100 text-pink-800',
        };
        return category && colors[category] ? colors[category] : 'bg-gray-100 text-gray-800';
    };

    // Refresh data function
    const refreshData = () => {
        dispatch(fetchFAQs());
    };

    return (
        <>
            <Card className="shadow-sm rounded-2xl">
                {/* Header */}
                <div className="bg-[#F4F6F8] p-5 -mt-6 rounded-t-md flex flex-row items-center gap-4 w-full justify-between">
                    <div className="flex items-center gap-4">
                        <CardTitle className="text-lg flex items-center gap-1 dark:text-black">
                            <HelpCircle className="h-5 w-5" />
                            Frequently Asked Questions
                        </CardTitle>
                        {count > 0 && (
                            <Badge variant="secondary" className="ml-2">
                                {count} Total
                            </Badge>
                        )}
                    </div>

                    <div className="flex items-center gap-2">
                        <Button
                            variant="default"
                            size="sm"
                            onClick={handleAddClick}
                            className="bg-[#6b0016] hover:bg-[#8b001c] text-white"
                        >
                            <Plus className="h-4 w-4 mr-1" />
                            Add FAQ
                        </Button>
                    </div>
                </div>

                <CardContent className="p-0">
                    {/* Loading State */}
                    {loading && (
                        <div className="flex justify-center items-center p-8">
                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
                            <span className="ml-2">Loading FAQs...</span>
                        </div>
                    )}

                    {/* Error State */}
                    {error && !loading && (
                        <div className="p-4 text-center text-red-600">
                            Error loading FAQs: {error}
                        </div>
                    )}

                    {/* FAQs Table */}
                    {!loading && !error && (
                        <div className="p-3">
                            {faqs.length === 0 ? (
                                <div className="text-center p-8 text-gray-500">
                                    <HelpCircle className="h-12 w-12 mx-auto mb-3 text-gray-400" />
                                    <p>No FAQs found.</p>
                                    <Button 
                                        variant="link" 
                                        onClick={handleAddClick}
                                        className="mt-2"
                                    >
                                        Add your first FAQ
                                    </Button>
                                </div>
                            ) : (
                                <>
                                    <div className="rounded-md border">
                                        <Table>
                                            <TableHeader>
                                                <TableRow>
                                                    <TableHead className="w-[50px]">
                                                        <Checkbox 
                                                            checked={selectedFAQs.length === faqs.length}
                                                            onCheckedChange={handleSelectAll}
                                                        />
                                                    </TableHead>
                                                    <TableHead>ID</TableHead>
                                                    <TableHead>Question</TableHead>
                                                    <TableHead>Answer</TableHead>
                                                    <TableHead>Created</TableHead>
                                                    <TableHead className="w-[100px]">Actions</TableHead>
                                                </TableRow>
                                            </TableHeader>
                                            <TableBody>
                                                {faqs.map((faq: FAQ) => (
                                                    <TableRow key={faq.id}>
                                                        <TableCell>
                                                            <Checkbox
                                                                checked={selectedFAQs.includes(faq.id)}
                                                                onCheckedChange={(checked) => 
                                                                    handleSelectFAQ(faq.id, checked as boolean)
                                                                }
                                                            />
                                                        </TableCell>
                                                        <TableCell className="font-medium">#{faq.id}</TableCell>
                                                        <TableCell className="max-w-[200px] font-medium">
                                                            <div className="truncate" title={faq.question}>
                                                                {faq.question}
                                                            </div>
                                                        </TableCell>
                                                        
                                                        <TableCell className="max-w-[250px]">
                                                            <p className="truncate text-gray-600" title={faq.answer}>
                                                                {truncateText(faq.answer, 80)}
                                                            </p>
                                                        </TableCell>
                                                        
                                                        <TableCell>{formatDate(faq.createdAt)}</TableCell>
                                                        <TableCell>
                                                            <DropdownMenu>
                                                                <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                                                                    <Button variant="ghost" className="h-8 w-8 p-0">
                                                                        <EllipsisVertical className="h-4 w-4" />
                                                                    </Button>
                                                                </DropdownMenuTrigger>

                                                                <DropdownMenuContent align="end">
                                                                    <DropdownMenuItem onClick={(e) => viewDetails(e, faq)}>
                                                                        View details
                                                                    </DropdownMenuItem>
                                                                    <DropdownMenuItem onClick={(e) => handleEditClick(e, faq)}>
                                                                        Edit FAQ
                                                                    </DropdownMenuItem>
                                                                    <DropdownMenuItem onClick={(e) => handleDeleteClick(e, faq)}>
                                                                        Delete FAQ
                                                                    </DropdownMenuItem>
                                                                </DropdownMenuContent>
                                                            </DropdownMenu>
                                                        </TableCell>
                                                    </TableRow>
                                                ))}
                                            </TableBody>
                                        </Table>
                                    </div>

                                    {/* Total count display */}
                                    <div className="flex items-center justify-end mt-4 px-4">
                                        <div className="text-sm text-gray-700 dark:text-gray-300">
                                            Total: {count} FAQs
                                        </div>
                                    </div>
                                </>
                            )}
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Add FAQ Dialog */}
            <FAQForm
                isOpen={addDialogOpen}
                onOpenChange={setAddDialogOpen}
                refreshData={refreshData}
            />

            {/* Edit FAQ Dialog */}
            <FAQForm
                isOpen={editDialogOpen}
                onOpenChange={setEditDialogOpen}
                faq={faqToEdit}
                refreshData={refreshData}
            />

            {/* View FAQ Details Dialog */}
            <Dialog open={viewDialogOpen} onOpenChange={setViewDialogOpen}>
                <DialogContent className="sm:max-w-[600px]">
                    <DialogHeader>
                        <DialogTitle className="text-xl font-semibold flex items-center gap-2">
                            <HelpCircle className="h-5 w-5" />
                            FAQ Details
                        </DialogTitle>
                        <DialogDescription>
                            Detailed information about this FAQ
                        </DialogDescription>
                    </DialogHeader>
                    
                    {selectedFAQ && (
                        <div className="py-4">
                            <div className="space-y-4">
                                <div className="grid grid-cols-3 gap-4">
                                    <div className="font-medium text-gray-700">ID:</div>
                                    <div className="col-span-2">#{selectedFAQ.id}</div>
                                </div>
                                
                                <div className="grid grid-cols-3 gap-4">
                                    <div className="font-medium text-gray-700">Question:</div>
                                    <div className="col-span-2 text-gray-900">{selectedFAQ.question}</div>
                                </div>
                                
                                <div className="grid grid-cols-3 gap-4">
                                    <div className="font-medium text-gray-700">Category:</div>
                                    <div className="col-span-2">
                                        {selectedFAQ.category ? (
                                            <Badge className={getCategoryColor(selectedFAQ.category)}>
                                                {selectedFAQ.category}
                                            </Badge>
                                        ) : (
                                            '—'
                                        )}
                                    </div>
                                </div>
                                
                                <div className="grid grid-cols-3 gap-4">
                                    <div className="font-medium text-gray-700">Order:</div>
                                    <div className="col-span-2">{selectedFAQ.order || '—'}</div>
                                </div>
                                
                                <div className="grid grid-cols-3 gap-4">
                                    <div className="font-medium text-gray-700">Status:</div>
                                    <div className="col-span-2">
                                        {selectedFAQ.isActive !== false ? (
                                            <Badge className="bg-green-100 text-green-800">Active</Badge>
                                        ) : (
                                            <Badge variant="secondary">Inactive</Badge>
                                        )}
                                    </div>
                                </div>
                                
                                <div className="grid grid-cols-3 gap-4">
                                    <div className="font-medium text-gray-700">Answer:</div>
                                    <div className="col-span-2">
                                        <div className="bg-gray-50 p-3 rounded-md text-gray-800 whitespace-pre-wrap">
                                            {selectedFAQ.answer}
                                        </div>
                                    </div>
                                </div>
                                
                                <div className="grid grid-cols-3 gap-4">
                                    <div className="font-medium text-gray-700">Created:</div>
                                    <div className="col-span-2">{formatDate(selectedFAQ.createdAt)}</div>
                                </div>
                                
                                <div className="grid grid-cols-3 gap-4">
                                    <div className="font-medium text-gray-700">Last Updated:</div>
                                    <div className="col-span-2">{formatDate(selectedFAQ.updatedAt)}</div>
                                </div>
                            </div>
                        </div>
                    )}

                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setViewDialogOpen(false)}
                        >
                            Close
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Delete Confirmation Dialog */}
            <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
                <DialogContent className="sm:max-w-[425px]">
                    <DialogHeader>
                        <DialogTitle className="text-xl font-semibold text-gray-900 dark:text-gray-100">
                            Delete FAQ
                        </DialogTitle>
                        <DialogDescription className="text-gray-500 dark:text-gray-400 pt-2">
                            Are you sure you want to delete this FAQ?
                        </DialogDescription>
                    </DialogHeader>
                    
                    {faqToDelete && (
                        <div className="py-4">
                            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
                                <div className="flex items-start gap-3">
                                    <HelpCircle className="h-5 w-5 text-red-600 mt-0.5" />
                                    <div>
                                        <p className="font-medium text-gray-900 dark:text-gray-100">
                                            {faqToDelete.question}
                                        </p>
                                        {faqToDelete.category && (
                                            <Badge className={getCategoryColor(faqToDelete.category) + " mt-2"}>
                                                {faqToDelete.category}
                                            </Badge>
                                        )}
                                    </div>
                                </div>
                                <p className="mt-2 text-sm text-gray-600 dark:text-gray-300 line-clamp-2">
                                    {faqToDelete.answer}
                                </p>
                            </div>
                            <p className="text-sm text-red-600 dark:text-red-400 mt-3">
                                This action cannot be undone. The FAQ will be permanently deleted.
                            </p>
                        </div>
                    )}

                    <DialogFooter className="gap-2 sm:gap-0">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setDeleteDialogOpen(false)}
                        >
                            Cancel
                        </Button>
                        <Button
                            type="button"
                            variant="destructive"
                            onClick={handleConfirmDelete}
                        >
                            Delete FAQ
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}