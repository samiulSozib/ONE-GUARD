// components/sections/sections-data-table.tsx
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
    EllipsisVertical,
    Eye,
    Trash2,
    RefreshCw,
    Plus,
    Edit,
    EyeOff,
    EyeIcon,
    LayoutGrid,
    FileText
} from "lucide-react";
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
    DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { ParsedSection } from "@/app/types/section.type";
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
import { 
    deleteSection, 
    fetchSections, 
    updateSectionStatus 
} from "@/store/slices/sectionSlice";
import { SectionForm } from "./section-form";

export function SectionsDataTable() {
    const router = useRouter();
    const dispatch = useAppDispatch();

    // Get sections from Redux store
    const { sections = [], count = 0, loading = false, error = null } = useAppSelector((state) => state.section || {});

    // Dialog states
    const [addDialogOpen, setAddDialogOpen] = useState(false);
    const [editDialogOpen, setEditDialogOpen] = useState(false);
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    
    // Selected section states
    const [selectedSection, setSelectedSection] = useState<ParsedSection | null>(null);
    const [sectionToDelete, setSectionToDelete] = useState<ParsedSection | null>(null);

    // Fetch sections on component mount
    useEffect(() => {
        dispatch(fetchSections());
    }, [dispatch]);

    const handleAddClick = () => {
        setAddDialogOpen(true);
    };

    const handleEditClick = (e: React.MouseEvent, section: ParsedSection) => {
        e.stopPropagation();
        setSelectedSection(section);
        setEditDialogOpen(true);
    };

    const handleViewItems = (e: React.MouseEvent, section: ParsedSection) => {
        e.stopPropagation();
        router.push(`/cms/sections/${section.id}`);
    };

    const handleDeleteClick = (e: React.MouseEvent, section: ParsedSection) => {
        e.stopPropagation();
        setSectionToDelete(section);
        setDeleteDialogOpen(true);
    };

    const handleStatusToggle = async (section: ParsedSection, checked: boolean) => {
        try {
            await dispatch(updateSectionStatus({ 
                id: section.id, 
                status: checked 
            })).unwrap();

            SweetAlertService.success(
                'Status Updated',
                `Section "${section.name}" is now ${checked ? 'active' : 'inactive'}.`,
                {
                    timer: 1500,
                    showConfirmButton: false,
                }
            );
        } catch (error) {
            SweetAlertService.error(
                'Update Failed',
                'There was an error updating the status. Please try again.'
            );
        }
    };

    const handleConfirmDelete = async () => {
        if (sectionToDelete) {
            try {
                await dispatch(deleteSection(sectionToDelete.id)).unwrap();

                SweetAlertService.success(
                    'Section Deleted',
                    `Section "${sectionToDelete.name}" has been deleted successfully.`,
                    {
                        timer: 1500,
                        showConfirmButton: false,
                    }
                );

                setDeleteDialogOpen(false);
                setSectionToDelete(null);
            } catch (error) {
                SweetAlertService.error(
                    'Delete Failed',
                    'There was an error deleting the section. Please try again.'
                );
            }
        }
    };

    const refreshData = () => {
        dispatch(fetchSections());
    };

    // Format date
    const formatDate = (dateString: string) => {
        try {
            return new Date(dateString).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric'
            });
        } catch {
            return dateString;
        }
    };

    const hasSections = Array.isArray(sections) && sections.length > 0;

    return (
        <>
            <Card className="shadow-sm rounded-2xl">
                {/* Header */}
                <div className="bg-[#F4F6F8] p-5 -mt-6 rounded-t-md flex flex-row items-center justify-between">
                    <div className="flex items-center gap-4">
                        <CardTitle className="text-lg flex items-center gap-2 dark:text-black">
                            <LayoutGrid className="h-5 w-5" />
                            Sections Management
                        </CardTitle>
                        <Badge variant="secondary">
                            Total: {count}
                        </Badge>
                    </div>

                    <div className="flex items-center gap-2">
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={refreshData}
                            disabled={loading}
                        >
                            <RefreshCw className={`h-4 w-4 mr-1 ${loading ? 'animate-spin' : ''}`} />
                            Refresh
                        </Button>
                        <Button
                            variant="default"
                            size="sm"
                            onClick={handleAddClick}
                            className="bg-[#6b0016] hover:bg-[#8b001c] text-white"
                        >
                            <Plus className="h-4 w-4 mr-1" />
                            Add Section
                        </Button>
                    </div>
                </div>

                <CardContent className="p-0">
                    {/* Loading State */}
                    {loading && (
                        <div className="flex justify-center items-center p-8">
                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#6b0016]"></div>
                            <span className="ml-2">Loading sections...</span>
                        </div>
                    )}

                    {/* Error State */}
                    {error && !loading && (
                        <div className="p-4 text-center">
                            <div className="bg-red-50 text-red-600 p-4 rounded-lg inline-block">
                                Error loading sections: {error}
                            </div>
                        </div>
                    )}

                    {/* Sections Table */}
                    {!loading && !error && (
                        <div className="p-3">
                            {!hasSections ? (
                                <div className="text-center p-12 text-gray-500">
                                    <LayoutGrid className="h-12 w-12 mx-auto mb-3 text-gray-400" />
                                    <p className="text-lg font-medium">No sections found</p>
                                    <p className="text-sm mt-1">Create your first section to get started</p>
                                    <Button 
                                        variant="default"
                                        onClick={handleAddClick}
                                        className="mt-4 bg-[#6b0016] hover:bg-[#8b001c] text-white"
                                    >
                                        <Plus className="h-4 w-4 mr-1" />
                                        Add Section
                                    </Button>
                                </div>
                            ) : (
                                <>
                                    <div className="rounded-md border overflow-x-auto">
                                        <Table>
                                            <TableHeader>
                                                <TableRow>
                                                    <TableHead>ID</TableHead>
                                                    <TableHead>Name</TableHead>
                                                    <TableHead>Slug</TableHead>
                                                    <TableHead>Title</TableHead>
                                                    <TableHead>Items</TableHead>
                                                    {/* <TableHead>Status</TableHead> */}
                                                    <TableHead>Created</TableHead>
                                                    <TableHead className="w-[120px]">Actions</TableHead>
                                                </TableRow>
                                            </TableHeader>
                                            <TableBody>
                                                {sections.map((section: ParsedSection) => (
                                                    <TableRow key={section.id} className="hover:bg-gray-50">
                                                        <TableCell className="font-medium">#{section.id}</TableCell>
                                                        <TableCell>
                                                            <div className="font-medium">{section.name}</div>
                                                            {section.header && (
                                                                <div className="text-xs text-gray-500">{section.header}</div>
                                                            )}
                                                        </TableCell>
                                                        <TableCell>
                                                            <Badge variant="outline" className="font-mono text-xs">
                                                                {section.slug}
                                                            </Badge>
                                                        </TableCell>
                                                        <TableCell>
                                                            <div className="max-w-[200px] truncate" title={section.title}>
                                                                {section.title || '—'}
                                                            </div>
                                                        </TableCell>
                                                        <TableCell>
                                                            <Badge variant="secondary">
                                                                {section.sectionitems?.length || 0} items
                                                            </Badge>
                                                        </TableCell>
                                                        {/* <TableCell>
                                                            <div className="flex items-center gap-2">
                                                                <Switch
                                                                    checked={section.status}
                                                                    onCheckedChange={(checked) => handleStatusToggle(section, checked)}
                                                                />
                                                                <Badge className={section.status ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}>
                                                                    {section.status ? 'Active' : 'Inactive'}
                                                                </Badge>
                                                            </div>
                                                        </TableCell> */}
                                                        <TableCell>
                                                            <span className="text-sm text-gray-600">
                                                                {formatDate(section.createdAt)}
                                                            </span>
                                                        </TableCell>
                                                        <TableCell>
                                                            <DropdownMenu>
                                                                <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                                                                    <Button variant="ghost" className="h-8 w-8 p-0">
                                                                        <EllipsisVertical className="h-4 w-4" />
                                                                    </Button>
                                                                </DropdownMenuTrigger>

                                                                <DropdownMenuContent align="end">
                                                                    <DropdownMenuItem onClick={(e) => handleViewItems(e, section)}>
                                                                        <Eye className="h-4 w-4 mr-2" />
                                                                        View Items
                                                                    </DropdownMenuItem>
                                                                    <DropdownMenuItem onClick={(e) => handleEditClick(e, section)}>
                                                                        <Edit className="h-4 w-4 mr-2" />
                                                                        Edit Section
                                                                    </DropdownMenuItem>
                                                                    <DropdownMenuSeparator />
                                                                    <DropdownMenuItem 
                                                                        onClick={(e) => handleDeleteClick(e, section)}
                                                                        className="text-red-600"
                                                                    >
                                                                        <Trash2 className="h-4 w-4 mr-2" />
                                                                        Delete
                                                                    </DropdownMenuItem>
                                                                </DropdownMenuContent>
                                                            </DropdownMenu>
                                                        </TableCell>
                                                    </TableRow>
                                                ))}
                                            </TableBody>
                                        </Table>
                                    </div>

                                    {/* Summary */}
                                    <div className="flex items-center justify-end mt-4 px-4">
                                        <div className="text-sm text-gray-700">
                                            Showing {sections.length} of {count} total sections
                                        </div>
                                    </div>
                                </>
                            )}
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Add Section Dialog */}
            <SectionForm
                isOpen={addDialogOpen}
                onOpenChange={setAddDialogOpen}
                refreshData={refreshData}
            />

            {/* Edit Section Dialog */}
            <SectionForm
                isOpen={editDialogOpen}
                onOpenChange={setEditDialogOpen}
                section={selectedSection}
                refreshData={refreshData}
            />

            {/* Delete Confirmation Dialog */}
            <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
                <DialogContent className="sm:max-w-[425px]">
                    <DialogHeader>
                        <DialogTitle className="text-xl font-semibold text-red-600">
                            Delete Section
                        </DialogTitle>
                        <DialogDescription>
                            Are you sure you want to delete this section?
                        </DialogDescription>
                    </DialogHeader>
                    
                    {sectionToDelete && (
                        <div className="py-4">
                            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                                <div className="flex items-start gap-3">
                                    <LayoutGrid className="h-5 w-5 text-red-600 mt-0.5" />
                                    <div>
                                        <p className="font-medium">Section: {sectionToDelete.name}</p>
                                        <p className="text-sm text-gray-600 mt-1">
                                            Slug: {sectionToDelete.slug}
                                        </p>
                                        <p className="text-sm text-gray-600">
                                            Items: {sectionToDelete.sectionitems?.length || 0}
                                        </p>
                                    </div>
                                </div>
                            </div>
                            <p className="text-sm text-red-600 mt-3">
                                This action cannot be undone. All items in this section will also be deleted.
                            </p>
                        </div>
                    )}

                    <DialogFooter className="gap-2">
                        <Button variant="outline" onClick={() => setDeleteDialogOpen(false)}>
                            Cancel
                        </Button>
                        <Button variant="destructive" onClick={handleConfirmDelete}>
                            Delete Section
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}