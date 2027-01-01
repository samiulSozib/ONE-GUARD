// components/sections/section-items-data-table.tsx
"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import {
    EllipsisVertical,
    Eye,
    Trash2,
    RefreshCw,
    Plus,
    Edit,
    ArrowLeft,
    Image as ImageIcon,
    ListChecks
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
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ParsedSection, ParsedSectionItem } from "@/app/types/section.type";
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
    deleteSectionItem,
    fetchSectionById,
    fetchSectionItems
} from "@/store/slices/sectionSlice";
import { SectionItemForm } from "./section-item-form";

export function SectionItemsDataTable() {
    const router = useRouter();
    const params = useParams();
    const dispatch = useAppDispatch();
    const sectionId = Number(params.id);

    // Get section and items from Redux store
    const { selectedSection, loading = false, error = null } = useAppSelector((state) => state.section || {});
    const section = selectedSection as ParsedSection | null;
    const items = section?.sectionitems || [];

    // Dialog states
    const [addDialogOpen, setAddDialogOpen] = useState(false);
    const [editDialogOpen, setEditDialogOpen] = useState(false);
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [viewDialogOpen, setViewDialogOpen] = useState(false);
    
    // Selected item states
    const [selectedItem, setSelectedItem] = useState<ParsedSectionItem | null>(null);
    const [itemToDelete, setItemToDelete] = useState<ParsedSectionItem | null>(null);

    // Fetch section and items on component mount
    useEffect(() => {
        if (sectionId) {
            dispatch(fetchSectionById(sectionId));
            dispatch(fetchSectionItems(sectionId));
        }
    }, [dispatch, sectionId]);

    const handleAddClick = () => {
        setAddDialogOpen(true);
    };

    const handleViewClick = (e: React.MouseEvent, item: ParsedSectionItem) => {
        e.stopPropagation();
        setSelectedItem(item);
        setViewDialogOpen(true);
    };

    const handleEditClick = (e: React.MouseEvent, item: ParsedSectionItem) => {
        e.stopPropagation();
        setSelectedItem(item);
        setEditDialogOpen(true);
    };

    const handleDeleteClick = (e: React.MouseEvent, item: ParsedSectionItem) => {
        e.stopPropagation();
        setItemToDelete(item);
        setDeleteDialogOpen(true);
    };

    const handleConfirmDelete = async () => {
        if (itemToDelete) {
            try {
                await dispatch(deleteSectionItem(itemToDelete.id)).unwrap();

                SweetAlertService.success(
                    'Item Deleted',
                    `"${itemToDelete.title}" has been deleted successfully.`,
                    {
                        timer: 1500,
                        showConfirmButton: false,
                    }
                );

                setDeleteDialogOpen(false);
                setItemToDelete(null);
                
                // Refresh items
                dispatch(fetchSectionItems(sectionId));
            } catch (error) {
                SweetAlertService.error(
                    'Delete Failed',
                    'There was an error deleting the item. Please try again.'
                );
            }
        }
    };

    const refreshData = () => {
        dispatch(fetchSectionById(sectionId));
        dispatch(fetchSectionItems(sectionId));
    };

    const goBack = () => {
        router.push('/cms/sections');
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

    // Get image fallback
    const getImageInitials = (title: string) => {
        return title?.charAt(0).toUpperCase() || '?';
    };

    const hasItems = items.length > 0;

    return (
        <>
            <Card className="shadow-sm rounded-2xl">
                {/* Header */}
                <div className="bg-[#F4F6F8] p-5 -mt-6 rounded-t-md flex flex-col gap-4">
                    <div className="flex flex-row items-center justify-between">
                        <div className="flex items-center gap-4">
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={goBack}
                                className="gap-2"
                            >
                                <ArrowLeft className="h-4 w-4" />
                                Back
                            </Button>
                            <CardTitle className="text-lg flex items-center gap-2 dark:text-black">
                                <ListChecks className="h-5 w-5" />
                                {section?.name || 'Section'} Items
                            </CardTitle>
                            <Badge variant="secondary">
                                Total: {items.length}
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
                                Add Item
                            </Button>
                        </div>
                    </div>

                    {/* Section Info */}
                    {section && (
                        <div className="bg-white p-3 rounded-lg border">
                            <div className="grid grid-cols-3 gap-4 text-sm">
                                <div>
                                    <span className="text-gray-500">Section:</span>
                                    <span className="ml-2 font-medium">{section.name}</span>
                                </div>
                                <div>
                                    <span className="text-gray-500">Slug:</span>
                                    <span className="ml-2 font-mono text-xs">{section.slug}</span>
                                </div>
                                <div>
                                    <span className="text-gray-500">Status:</span>
                                    <Badge className={`ml-2 ${section.status ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                                        {section.status ? 'Active' : 'Inactive'}
                                    </Badge>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                <CardContent className="p-0">
                    {/* Loading State */}
                    {loading && (
                        <div className="flex justify-center items-center p-8">
                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#6b0016]"></div>
                            <span className="ml-2">Loading items...</span>
                        </div>
                    )}

                    {/* Error State */}
                    {error && !loading && (
                        <div className="p-4 text-center">
                            <div className="bg-red-50 text-red-600 p-4 rounded-lg inline-block">
                                Error loading items: {error}
                            </div>
                        </div>
                    )}

                    {/* Items Table */}
                    {!loading && !error && (
                        <div className="p-3">
                            {!hasItems ? (
                                <div className="text-center p-12 text-gray-500">
                                    <ListChecks className="h-12 w-12 mx-auto mb-3 text-gray-400" />
                                    <p className="text-lg font-medium">No items found</p>
                                    <p className="text-sm mt-1">Add your first item to this section</p>
                                    <Button 
                                        variant="default"
                                        onClick={handleAddClick}
                                        className="mt-4 bg-[#6b0016] hover:bg-[#8b001c] text-white"
                                    >
                                        <Plus className="h-4 w-4 mr-1" />
                                        Add Item
                                    </Button>
                                </div>
                            ) : (
                                <>
                                    <div className="rounded-md border overflow-x-auto">
                                        <Table>
                                            <TableHeader>
                                                <TableRow>
                                                    <TableHead>ID</TableHead>
                                                    <TableHead>Image</TableHead>
                                                    <TableHead>Title</TableHead>
                                                    <TableHead>Subtitle</TableHead>
                                                    <TableHead>Features</TableHead>
                                                    <TableHead>Created</TableHead>
                                                    <TableHead className="w-[100px]">Actions</TableHead>
                                                </TableRow>
                                            </TableHeader>
                                            <TableBody>
                                                {items.map((item: ParsedSectionItem) => (
                                                    <TableRow key={item.id} className="hover:bg-gray-50">
                                                        <TableCell className="font-medium">#{item.id}</TableCell>
                                                        <TableCell>
                                                            <Avatar className="h-10 w-10 rounded-lg">
                                                                {item.image ? (
                                                                    <AvatarImage src={item.image} alt={item.title} className="object-cover" />
                                                                ) : (
                                                                    <AvatarFallback className="bg-[#b9a58b] text-white rounded-lg">
                                                                        {getImageInitials(item.title)}
                                                                    </AvatarFallback>
                                                                )}
                                                            </Avatar>
                                                        </TableCell>
                                                        <TableCell>
                                                            <div className="font-medium">{item.title}</div>
                                                            {item.content && (
                                                                <div className="text-xs text-gray-500 truncate max-w-[200px]">
                                                                    {item.content.replace(/<[^>]*>/g, '').substring(0, 50)}...
                                                                </div>
                                                            )}
                                                        </TableCell>
                                                        <TableCell>
                                                            <div className="max-w-[200px] truncate text-sm text-gray-600">
                                                                {item.subTitle || '—'}
                                                            </div>
                                                        </TableCell>
                                                        <TableCell>
                                                            {item.features && item.features.length > 0 ? (
                                                                <Badge variant="outline">
                                                                    {item.features.length} features
                                                                </Badge>
                                                            ) : (
                                                                <span className="text-gray-400 text-sm">—</span>
                                                            )}
                                                        </TableCell>
                                                        <TableCell>
                                                            <span className="text-sm text-gray-600">
                                                                {formatDate(item.createdAt)}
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
                                                                    <DropdownMenuItem onClick={(e) => handleViewClick(e, item)}>
                                                                        <Eye className="h-4 w-4 mr-2" />
                                                                        View Details
                                                                    </DropdownMenuItem>
                                                                    <DropdownMenuItem onClick={(e) => handleEditClick(e, item)}>
                                                                        <Edit className="h-4 w-4 mr-2" />
                                                                        Edit Item
                                                                    </DropdownMenuItem>
                                                                    <DropdownMenuSeparator />
                                                                    <DropdownMenuItem 
                                                                        onClick={(e) => handleDeleteClick(e, item)}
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
                                </>
                            )}
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Add Item Dialog */}
            <SectionItemForm
                isOpen={addDialogOpen}
                onOpenChange={setAddDialogOpen}
                sectionId={sectionId}
                refreshData={refreshData}
            />

            {/* Edit Item Dialog */}
            <SectionItemForm
                isOpen={editDialogOpen}
                onOpenChange={setEditDialogOpen}
                sectionId={sectionId}
                item={selectedItem}
                refreshData={refreshData}
            />

            {/* View Item Details Dialog */}
            <Dialog open={viewDialogOpen} onOpenChange={setViewDialogOpen}>
                <DialogContent className="sm:max-w-[600px] max-h-[80vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle className="text-xl font-semibold flex items-center gap-2">
                            <Eye className="h-5 w-5" />
                            Item Details
                        </DialogTitle>
                    </DialogHeader>
                    
                    {selectedItem && (
                        <div className="py-4 space-y-4">
                            {/* Image */}
                            {selectedItem.image && (
                                <div className="flex justify-center">
                                    <img 
                                        src={selectedItem.image} 
                                        alt={selectedItem.title}
                                        className="max-h-48 rounded-lg object-contain border"
                                    />
                                </div>
                            )}

                            {/* Title */}
                            <div>
                                <h3 className="text-sm font-medium text-gray-500">Title</h3>
                                <p className="text-lg font-semibold">{selectedItem.title}</p>
                            </div>

                            {/* Subtitle */}
                            {selectedItem.subTitle && (
                                <div>
                                    <h3 className="text-sm font-medium text-gray-500">Subtitle</h3>
                                    <p className="text-gray-700">{selectedItem.subTitle}</p>
                                </div>
                            )}

                            {/* Content */}
                            {selectedItem.content && (
                                <div>
                                    <h3 className="text-sm font-medium text-gray-500">Content</h3>
                                    <div 
                                        className="mt-1 p-3 bg-gray-50 rounded-lg prose prose-sm max-w-none"
                                        dangerouslySetInnerHTML={{ __html: selectedItem.content }}
                                    />
                                </div>
                            )}

                            {/* Features */}
                            {selectedItem.features && selectedItem.features.length > 0 && (
                                <div>
                                    <h3 className="text-sm font-medium text-gray-500 mb-2">Features</h3>
                                    <ul className="list-disc pl-5 space-y-1">
                                        {selectedItem.features.map((feature, index) => (
                                            <li key={index} className="text-gray-700">{feature}</li>
                                        ))}
                                    </ul>
                                </div>
                            )}

                            {/* Metadata */}
                            <div className="pt-4 border-t text-xs text-gray-500">
                                <p>Created: {new Date(selectedItem.createdAt).toLocaleString()}</p>
                                <p>Last Updated: {new Date(selectedItem.updatedAt).toLocaleString()}</p>
                            </div>
                        </div>
                    )}

                    <DialogFooter>
                        <Button onClick={() => setViewDialogOpen(false)}>
                            Close
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Delete Confirmation Dialog */}
            <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
                <DialogContent className="sm:max-w-[425px]">
                    <DialogHeader>
                        <DialogTitle className="text-xl font-semibold text-red-600">
                            Delete Item
                        </DialogTitle>
                        <DialogDescription>
                            Are you sure you want to delete this item?
                        </DialogDescription>
                    </DialogHeader>
                    
                    {itemToDelete && (
                        <div className="py-4">
                            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                                <div className="flex items-start gap-3">
                                    <ListChecks className="h-5 w-5 text-red-600 mt-0.5" />
                                    <div>
                                        <p className="font-medium">{itemToDelete.title}</p>
                                        {itemToDelete.subTitle && (
                                            <p className="text-sm text-gray-600 mt-1 line-clamp-2">
                                                {itemToDelete.subTitle}
                                            </p>
                                        )}
                                    </div>
                                </div>
                            </div>
                            <p className="text-sm text-red-600 mt-3">
                                This action cannot be undone. The item will be permanently deleted.
                            </p>
                        </div>
                    )}

                    <DialogFooter className="gap-2">
                        <Button variant="outline" onClick={() => setDeleteDialogOpen(false)}>
                            Cancel
                        </Button>
                        <Button variant="destructive" onClick={handleConfirmDelete}>
                            Delete Item
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}