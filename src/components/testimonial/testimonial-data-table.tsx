"use client";

import { EllipsisVertical, ListFilter, DownloadIcon, Star, Plus, X } from "lucide-react";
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
import { Label } from "../ui/label";
import { useRouter } from "next/navigation";

import { useState, useEffect } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { Testimonial } from "@/app/types/testimonial";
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
import { deleteTestimonial, fetchTestimonials } from "@/store/slices/testimonialSlice";
import { TestimonialForm } from "./testimonial-form";

export function TestimonialDataTable() {
    const router = useRouter();
    const dispatch = useAppDispatch();

    // Get testimonials from Redux store
    const { testimonials, count, loading, error } = useAppSelector((state) => state.testimonial);

    // Dialog states
    const [addDialogOpen, setAddDialogOpen] = useState(false);
    const [editDialogOpen, setEditDialogOpen] = useState(false);
    const [viewDialogOpen, setViewDialogOpen] = useState(false);
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    
    // Selected testimonial states
    const [selectedTestimonial, setSelectedTestimonial] = useState<Testimonial | null>(null);
    const [testimonialToEdit, setTestimonialToEdit] = useState<Testimonial | null>(null);
    const [testimonialToDelete, setTestimonialToDelete] = useState<Testimonial | null>(null);
    const [selectedTestimonials, setSelectedTestimonials] = useState<number[]>([]);

    // Fetch testimonials on component mount
    useEffect(() => {
        dispatch(fetchTestimonials());
    }, [dispatch]);

    const handleAddClick = () => {
        setAddDialogOpen(true);
    };

    const viewDetails = (e: React.MouseEvent, testimonial: Testimonial) => {
        e.stopPropagation();
        setSelectedTestimonial(testimonial);
        setViewDialogOpen(true);
    };

    const handleEditClick = (e: React.MouseEvent, testimonial: Testimonial) => {
        e.stopPropagation();
        setTestimonialToEdit(testimonial);
        setEditDialogOpen(true);
    };

    const handleDeleteClick = (e: React.MouseEvent, testimonial: Testimonial) => {
        e.stopPropagation();
        setTestimonialToDelete(testimonial);
        setDeleteDialogOpen(true);
    };

    const handleConfirmDelete = async () => {
        if (testimonialToDelete) {
            try {
                await dispatch(deleteTestimonial(testimonialToDelete.id)).unwrap();

                SweetAlertService.success(
                    'Testimonial Deleted',
                    `${testimonialToDelete.name}'s testimonial has been deleted successfully.`,
                    {
                        timer: 1500,
                        showConfirmButton: false,
                    }
                );

                setDeleteDialogOpen(false);
                setTestimonialToDelete(null);
            } catch (error) {
                SweetAlertService.error(
                    'Delete Failed',
                    'There was an error deleting the testimonial. Please try again.'
                );
            }
        }
    };

    const handleSelectAll = (checked: boolean) => {
        if (checked) {
            setSelectedTestimonials(testimonials.map((testimonial: Testimonial) => testimonial.id));
        } else {
            setSelectedTestimonials([]);
        }
    };

    const handleSelectTestimonial = (testimonialId: number, checked: boolean) => {
        if (checked) {
            setSelectedTestimonials(prev => [...prev, testimonialId]);
        } else {
            setSelectedTestimonials(prev => prev.filter(id => id !== testimonialId));
        }
    };

    const handleExport = () => {
        SweetAlertService.success(
            'Export Started',
            'Your testimonial data export has been initiated.',
            {
                timer: 1500,
                showConfirmButton: false,
            }
        );
    };

    // Get avatar initials
    const getAvatarInitials = (name: string | undefined | null) => {
        if (!name || typeof name !== 'string') {
            return "TM"; // Default initials
        }
        
        const trimmedName = name.trim();
        if (trimmedName.length === 0) return "TM";
        
        const initials = trimmedName
            .split(' ')
            .map(word => word[0])
            .join('')
            .toUpperCase()
            .substring(0, 2);
        
        return initials || "TM";
    };

    // Render star rating
    const renderRating = (rating: number) => {
        return (
            <div className="flex items-center gap-0.5">
                {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                        key={star}
                        size={16}
                        className={star <= rating ? "fill-yellow-400 text-yellow-400" : "text-gray-300"}
                    />
                ))}
                <span className="ml-1 text-sm text-gray-600">({rating})</span>
            </div>
        );
    };

    // Format date
    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    };

    // Refresh data function
    const refreshData = () => {
        dispatch(fetchTestimonials());
    };

    return (
        <>
            <Card className="shadow-sm rounded-2xl">
                {/* Header */}
                <div className="bg-[#F4F6F8] p-5 -mt-6 rounded-t-md flex flex-row items-center gap-4 w-full justify-between">
                    <div className="flex items-center gap-4">
                        <CardTitle className="text-lg flex items-center gap-1 dark:text-black">
                            Testimonials
                        </CardTitle>
                    </div>

                    <div className="flex items-center gap-2">
                        <Button
                            variant="default"
                            size="sm"
                            onClick={handleAddClick}
                            className="bg-[#6b0016] hover:bg-[#8b001c] text-white"
                        >
                            <Plus className="h-4 w-4 mr-1" />
                            Add Testimonial
                        </Button>
                    </div>
                </div>

                <CardContent className="p-0">
                    {/* Loading State */}
                    {loading && (
                        <div className="flex justify-center items-center p-8">
                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
                            <span className="ml-2">Loading testimonials...</span>
                        </div>
                    )}

                    {/* Error State */}
                    {error && !loading && (
                        <div className="p-4 text-center text-red-600">
                            Error loading testimonials: {error}
                        </div>
                    )}

                    {/* Testimonials Table */}
                    {!loading && !error && (
                        <div className="p-3">
                            {testimonials.length === 0 ? (
                                <div className="text-center p-8 text-gray-500">
                                    <p>No testimonials found.</p>
                                    <Button 
                                        variant="link" 
                                        onClick={handleAddClick}
                                        className="mt-2"
                                    >
                                        Add your first testimonial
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
                                                            checked={selectedTestimonials.length === testimonials.length}
                                                            onCheckedChange={handleSelectAll}
                                                        />
                                                    </TableHead>
                                                    <TableHead>Image</TableHead>
                                                    <TableHead>Name</TableHead>
                                                    <TableHead>Role</TableHead>
                                                    <TableHead>Company</TableHead>
                                                    <TableHead>Content</TableHead>
                                                    <TableHead>Rating</TableHead>
                                                    <TableHead>Date</TableHead>
                                                    <TableHead className="w-[100px]">Actions</TableHead>
                                                </TableRow>
                                            </TableHeader>
                                            <TableBody>
                                                {testimonials.map((testimonial: Testimonial) => (
                                                    <TableRow key={testimonial.id}>
                                                        <TableCell>
                                                            <Checkbox
                                                                checked={selectedTestimonials.includes(testimonial.id)}
                                                                onCheckedChange={(checked) => 
                                                                    handleSelectTestimonial(testimonial.id, checked as boolean)
                                                                }
                                                            />
                                                        </TableCell>
                                                        <TableCell>
                                                            <Avatar className="w-10 h-10">
                                                                {testimonial.image ? (
                                                                    <AvatarImage src={testimonial.image} alt={testimonial.name} />
                                                                ) : (
                                                                    <AvatarFallback className="bg-[#b9a58b] text-white">
                                                                        {getAvatarInitials(testimonial.name)}
                                                                    </AvatarFallback>
                                                                )}
                                                            </Avatar>
                                                        </TableCell>
                                                        <TableCell className="font-medium">{testimonial.name}</TableCell>
                                                        <TableCell>{testimonial.role}</TableCell>
                                                        <TableCell>{testimonial.company}</TableCell>
                                                        <TableCell className="max-w-[250px]">
                                                            <p className="truncate">{testimonial.content}</p>
                                                        </TableCell>
                                                        <TableCell>{renderRating(testimonial.rating)}</TableCell>
                                                        <TableCell>{formatDate(testimonial.createdAt)}</TableCell>
                                                        <TableCell>
                                                            <DropdownMenu>
                                                                <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                                                                    <Button variant="ghost" className="h-8 w-8 p-0">
                                                                        <EllipsisVertical className="h-4 w-4" />
                                                                    </Button>
                                                                </DropdownMenuTrigger>

                                                                <DropdownMenuContent align="end">
                                                                    <DropdownMenuItem onClick={(e) => viewDetails(e, testimonial)}>
                                                                        View details
                                                                    </DropdownMenuItem>
                                                                    <DropdownMenuItem onClick={(e) => handleEditClick(e, testimonial)}>
                                                                        Edit testimonial
                                                                    </DropdownMenuItem>
                                                                    <DropdownMenuItem onClick={(e) => handleDeleteClick(e, testimonial)}>
                                                                        Delete testimonial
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
                                            Total: {count} testimonials
                                        </div>
                                    </div>
                                </>
                            )}
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Add Testimonial Dialog */}
            <TestimonialForm
                isOpen={addDialogOpen}
                onOpenChange={setAddDialogOpen}
                refreshData={refreshData}
            />

            {/* Edit Testimonial Dialog */}
            <TestimonialForm
                isOpen={editDialogOpen}
                onOpenChange={setEditDialogOpen}
                testimonial={testimonialToEdit}
                refreshData={refreshData}
            />

            {/* Delete Confirmation Dialog - Built directly in this page */}
            <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
                <DialogContent className="sm:max-w-[425px]">
                    <DialogHeader>
                        <DialogTitle className="text-xl font-semibold text-gray-900 dark:text-gray-100">
                            Delete Testimonial
                        </DialogTitle>
                        <DialogDescription className="text-gray-500 dark:text-gray-400 pt-2">
                            Are you sure you want to delete this testimonial?
                        </DialogDescription>
                    </DialogHeader>
                    
                    {testimonialToDelete && (
                        <div className="py-4">
                            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
                                <div className="flex items-center gap-3">
                                    <div className="flex-shrink-0">
                                        <Avatar className="w-10 h-10">
                                            {testimonialToDelete.image ? (
                                                <AvatarImage src={testimonialToDelete.image} alt={testimonialToDelete.name} />
                                            ) : (
                                                <AvatarFallback className="bg-[#b9a58b] text-white">
                                                    {getAvatarInitials(testimonialToDelete.name)}
                                                </AvatarFallback>
                                            )}
                                        </Avatar>
                                    </div>
                                    <div>
                                        <p className="font-medium text-gray-900 dark:text-gray-100">
                                            {testimonialToDelete.name}
                                        </p>
                                        <p className="text-sm text-gray-500 dark:text-gray-400">
                                            {testimonialToDelete.role} at {testimonialToDelete.company}
                                        </p>
                                    </div>
                                </div>
                                <p className="mt-2 text-sm text-gray-600 dark:text-gray-300 line-clamp-2">
                                    {testimonialToDelete.content}
                                </p>
                                <div className="mt-2 flex items-center gap-1">
                                    {renderRating(testimonialToDelete.rating)}
                                </div>
                            </div>
                            <p className="text-sm text-red-600 dark:text-red-400 mt-3">
                                This action cannot be undone. The testimonial will be permanently deleted.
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
                            Delete Testimonial
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}