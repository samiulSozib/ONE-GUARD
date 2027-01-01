// components/quotes/quote-data-table.tsx
"use client";

import { useState, useEffect } from "react";
import {
    EllipsisVertical,
    Eye,
    Trash2,
    RefreshCw,
    Calendar,
    Mail,
    Phone,
    Users,
    FileText,
    AlertCircle,
    CheckCircle,
    XCircle,
    Clock,
    PhoneCall,
    CheckSquare,
    Ban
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
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Badge } from "../ui/badge";
import { Avatar, AvatarFallback } from "../ui/avatar";
import { Quote } from "@/app/types/quote.type";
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
import { deleteQuote, fetchQuotes, updateQuoteStatus } from "@/store/slices/quoteSlice";
import { Label } from "../ui/label";

// Status options based on the enum
const STATUS_OPTIONS = [
    { value: 'pending', label: 'Pending', icon: Clock, color: 'yellow' },
    { value: 'contacted', label: 'Contacted', icon: PhoneCall, color: 'blue' },
    { value: 'completed', label: 'Completed', icon: CheckCircle, color: 'green' },
    { value: 'cancelled', label: 'Cancelled', icon: Ban, color: 'red' }
];

export function QuoteDataTable() {
    const dispatch = useAppDispatch();

    // Get quotes from Redux store with safe defaults
    const { quotes = [], count = 0, loading = false, error = null } = useAppSelector((state) => state.quote || {});

    // Dialog states
    const [viewDialogOpen, setViewDialogOpen] = useState(false);
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [statusDialogOpen, setStatusDialogOpen] = useState(false);
    
    // Selected quote states
    const [selectedQuote, setSelectedQuote] = useState<Quote | null>(null);
    const [quoteToDelete, setQuoteToDelete] = useState<Quote | null>(null);
    const [quoteToUpdate, setQuoteToUpdate] = useState<Quote | null>(null);
    
    // Filter states
    const [statusFilter, setStatusFilter] = useState<string>("all");
    const [newStatus, setNewStatus] = useState<string>("");

    // Fetch quotes on component mount
    useEffect(() => {
        dispatch(fetchQuotes());
    }, [dispatch]);

    // Filter quotes based on status
    const filteredQuotes = Array.isArray(quotes) 
        ? quotes.filter((quote: Quote) => {
            if (statusFilter === "all") return true;
            return quote.status === statusFilter;
        })
        : [];

    const viewDetails = (e: React.MouseEvent, quote: Quote) => {
        e.stopPropagation();
        setSelectedQuote(quote);
        setViewDialogOpen(true);
    };

    const handleStatusClick = (e: React.MouseEvent, quote: Quote) => {
        e.stopPropagation();
        setQuoteToUpdate(quote);
        setNewStatus(quote.status);
        setStatusDialogOpen(true);
    };

    const handleDeleteClick = (e: React.MouseEvent, quote: Quote) => {
        e.stopPropagation();
        setQuoteToDelete(quote);
        setDeleteDialogOpen(true);
    };

    const handleUpdateStatus = async () => {
        if (quoteToUpdate && newStatus && newStatus !== quoteToUpdate.status) {
            try {
                await dispatch(updateQuoteStatus({ 
                    id: quoteToUpdate.id, 
                    status: newStatus 
                })).unwrap();

                SweetAlertService.success(
                    'Status Updated',
                    `Quote status has been updated to ${newStatus}.`,
                    {
                        timer: 1500,
                        showConfirmButton: false,
                    }
                );

                setStatusDialogOpen(false);
                setQuoteToUpdate(null);
            } catch (error) {
                SweetAlertService.error(
                    'Update Failed',
                    'There was an error updating the status. Please try again.'
                );
            }
        } else {
            setStatusDialogOpen(false);
        }
    };

    const handleConfirmDelete = async () => {
        if (quoteToDelete) {
            try {
                await dispatch(deleteQuote(quoteToDelete.id)).unwrap();

                SweetAlertService.success(
                    'Quote Deleted',
                    `Quote #${quoteToDelete.id} has been deleted successfully.`,
                    {
                        timer: 1500,
                        showConfirmButton: false,
                    }
                );

                setDeleteDialogOpen(false);
                setQuoteToDelete(null);
            } catch (error) {
                SweetAlertService.error(
                    'Delete Failed',
                    'There was an error deleting the quote. Please try again.'
                );
            }
        }
    };

    const refreshData = () => {
        dispatch(fetchQuotes());
    };

    // Get status badge color and icon
    const getStatusBadge = (status: string) => {
        const colors: { [key: string]: string } = {
            pending: 'bg-yellow-100 text-yellow-800 border-yellow-200',
            contacted: 'bg-blue-100 text-blue-800 border-blue-200',
            completed: 'bg-green-100 text-green-800 border-green-200',
            cancelled: 'bg-red-100 text-red-800 border-red-200'
        };
        return colors[status] || 'bg-gray-100 text-gray-800';
    };

    const getStatusIcon = (status: string) => {
        const iconClass = "h-3 w-3 mr-1";
        switch(status) {
            case 'pending':
                return <Clock className={iconClass} />;
            case 'contacted':
                return <PhoneCall className={iconClass} />;
            case 'completed':
                return <CheckCircle className={iconClass} />;
            case 'cancelled':
                return <Ban className={iconClass} />;
            default:
                return null;
        }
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

    // Get initials for avatar
    const getInitials = (firstName: string, lastName: string) => {
        if (!firstName && !lastName) return '?';
        return `${firstName?.charAt(0) || ''}${lastName?.charAt(0) || ''}`.toUpperCase() || '?';
    };

    // Get status counts
    const getStatusCount = (status: string) => {
        return Array.isArray(quotes) ? quotes.filter(q => q.status === status).length : 0;
    };

    const hasQuotes = Array.isArray(quotes) && quotes.length > 0;

    return (
        <>
            <Card className="shadow-sm rounded-2xl">
                {/* Header */}
                <div className="bg-[#F4F6F8] p-5 -mt-6 rounded-t-md flex flex-col gap-4">
                    <div className="flex flex-row items-center justify-between">
                        <div className="flex items-center gap-4">
                            <CardTitle className="text-lg flex items-center gap-2 dark:text-black">
                                <FileText className="h-5 w-5" />
                                Quote Requests
                            </CardTitle>
                            <Badge variant="secondary">
                                Total: {count}
                            </Badge>
                        </div>

                        <Button
                            variant="outline"
                            size="sm"
                            onClick={refreshData}
                            disabled={loading}
                        >
                            <RefreshCw className={`h-4 w-4 mr-1 ${loading ? 'animate-spin' : ''}`} />
                            Refresh
                        </Button>
                    </div>

                    {/* Status Filter Tabs */}
                    <div className="flex items-center gap-2">
                        <div className="flex border rounded-lg p-1 bg-white">
                            <Button
                                variant={statusFilter === "all" ? "default" : "ghost"}
                                size="sm"
                                onClick={() => setStatusFilter("all")}
                                className={statusFilter === "all" ? "bg-[#6b0016] text-white" : ""}
                            >
                                All ({count})
                            </Button>
                            {STATUS_OPTIONS.map(option => {
                                const StatusIcon = option.icon;
                                const statusCount = getStatusCount(option.value);
                                return (
                                    <Button
                                        key={option.value}
                                        variant={statusFilter === option.value ? "default" : "ghost"}
                                        size="sm"
                                        onClick={() => setStatusFilter(option.value)}
                                        className={statusFilter === option.value ? "bg-[#6b0016] text-white" : ""}
                                    >
                                        <StatusIcon className="h-4 w-4 mr-1" />
                                        {option.label} ({statusCount})
                                    </Button>
                                );
                            })}
                        </div>
                    </div>
                </div>

                <CardContent className="p-0">
                    {/* Loading State */}
                    {loading && (
                        <div className="flex justify-center items-center p-8">
                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#6b0016]"></div>
                            <span className="ml-2">Loading quotes...</span>
                        </div>
                    )}

                    {/* Error State */}
                    {error && !loading && (
                        <div className="p-4 text-center">
                            <div className="bg-red-50 text-red-600 p-4 rounded-lg inline-block">
                                Error loading quotes: {error}
                            </div>
                        </div>
                    )}

                    {/* Quotes Table */}
                    {!loading && !error && (
                        <div className="p-3">
                            {!hasQuotes ? (
                                <div className="text-center p-12 text-gray-500">
                                    <FileText className="h-12 w-12 mx-auto mb-3 text-gray-400" />
                                    <p className="text-lg font-medium">No quotes found</p>
                                    <p className="text-sm mt-1">Quote requests will appear here when submitted</p>
                                </div>
                            ) : filteredQuotes.length === 0 ? (
                                <div className="text-center p-12 text-gray-500">
                                    <FileText className="h-12 w-12 mx-auto mb-3 text-gray-400" />
                                    <p className="text-lg font-medium">No quotes match the selected filter</p>
                                    <Button 
                                        variant="link" 
                                        onClick={() => setStatusFilter("all")}
                                        className="mt-2"
                                    >
                                        View all quotes
                                    </Button>
                                </div>
                            ) : (
                                <>
                                    <div className="rounded-md border overflow-x-auto">
                                        <Table>
                                            <TableHeader>
                                                <TableRow>
                                                    <TableHead>ID</TableHead>
                                                    <TableHead>Customer</TableHead>
                                                    <TableHead>Contact</TableHead>
                                                    <TableHead>Service Type</TableHead>
                                                    <TableHead>Service Date</TableHead>
                                                    <TableHead>Guards</TableHead>
                                                    <TableHead>Status</TableHead>
                                                    <TableHead>Created</TableHead>
                                                    <TableHead className="w-[120px]">Actions</TableHead>
                                                </TableRow>
                                            </TableHeader>
                                            <TableBody>
                                                {filteredQuotes.map((quote: Quote) => (
                                                    <TableRow key={quote.id} className="hover:bg-gray-50">
                                                        <TableCell className="font-medium">#{quote.id}</TableCell>
                                                        <TableCell>
                                                            <div className="flex items-center gap-2">
                                                                <Avatar className="h-8 w-8">
                                                                    <AvatarFallback className="bg-[#b9a58b] text-white text-xs">
                                                                        {getInitials(quote.first_name, quote.last_name)}
                                                                    </AvatarFallback>
                                                                </Avatar>
                                                                <div>
                                                                    <div className="font-medium">
                                                                        {quote.first_name} {quote.last_name}
                                                                    </div>
                                                                    {quote.company_name && (
                                                                        <div className="text-xs text-gray-500">
                                                                            {quote.company_name}
                                                                        </div>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        </TableCell>
                                                        <TableCell>
                                                            <div className="space-y-1">
                                                                <div className="flex items-center gap-1 text-sm">
                                                                    <Mail className="h-3 w-3 text-gray-400" />
                                                                    <span className="text-xs truncate max-w-[150px]">
                                                                        {quote.email}
                                                                    </span>
                                                                </div>
                                                                {quote.telephone && (
                                                                    <div className="flex items-center gap-1 text-sm">
                                                                        <Phone className="h-3 w-3 text-gray-400" />
                                                                        <span className="text-xs">{quote.telephone}</span>
                                                                    </div>
                                                                )}
                                                            </div>
                                                        </TableCell>
                                                        <TableCell>
                                                            <Badge variant="outline" className="whitespace-nowrap">
                                                                {quote.service_type}
                                                            </Badge>
                                                        </TableCell>
                                                        <TableCell>
                                                            <div className="flex items-center gap-1">
                                                                <Calendar className="h-3 w-3 text-gray-400" />
                                                                <span className="text-sm">
                                                                    {formatDate(quote.service_start_date)}
                                                                </span>
                                                            </div>
                                                        </TableCell>
                                                        <TableCell>
                                                            <div className="flex items-center gap-1">
                                                                <Users className="h-3 w-3 text-gray-400" />
                                                                <span className="text-sm">{quote.guards_needed}</span>
                                                            </div>
                                                        </TableCell>
                                                        <TableCell>
                                                            <Badge className={`${getStatusBadge(quote.status)} border flex items-center`}>
                                                                {getStatusIcon(quote.status)}
                                                                {quote.status}
                                                            </Badge>
                                                        </TableCell>
                                                        <TableCell>
                                                            <span className="text-sm text-gray-600">
                                                                {formatDate(quote.createdAt)}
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
                                                                    <DropdownMenuItem onClick={(e) => viewDetails(e, quote)}>
                                                                        <Eye className="h-4 w-4 mr-2" />
                                                                        View details
                                                                    </DropdownMenuItem>
                                                                    <DropdownMenuItem onClick={(e) => handleStatusClick(e, quote)}>
                                                                        <Clock className="h-4 w-4 mr-2" />
                                                                        Update status
                                                                    </DropdownMenuItem>
                                                                    <DropdownMenuSeparator />
                                                                    <DropdownMenuItem 
                                                                        onClick={(e) => handleDeleteClick(e, quote)}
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
                                    <div className="flex items-center justify-between mt-4 px-4">
                                        <div className="text-sm text-gray-700">
                                            Showing {filteredQuotes.length} of {count} total quotes
                                        </div>
                                        <div className="flex gap-2">
                                            {STATUS_OPTIONS.map(option => {
                                                const statusCount = getStatusCount(option.value);
                                                if (statusCount === 0) return null;
                                                const Icon = option.icon;
                                                return (
                                                    <Badge key={option.value} variant="outline" className="text-xs flex items-center gap-1">
                                                        <Icon className="h-3 w-3" />
                                                        {option.label}: {statusCount}
                                                    </Badge>
                                                );
                                            })}
                                        </div>
                                    </div>
                                </>
                            )}
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* View Quote Details Dialog */}
            <Dialog open={viewDialogOpen} onOpenChange={setViewDialogOpen}>
                <DialogContent className="sm:max-w-[500px]">
                    <DialogHeader>
                        <DialogTitle className="text-xl font-semibold flex items-center gap-2">
                            <FileText className="h-5 w-5" />
                            Quote Details
                        </DialogTitle>
                    </DialogHeader>
                    
                    {selectedQuote && (
                        <div className="py-4">
                            <div className="flex justify-between items-start mb-4">
                                <Badge className={`${getStatusBadge(selectedQuote.status)} flex items-center gap-1`}>
                                    {getStatusIcon(selectedQuote.status)}
                                    {selectedQuote.status}
                                </Badge>
                                <Badge variant="outline">ID: #{selectedQuote.id}</Badge>
                            </div>

                            <div className="space-y-4">
                                {/* Customer Info */}
                                <div className="bg-gray-50 p-3 rounded-lg">
                                    <h3 className="font-medium mb-2">Customer Information</h3>
                                    <p className="text-sm">
                                        <span className="text-gray-600">Name:</span>{' '}
                                        {selectedQuote.first_name} {selectedQuote.last_name}
                                    </p>
                                    {selectedQuote.company_name && (
                                        <p className="text-sm">
                                            <span className="text-gray-600">Company:</span>{' '}
                                            {selectedQuote.company_name}
                                        </p>
                                    )}
                                    <p className="text-sm">
                                        <span className="text-gray-600">Email:</span>{' '}
                                        {selectedQuote.email}
                                    </p>
                                    {selectedQuote.telephone && (
                                        <p className="text-sm">
                                            <span className="text-gray-600">Phone:</span>{' '}
                                            {selectedQuote.telephone}
                                        </p>
                                    )}
                                    <p className="text-sm">
                                        <span className="text-gray-600">Location:</span>{' '}
                                        {selectedQuote.city || 'N/A'}, {selectedQuote.zip_code || 'N/A'}
                                    </p>
                                </div>

                                {/* Service Info */}
                                <div className="bg-gray-50 p-3 rounded-lg">
                                    <h3 className="font-medium mb-2">Service Details</h3>
                                    <p className="text-sm">
                                        <span className="text-gray-600">Service Type:</span>{' '}
                                        {selectedQuote.service_type}
                                    </p>
                                    <p className="text-sm">
                                        <span className="text-gray-600">Start Date:</span>{' '}
                                        {formatDate(selectedQuote.service_start_date)}
                                    </p>
                                    <p className="text-sm">
                                        <span className="text-gray-600">Required Hours:</span>{' '}
                                        {selectedQuote.required_hours} hours
                                    </p>
                                    <p className="text-sm">
                                        <span className="text-gray-600">Guards Needed:</span>{' '}
                                        {selectedQuote.guards_needed}
                                    </p>
                                </div>

                                {/* Message */}
                                {selectedQuote.message && (
                                    <div className="bg-gray-50 p-3 rounded-lg">
                                        <h3 className="font-medium mb-2">Additional Message</h3>
                                        <p className="text-sm whitespace-pre-wrap">{selectedQuote.message}</p>
                                    </div>
                                )}

                                {/* Timestamps */}
                                <div className="text-xs text-gray-500 border-t pt-2">
                                    <p>Created: {new Date(selectedQuote.createdAt).toLocaleString()}</p>
                                    <p>Last Updated: {new Date(selectedQuote.updatedAt).toLocaleString()}</p>
                                </div>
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

            {/* Update Status Dialog */}
            <Dialog open={statusDialogOpen} onOpenChange={setStatusDialogOpen}>
                <DialogContent className="sm:max-w-[425px]">
                    <DialogHeader>
                        <DialogTitle className="text-xl font-semibold">Update Quote Status</DialogTitle>
                        <DialogDescription>
                            Change the status of this quote request
                        </DialogDescription>
                    </DialogHeader>
                    
                    {quoteToUpdate && (
                        <div className="py-4">
                            <div className="mb-4 p-3 bg-gray-50 rounded-lg">
                                <p className="text-sm text-gray-600">Quote #{quoteToUpdate.id}</p>
                                <p className="font-medium">{quoteToUpdate.first_name} {quoteToUpdate.last_name}</p>
                                <p className="text-sm text-gray-600">{quoteToUpdate.service_type}</p>
                            </div>

                            <div className="space-y-4">
                                <div className="space-y-2">
                                    <Label>Current Status</Label>
                                    <Badge className={`${getStatusBadge(quoteToUpdate.status)} flex items-center gap-1 w-fit`}>
                                        {getStatusIcon(quoteToUpdate.status)}
                                        {quoteToUpdate.status}
                                    </Badge>
                                </div>

                                <div className="space-y-2">
                                    <Label>New Status</Label>
                                    <Select value={newStatus} onValueChange={setNewStatus}>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select new status" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {STATUS_OPTIONS.map(option => {
                                                const Icon = option.icon;
                                                return (
                                                    <SelectItem key={option.value} value={option.value}>
                                                        <div className="flex items-center gap-2">
                                                            <Icon className="h-4 w-4" />
                                                            {option.label}
                                                        </div>
                                                    </SelectItem>
                                                );
                                            })}
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>
                        </div>
                    )}

                    <DialogFooter className="gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setStatusDialogOpen(false)}
                        >
                            Cancel
                        </Button>
                        <Button
                            type="button"
                            onClick={handleUpdateStatus}
                            className="bg-[#6b0016] hover:bg-[#8b001c] text-white"
                        >
                            Update Status
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Delete Confirmation Dialog */}
            <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
                <DialogContent className="sm:max-w-[425px]">
                    <DialogHeader>
                        <DialogTitle className="text-xl font-semibold text-red-600">
                            Delete Quote Request
                        </DialogTitle>
                        <DialogDescription>
                            Are you sure you want to delete this quote request?
                        </DialogDescription>
                    </DialogHeader>
                    
                    {quoteToDelete && (
                        <div className="py-4">
                            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                                <div className="flex items-start gap-3">
                                    <AlertCircle className="h-5 w-5 text-red-600 mt-0.5" />
                                    <div>
                                        <p className="font-medium">Quote #{quoteToDelete.id}</p>
                                        <p className="text-sm text-gray-600 mt-1">
                                            {quoteToDelete.first_name} {quoteToDelete.last_name}
                                        </p>
                                        <p className="text-sm text-gray-600">
                                            {quoteToDelete.service_type}
                                        </p>
                                        <p className="text-sm text-gray-600">
                                            {formatDate(quoteToDelete.service_start_date)}
                                        </p>
                                    </div>
                                </div>
                            </div>
                            <p className="text-sm text-red-600 mt-3">
                                This action cannot be undone. The quote request will be permanently deleted.
                            </p>
                        </div>
                    )}

                    <DialogFooter className="gap-2">
                        <Button variant="outline" onClick={() => setDeleteDialogOpen(false)}>
                            Cancel
                        </Button>
                        <Button variant="destructive" onClick={handleConfirmDelete}>
                            Delete Quote
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}