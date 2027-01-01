// components/policies/policy-data-table.tsx
"use client";

import { EllipsisVertical, Plus, FileText } from "lucide-react";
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
import { Policy } from "@/app/types/policy.type";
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
    deletePolicy,
    fetchPolicies,
    togglePolicyStatus
} from "@/store/slices/policySlice";
import { PolicyForm } from "./policy-form";

export function PolicyDataTable() {
    const dispatch = useAppDispatch();

    // Get Policies from Redux store
    const { policies, count, loading, error } = useAppSelector((state) => state.policy);

    // Dialog states
    const [addDialogOpen, setAddDialogOpen] = useState(false);
    const [editDialogOpen, setEditDialogOpen] = useState(false);
    const [viewDialogOpen, setViewDialogOpen] = useState(false);
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

    // Selected Policy states
    const [selectedPolicy, setSelectedPolicy] = useState<Policy | null>(null);
    const [policyToEdit, setPolicyToEdit] = useState<Policy | null>(null);
    const [policyToDelete, setPolicyToDelete] = useState<Policy | null>(null);
    const [selectedPolicies, setSelectedPolicies] = useState<number[]>([]);

    // Fetch Policies on component mount
    useEffect(() => {
        dispatch(fetchPolicies());
    }, [dispatch]);

    const handleAddClick = () => {
        setAddDialogOpen(true);
    };

    const viewDetails = (e: React.MouseEvent, policy: Policy) => {
        e.stopPropagation();
        setSelectedPolicy(policy);
        setViewDialogOpen(true);
    };

    const handleEditClick = (e: React.MouseEvent, policy: Policy) => {
        e.stopPropagation();
        setPolicyToEdit(policy);
        setEditDialogOpen(true);
    };

    const handleDeleteClick = (e: React.MouseEvent, policy: Policy) => {
        e.stopPropagation();
        setPolicyToDelete(policy);
        setDeleteDialogOpen(true);
    };

    const handleToggleStatus = async (e: React.MouseEvent, policy: Policy) => {
        e.stopPropagation();
        try {
            await dispatch(togglePolicyStatus(policy.id)).unwrap();

            SweetAlertService.success(
                policy.isActive ? 'Policy Deactivated' : 'Policy Activated',
                `The policy has been ${policy.isActive ? 'deactivated' : 'activated'} successfully.`,
                {
                    timer: 1500,
                    showConfirmButton: false,
                }
            );
        } catch (error) {
            SweetAlertService.error(
                'Status Update Failed',
                'There was an error updating the policy status. Please try again.'
            );
        }
    };

    const handleConfirmDelete = async () => {
        if (policyToDelete) {
            try {
                await dispatch(deletePolicy(policyToDelete.id)).unwrap();

                SweetAlertService.success(
                    'Policy Deleted',
                    'The policy has been deleted successfully.',
                    {
                        timer: 1500,
                        showConfirmButton: false,
                    }
                );

                setDeleteDialogOpen(false);
                setPolicyToDelete(null);
            } catch (error) {
                SweetAlertService.error(
                    'Delete Failed',
                    'There was an error deleting the policy. Please try again.'
                );
            }
        }
    };

    const handleSelectAll = (checked: boolean) => {
        if (checked) {
            setSelectedPolicies(policies.map((policy: Policy) => policy.id));
        } else {
            setSelectedPolicies([]);
        }
    };

    const handleSelectPolicy = (policyId: number, checked: boolean) => {
        if (checked) {
            setSelectedPolicies(prev => [...prev, policyId]);
        } else {
            setSelectedPolicies(prev => prev.filter(id => id !== policyId));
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
        if (!text) return '';
        if (text.length <= maxLength) return text;
        return text.substring(0, maxLength) + '...';
    };

    // Get status badge
    const getStatusBadge = (isActive: boolean) => {
        return isActive ? (
            <Badge className="bg-green-100 text-green-800">Active</Badge>
        ) : (
            <Badge variant="secondary">Inactive</Badge>
        );
    };

    // Refresh data function
    const refreshData = () => {
        dispatch(fetchPolicies());
    };

    return (
        <>
            <Card className="shadow-sm rounded-2xl">
                {/* Header */}
                <div className="bg-[#F4F6F8] p-5 -mt-6 rounded-t-md flex flex-row items-center gap-4 w-full justify-between">
                    <div className="flex items-center gap-4">
                        <CardTitle className="text-lg flex items-center gap-1 dark:text-black">
                            <FileText className="h-5 w-5" />
                            Policies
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
                            Add Policy
                        </Button>
                    </div>
                </div>

                <CardContent className="p-0">
                    {/* Loading State */}
                    {loading && (
                        <div className="flex justify-center items-center p-8">
                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
                            <span className="ml-2">Loading Policies...</span>
                        </div>
                    )}

                    {/* Error State */}
                    {error && !loading && (
                        <div className="p-4 text-center text-red-600">
                            Error loading policies: {error}
                        </div>
                    )}

                    {/* Policies Table */}
                    {!loading && !error && (
                        <div className="p-3">
                            {policies.length === 0 ? (
                                <div className="text-center p-8 text-gray-500">
                                    <FileText className="h-12 w-12 mx-auto mb-3 text-gray-400" />
                                    <p>No policies found.</p>
                                    <Button
                                        variant="link"
                                        onClick={handleAddClick}
                                        className="mt-2"
                                    >
                                        Add your first policy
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
                                                            checked={selectedPolicies.length === policies.length}
                                                            onCheckedChange={handleSelectAll}
                                                        />
                                                    </TableHead>
                                                    <TableHead>ID</TableHead>
                                                    <TableHead>Title</TableHead>
                                                    <TableHead>Description</TableHead>
                                                    <TableHead>Category</TableHead>
                                                    <TableHead>Status</TableHead>
                                                    <TableHead>Created</TableHead>
                                                    <TableHead className="w-[100px]">Actions</TableHead>
                                                </TableRow>
                                            </TableHeader>
                                            <TableBody>
                                                {policies.map((policy: Policy) => (
                                                    <TableRow key={policy.id}>
                                                        <TableCell>
                                                            <Checkbox
                                                                checked={selectedPolicies.includes(policy.id)}
                                                                onCheckedChange={(checked) =>
                                                                    handleSelectPolicy(policy.id, checked as boolean)
                                                                }
                                                            />
                                                        </TableCell>
                                                        <TableCell className="font-medium">#{policy.id}</TableCell>
                                                        <TableCell className="max-w-[200px] font-medium">
                                                            <div className="truncate" title={policy.title}>
                                                                {policy.title}
                                                            </div>
                                                        </TableCell>

                                                        <TableCell className="max-w-[250px]">
                                                            <p className="truncate text-gray-600" title={policy.description || ''}>
                                                                {truncateText(policy.description || '', 80)}
                                                            </p>
                                                        </TableCell>


                                                        <TableCell>
                                                            {policy.category ? (
                                                                <Badge variant="outline" className="text-xs">
                                                                    {policy.category.name}
                                                                </Badge>
                                                            ) : (
                                                                <span className="text-gray-400 text-xs">Uncategorized</span>
                                                            )}
                                                        </TableCell>

                                                        <TableCell>
                                                            {getStatusBadge(policy.isActive)}
                                                        </TableCell>

                                                        <TableCell>{formatDate(policy.createdAt)}</TableCell>
                                                        <TableCell>
                                                            <DropdownMenu>
                                                                <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                                                                    <Button variant="ghost" className="h-8 w-8 p-0">
                                                                        <EllipsisVertical className="h-4 w-4" />
                                                                    </Button>
                                                                </DropdownMenuTrigger>

                                                                <DropdownMenuContent align="end">
                                                                    <DropdownMenuItem onClick={(e) => viewDetails(e, policy)}>
                                                                        View details
                                                                    </DropdownMenuItem>
                                                                    <DropdownMenuItem onClick={(e) => handleEditClick(e, policy)}>
                                                                        Edit Policy
                                                                    </DropdownMenuItem>
                                                                    <DropdownMenuItem onClick={(e) => handleToggleStatus(e, policy)}>
                                                                        {policy.isActive ? 'Deactivate' : 'Activate'}
                                                                    </DropdownMenuItem>
                                                                    <DropdownMenuItem onClick={(e) => handleDeleteClick(e, policy)}>
                                                                        Delete Policy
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
                                            Total: {count} Policies
                                        </div>
                                    </div>
                                </>
                            )}
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Add Policy Dialog */}
            <PolicyForm
                isOpen={addDialogOpen}
                onOpenChange={setAddDialogOpen}
                refreshData={refreshData}
            />

            {/* Edit Policy Dialog */}
            <PolicyForm
                isOpen={editDialogOpen}
                onOpenChange={setEditDialogOpen}
                policy={policyToEdit}
                refreshData={refreshData}
            />

            {/* View Policy Details Dialog */}
            <Dialog open={viewDialogOpen} onOpenChange={setViewDialogOpen}>
                <DialogContent className="sm:max-w-[700px] max-h-[80vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle className="text-xl font-semibold flex items-center gap-2">
                            <FileText className="h-5 w-5" />
                            Policy Details
                        </DialogTitle>
                        <DialogDescription>
                            Detailed information about this policy
                        </DialogDescription>
                    </DialogHeader>

                    {selectedPolicy && (
                        <div className="py-4">
                            <div className="space-y-4">
                                <div className="grid grid-cols-3 gap-4">
                                    <div className="font-medium text-gray-700">ID:</div>
                                    <div className="col-span-2">#{selectedPolicy.id}</div>
                                </div>

                                <div className="grid grid-cols-3 gap-4">
                                    <div className="font-medium text-gray-700">Title:</div>
                                    <div className="col-span-2 text-gray-900 font-semibold">{selectedPolicy.title}</div>
                                </div>

                                <div className="grid grid-cols-3 gap-4">
                                    <div className="font-medium text-gray-700">Status:</div>
                                    <div className="col-span-2">
                                        {getStatusBadge(selectedPolicy.isActive)}
                                    </div>
                                </div>

                                <div className="grid grid-cols-3 gap-4">
                                    <div className="font-medium text-gray-700">Description:</div>
                                    <div className="col-span-2">
                                        <div className="bg-gray-50 p-4 rounded-md border text-gray-800 whitespace-pre-wrap">
                                            {selectedPolicy.description || 'No description provided.'}
                                        </div>
                                    </div>
                                </div>

                                <div className="grid grid-cols-3 gap-4">
                                    <div className="font-medium text-gray-700">Created:</div>
                                    <div className="col-span-2">{formatDate(selectedPolicy.createdAt)}</div>
                                </div>

                                <div className="grid grid-cols-3 gap-4">
                                    <div className="font-medium text-gray-700">Last Updated:</div>
                                    <div className="col-span-2">{formatDate(selectedPolicy.updatedAt)}</div>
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
                            Delete Policy
                        </DialogTitle>
                        <DialogDescription className="text-gray-500 dark:text-gray-400 pt-2">
                            Are you sure you want to delete this policy?
                        </DialogDescription>
                    </DialogHeader>

                    {policyToDelete && (
                        <div className="py-4">
                            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
                                <div className="flex items-start gap-3">
                                    <FileText className="h-5 w-5 text-red-600 mt-0.5" />
                                    <div>
                                        <p className="font-medium text-gray-900 dark:text-gray-100">
                                            {policyToDelete.title}
                                        </p>
                                        {policyToDelete.description && (
                                            <p className="text-sm text-gray-600 dark:text-gray-300 mt-1 line-clamp-2">
                                                {policyToDelete.description}
                                            </p>
                                        )}
                                        <div className="mt-2">
                                            {getStatusBadge(policyToDelete.isActive)}
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <p className="text-sm text-red-600 dark:text-red-400 mt-3">
                                This action cannot be undone. The policy will be permanently deleted.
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
                            Delete Policy
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}
