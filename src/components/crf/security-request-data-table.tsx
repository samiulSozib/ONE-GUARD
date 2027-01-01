// components/security-requests/security-request-data-table.tsx

"use client";

import { SecurityRequest, SendInvoicePayload, SendQuotationPayload } from "@/app/types/securityRequest.type";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardTitle,
} from "@/components/ui/card";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { useAppDispatch } from "@/hooks/useAppDispatch";
import { useAppSelector } from "@/hooks/useAppSelector";
import SweetAlertService from "@/lib/sweetAlert";
import {
    deleteSecurityRequest,
    fetchSecurityRequests,
    updateSecurityRequestStatus,
    sendQuotation,
    sendInvoice,

} from "@/store/slices/securityRequestSlice";
import {
    AlertCircle,
    Ban,
    Building2,
    Calendar,
    CalendarDays,
    CheckCircle,
    CheckSquare,
    Clock,
    CreditCard,
    DollarSign,
    Download,
    EllipsisVertical,
    Eye,
    FileText,
    FileSpreadsheet,
    Mail,
    MapPin,
    RefreshCw,
    Shield,
    Trash2,
    Users,
    X,
    XCircle,
    Plus,
    Trash,
    Send
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Avatar, AvatarFallback } from "../ui/avatar";
import { Badge } from "../ui/badge";
import { Label } from "../ui/label";
import { Input } from "../ui/input";
import { Textarea } from "../ui/textarea";
import {
    Table as UITable,
    TableBody as UITableBody,
    TableCell as UITableCell,
    TableHead as UITableHead,
    TableHeader as UITableHeader,
    TableRow as UITableRow,
} from "@/components/ui/table";

// Status options based on the enum
const STATUS_OPTIONS = [
    { value: 'pending', label: 'Pending', icon: Clock, color: 'yellow' },
    { value: 'reviewing', label: 'Reviewing', icon: Eye, color: 'purple' },
    { value: 'proposal-accepted', label: 'Proposal Accepted', icon: Eye, color: 'purple' },
    { value: 'approved', label: 'Approved', icon: CheckCircle, color: 'green' },
    { value: 'rejected', label: 'Rejected', icon: XCircle, color: 'red' },
    { value: 'completed', label: 'Completed', icon: CheckSquare, color: 'blue' },
    { value: 'cancelled', label: 'Cancelled', icon: Ban, color: 'gray' }
];

// Service type for quotation/invoice
interface ServiceItem {
    id: string;
    service_name: string;
    quantity: number;
    schedule: string;
    hours_per_week: number;
    rate: number;
}

export function SecurityRequestDataTable() {
    const dispatch = useAppDispatch();
    const detailsRef = useRef<HTMLDivElement>(null);

    // Get security requests from Redux store
    const { securityRequests = [], count = 0, loading = false, error = null, quotationSending = false, invoiceSending = false } = useAppSelector((state) => state.securityRequests || {});

    // Dialog states
    const [viewDialogOpen, setViewDialogOpen] = useState(false);
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [statusDialogOpen, setStatusDialogOpen] = useState(false);
    const [quotationDialogOpen, setQuotationDialogOpen] = useState(false);
    const [invoiceDialogOpen, setInvoiceDialogOpen] = useState(false);

    // Selected request states
    const [selectedRequest, setSelectedRequest] = useState<SecurityRequest | null>(null);
    const [requestToDelete, setRequestToDelete] = useState<SecurityRequest | null>(null);
    const [requestToUpdate, setRequestToUpdate] = useState<SecurityRequest | null>(null);
    const [requestForQuotation, setRequestForQuotation] = useState<SecurityRequest | null>(null);
    const [requestForInvoice, setRequestForInvoice] = useState<SecurityRequest | null>(null);

    // Filter states
    const [statusFilter, setStatusFilter] = useState<string>("all");
    const [newStatus, setNewStatus] = useState<string>("");

    // Quotation form states
    const [quotationServices, setQuotationServices] = useState<ServiceItem[]>([
        { id: '1', service_name: 'Armed Security Officer', quantity: 1, schedule: 'Mon-Thu, 5:00 PM – 8:00 AM', hours_per_week: 40, rate: 55 },
        { id: '2', service_name: 'Unarmed Security Officer', quantity: 2, schedule: 'Mon-Thu, 5:00 PM – 8:00 AM', hours_per_week: 40, rate: 29 }
    ]);
    const [quotationRecommendedSolution, setQuotationRecommendedSolution] = useState(
        `Based on the information provided in your SSRF, OneGuard will provide the requested security coverage in accordance with the service schedule and operational requirements outlined below.

Where applicable, a OneGuard Site Security Manager may conduct an on-site assessment prior to the start of service to review the facility, identify areas of concern, and receive additional instructions from the client.

Following the assessment, relevant operational instructions and security requirements may be incorporated into a Site Security Plan for the assigned security personnel.`
    );
    const [quotationTaxPercentage, setQuotationTaxPercentage] = useState(8.5);
    const [quotationServiceFeePercentage, setQuotationServiceFeePercentage] = useState(5);

    // Invoice form states
    const [invoiceServices, setInvoiceServices] = useState<ServiceItem[]>([
        { id: '1', service_name: 'Armed Security Officer', quantity: 1, schedule: 'Mon-Thu, 5:00 PM – 8:00 AM', hours_per_week: 40, rate: 55 },
        { id: '2', service_name: 'Unarmed Security Officer', quantity: 2, schedule: 'Mon-Thu, 5:00 PM – 8:00 AM', hours_per_week: 40, rate: 29 }
    ]);
    const [invoiceTaxPercentage, setInvoiceTaxPercentage] = useState(8.5);
    const [invoiceDueDays, setInvoiceDueDays] = useState(30);
    const [invoiceNotes, setInvoiceNotes] = useState('');

    // Formatting functions for text
    const applyFormatting = (type: 'bold' | 'italic' | 'underline') => {
        const textarea = document.getElementById('quotation-solution') as HTMLTextAreaElement;
        if (!textarea) return;

        const start = textarea.selectionStart;
        const end = textarea.selectionEnd;
        const text = textarea.value;
        const selectedText = text.substring(start, end);

        if (selectedText.length === 0) {
            SweetAlertService.warning('No Text Selected', 'Please select some text to format.');
            return;
        }

        let prefix = '';
        let suffix = '';

        if (type === 'bold') {
            prefix = '**';
            suffix = '**';
        } else if (type === 'italic') {
            prefix = '*';
            suffix = '*';
        } else if (type === 'underline') {
            prefix = '__';
            suffix = '__';
        }

        // Check if already formatted
        const beforeChar = text[start - 1] || '';
        const afterChar = text[end] || '';
        const isAlreadyFormatted =
            (beforeChar === prefix[0] && afterChar === suffix[0]) ||
            (text.substring(start - prefix.length, start) === prefix &&
                text.substring(end, end + suffix.length) === suffix);

        let newText = '';
        let newStart = start;
        let newEnd = end;

        if (isAlreadyFormatted) {
            // Remove formatting
            const newStartPos = start - prefix.length;
            const newEndPos = end + suffix.length;
            const before = text.substring(0, newStartPos);
            const after = text.substring(newEndPos);
            const cleanText = text.substring(newStartPos + prefix.length, newEndPos - suffix.length);
            newText = before + cleanText + after;
            newStart = newStartPos;
            newEnd = newStartPos + cleanText.length;
        } else {
            // Add formatting
            const before = text.substring(0, start);
            const after = text.substring(end);
            newText = before + prefix + selectedText + suffix + after;
            newStart = start + prefix.length;
            newEnd = end + prefix.length;
        }

        textarea.value = newText;
        textarea.focus();
        textarea.selectionStart = newStart;
        textarea.selectionEnd = newEnd;
        setQuotationRecommendedSolution(newText);
    };

    // Keyboard shortcuts
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            const textarea = document.getElementById('quotation-solution') as HTMLTextAreaElement;
            if (document.activeElement !== textarea) return;

            if (e.ctrlKey || e.metaKey) {
                if (e.key === 'b') {
                    e.preventDefault();
                    applyFormatting('bold');
                } else if (e.key === 'i') {
                    e.preventDefault();
                    applyFormatting('italic');
                } else if (e.key === 'u') {
                    e.preventDefault();
                    applyFormatting('underline');
                }
            }
        };

        document.addEventListener('keydown', handleKeyDown);
        return () => document.removeEventListener('keydown', handleKeyDown);
    }, []);

    // Fetch security requests on component mount
    useEffect(() => {
        dispatch(fetchSecurityRequests());
    }, [dispatch]);

    // Filter requests based on status
    const filteredRequests = Array.isArray(securityRequests)
        ? securityRequests.filter((request: SecurityRequest) => {
            if (statusFilter === "all") return true;
            return request.status === statusFilter;
        })
        : [];

    const viewDetails = (e: React.MouseEvent, request: SecurityRequest) => {
        e.stopPropagation();
        setSelectedRequest(request);
        setViewDialogOpen(true);
    };

    const handleStatusClick = (e: React.MouseEvent, request: SecurityRequest) => {
        e.stopPropagation();
        setRequestToUpdate(request);
        setNewStatus(request.status);
        setStatusDialogOpen(true);
    };

    const handleDeleteClick = (e: React.MouseEvent, request: SecurityRequest) => {
        e.stopPropagation();
        setRequestToDelete(request);
        setDeleteDialogOpen(true);
    };

    const handleQuotationClick = (e: React.MouseEvent, request: SecurityRequest) => {
        e.stopPropagation();
        setRequestForQuotation(request);
        // Pre-fill services from request if available
        if (request.requested_services && request.requested_services.length > 0) {
            const services = request.requested_services.map((service, index) => ({
                id: String(index + 1),
                service_name: service,
                quantity: 1,
                schedule: request.days_needed?.join(', ') || 'As needed',
                hours_per_week: 40,
                rate: index === 0 ? 55 : 29
            }));
            setQuotationServices(services);
        }
        setQuotationDialogOpen(true);
    };

    const handleInvoiceClick = (e: React.MouseEvent, request: SecurityRequest) => {
        e.stopPropagation();
        setRequestForInvoice(request);
        // Pre-fill services from request if available
        if (request.requested_services && request.requested_services.length > 0) {
            const services = request.requested_services.map((service, index) => ({
                id: String(index + 1),
                service_name: service,
                quantity: 1,
                schedule: request.days_needed?.join(', ') || 'As needed',
                hours_per_week: 40,
                rate: index === 0 ? 55 : 29
            }));
            setInvoiceServices(services);
        }
        setInvoiceDialogOpen(true);
    };

    const handleUpdateStatus = async () => {
        if (requestToUpdate && newStatus && newStatus !== requestToUpdate.status) {
            try {
                await dispatch(updateSecurityRequestStatus({
                    id: requestToUpdate.id,
                    status: newStatus as SecurityRequest['status']
                })).unwrap();

                SweetAlertService.success(
                    'Status Updated',
                    `Security request status has been updated to ${newStatus}.`,
                    {
                        timer: 1500,
                        showConfirmButton: false,
                    }
                );

                setStatusDialogOpen(false);
                setRequestToUpdate(null);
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
        if (requestToDelete) {
            try {
                await dispatch(deleteSecurityRequest(requestToDelete.id)).unwrap();

                SweetAlertService.success(
                    'Request Deleted',
                    `Security request #${requestToDelete.id} has been deleted successfully.`,
                    {
                        timer: 1500,
                        showConfirmButton: false,
                    }
                );

                setDeleteDialogOpen(false);
                setRequestToDelete(null);
            } catch (error) {
                SweetAlertService.error(
                    'Delete Failed',
                    'There was an error deleting the security request. Please try again.'
                );
            }
        }
    };

    const refreshData = () => {
        dispatch(fetchSecurityRequests());
    };

    // Handle Send Quotation
    const handleSendQuotation = async () => {
        if (!requestForQuotation) return;

        // Validate services
        const invalidServices = quotationServices.some(s => !s.service_name || s.quantity < 1 || s.rate < 0);
        if (invalidServices) {
            SweetAlertService.error('Validation Error', 'Please fill in all service fields correctly.');
            return;
        }

        if (!quotationRecommendedSolution.trim()) {
            SweetAlertService.error('Validation Error', 'Please provide a recommended solution.');
            return;
        }

        try {
            const payload: SendQuotationPayload = {
                id: requestForQuotation.id,
                services: quotationServices.map(s => ({
                    service_name: s.service_name,
                    quantity: s.quantity,
                    schedule: s.schedule,
                    hours_per_week: s.hours_per_week
                })),
                hourly_rates: quotationServices.map(s => s.rate),
                recommended_solution: quotationRecommendedSolution,
                tax_percentage: quotationTaxPercentage,
                service_fee_percentage: quotationServiceFeePercentage
            };

            const result = await dispatch(sendQuotation(payload)).unwrap();

            SweetAlertService.success(
                'Quotation Sent',
                `Quotation #${result.data.quotation_number} has been sent to ${result.data.sent_to}`,
                { timer: 3000 }
            );

            setQuotationDialogOpen(false);
            setRequestForQuotation(null);
            resetQuotationForm();

        } catch (error) {
            SweetAlertService.error(
                'Failed to Send Quotation',
                typeof error === 'string' ? error : 'There was an error sending the quotation. Please try again.'
            );
        }
    };

    // Handle Send Invoice
    const handleSendInvoice = async () => {
        if (!requestForInvoice) return;

        // Validate services
        const invalidServices = invoiceServices.some(s => !s.service_name || s.quantity < 1 || s.rate < 0);
        if (invalidServices) {
            SweetAlertService.error('Validation Error', 'Please fill in all service fields correctly.');
            return;
        }

        try {
            const payload: SendInvoicePayload = {
                id: requestForInvoice.id,
                services: invoiceServices.map(s => ({
                    service_name: s.service_name,
                    quantity: s.quantity,
                    schedule: s.schedule,
                    hours_per_week: s.hours_per_week
                })),
                hourly_rates: invoiceServices.map(s => s.rate),
                tax_percentage: invoiceTaxPercentage,
                due_in_days: invoiceDueDays,
                notes: invoiceNotes
            };

            const result = await dispatch(sendInvoice(payload)).unwrap();

            SweetAlertService.success(
                'Invoice Sent',
                `Invoice #${result.data.invoice_number} has been sent to ${result.data.sent_to}`,
                { timer: 3000 }
            );

            setInvoiceDialogOpen(false);
            setRequestForInvoice(null);
            resetInvoiceForm();

        } catch (error) {
            SweetAlertService.error(
                'Failed to Send Invoice',
                typeof error === 'string' ? error : 'There was an error sending the invoice. Please try again.'
            );
        }
    };

    // Reset forms
    const resetQuotationForm = () => {
        setQuotationServices([
            { id: '1', service_name: 'Armed Security Officer', quantity: 1, schedule: 'Mon-Thu, 5:00 PM – 8:00 AM', hours_per_week: 40, rate: 55 },
            { id: '2', service_name: 'Unarmed Security Officer', quantity: 2, schedule: 'Mon-Thu, 5:00 PM – 8:00 AM', hours_per_week: 40, rate: 29 }
        ]);
        setQuotationRecommendedSolution(
            `Based on the information provided in your SSRF, OneGuard will provide the requested security coverage in accordance with the service schedule and operational requirements outlined below.

Where applicable, a OneGuard Site Security Manager may conduct an on-site assessment prior to the start of service to review the facility, identify areas of concern, and receive additional instructions from the client.

Following the assessment, relevant operational instructions and security requirements may be incorporated into a Site Security Plan for the assigned security personnel.`
        );
        setQuotationTaxPercentage(8.5);
        setQuotationServiceFeePercentage(5);
    };

    const resetInvoiceForm = () => {
        setInvoiceServices([
            { id: '1', service_name: 'Armed Security Officer', quantity: 1, schedule: 'Mon-Thu, 5:00 PM – 8:00 AM', hours_per_week: 40, rate: 55 },
            { id: '2', service_name: 'Unarmed Security Officer', quantity: 2, schedule: 'Mon-Thu, 5:00 PM – 8:00 AM', hours_per_week: 40, rate: 29 }
        ]);
        setInvoiceTaxPercentage(8.5);
        setInvoiceDueDays(30);
        setInvoiceNotes('');
    };

    // Add/Remove service rows for quotation
    const addQuotationService = () => {
        setQuotationServices([
            ...quotationServices,
            { id: String(Date.now()), service_name: '', quantity: 1, schedule: '', hours_per_week: 40, rate: 0 }
        ]);
    };

    const removeQuotationService = (id: string) => {
        if (quotationServices.length <= 1) {
            SweetAlertService.warning('Cannot Remove', 'You need at least one service.');
            return;
        }
        setQuotationServices(quotationServices.filter(s => s.id !== id));
    };

    const updateQuotationService = (id: string, field: keyof ServiceItem, value: string | number) => {
        setQuotationServices(quotationServices.map(s =>
            s.id === id ? { ...s, [field]: value } : s
        ));
    };

    // Add/Remove service rows for invoice
    const addInvoiceService = () => {
        setInvoiceServices([
            ...invoiceServices,
            { id: String(Date.now()), service_name: '', quantity: 1, schedule: '', hours_per_week: 40, rate: 0 }
        ]);
    };

    const removeInvoiceService = (id: string) => {
        if (invoiceServices.length <= 1) {
            SweetAlertService.warning('Cannot Remove', 'You need at least one service.');
            return;
        }
        setInvoiceServices(invoiceServices.filter(s => s.id !== id));
    };

    const updateInvoiceService = (id: string, field: keyof ServiceItem, value: string | number) => {
        setInvoiceServices(invoiceServices.map(s =>
            s.id === id ? { ...s, [field]: value } : s
        ));
    };

    // Calculate totals for quotation
    const calculateQuotationTotal = () => {
        const subtotal = quotationServices.reduce((sum, s) => sum + (s.quantity * s.rate * s.hours_per_week), 0);
        const serviceFee = (subtotal * quotationServiceFeePercentage) / 100;
        const tax = (subtotal * quotationTaxPercentage) / 100;
        return { subtotal, serviceFee, tax, total: subtotal + serviceFee + tax };
    };

    // Calculate totals for invoice
    const calculateInvoiceTotal = () => {
        const subtotal = invoiceServices.reduce((sum, s) => sum + (s.quantity * s.rate * s.hours_per_week), 0);
        const tax = (subtotal * invoiceTaxPercentage) / 100;
        return { subtotal, tax, total: subtotal + tax };
    };

    // Download PDF - Exact replica of View Details dialog
    const downloadPDF = () => {
        if (!detailsRef.current || !selectedRequest) return;

        const printWindow = window.open('', '_blank');
        if (!printWindow) {
            SweetAlertService.error('Popup Blocked', 'Please allow popups to generate PDF');
            return;
        }

        const content = detailsRef.current.cloneNode(true) as HTMLElement;

        const styles = document.querySelectorAll('style, link[rel="stylesheet"]');
        let stylesHTML = '';
        styles.forEach(style => {
            if (style.tagName === 'STYLE') {
                stylesHTML += style.outerHTML;
            } else if (style.tagName === 'LINK') {
                const link = style as HTMLLinkElement;
                if (link.href && !link.href.includes('fonts.googleapis.com')) {
                    try {
                        const xhr = new XMLHttpRequest();
                        xhr.open('GET', link.href, false);
                        xhr.send();
                        if (xhr.status === 200) {
                            stylesHTML += `<style>${xhr.responseText}</style>`;
                        }
                    } catch (e) {
                        stylesHTML += link.outerHTML;
                    }
                } else {
                    stylesHTML += link.outerHTML;
                }
            }
        });

        const printStyles = `
        <style>
            * {
                print-color-adjust: exact !important;
                -webkit-print-color-adjust: exact !important;
                color-adjust: exact !important;
            }
            body {
                background: white !important;
                padding: 20px !important;
                margin: 0 !important;
                font-family: Arial, Helvetica, sans-serif !important;
            }
            .fixed, .sticky, .relative {
                position: relative !important;
            }
            .overflow-y-auto {
                overflow: visible !important;
                max-height: none !important;
            }
            .max-h-\\[90vh\\] {
                max-height: none !important;
            }
            .bg-gray-50 { background-color: #f9fafb !important; }
            .bg-white { background-color: #ffffff !important; }
            .bg-yellow-100 { background-color: #fef3c7 !important; }
            .bg-purple-100 { background-color: #f3e8ff !important; }
            .bg-green-100 { background-color: #dcfce7 !important; }
            .bg-red-100 { background-color: #fee2e2 !important; }
            .bg-blue-100 { background-color: #dbeafe !important; }
            .bg-gray-100 { background-color: #f3f4f6 !important; }
            .text-gray-600 { color: #4b5563 !important; }
            .text-gray-500 { color: #6b7280 !important; }
            .text-gray-700 { color: #374151 !important; }
            .text-red-600 { color: #dc2626 !important; }
            .border { border: 1px solid #e5e7eb !important; }
            .border-b { border-bottom: 1px solid #e5e7eb !important; }
            .border-t { border-top: 1px solid #e5e7eb !important; }
            .grid { display: grid !important; }
            .grid-cols-1 { grid-template-columns: 1fr !important; }
            .grid-cols-2 { grid-template-columns: 1fr 1fr !important; }
            .flex { display: flex !important; }
            .flex-col { flex-direction: column !important; }
            .flex-row { flex-direction: row !important; }
            .flex-wrap { flex-wrap: wrap !important; }
            .items-center { align-items: center !important; }
            .justify-between { justify-content: space-between !important; }
            .gap-1 { gap: 0.25rem !important; }
            .gap-2 { gap: 0.5rem !important; }
            .gap-3 { gap: 0.75rem !important; }
            .gap-4 { gap: 1rem !important; }
            .p-3 { padding: 0.75rem !important; }
            .p-4 { padding: 1rem !important; }
            .p-5 { padding: 1.25rem !important; }
            .px-4 { padding-left: 1rem !important; padding-right: 1rem !important; }
            .py-3 { padding-top: 0.75rem !important; padding-bottom: 0.75rem !important; }
            .py-4 { padding-top: 1rem !important; padding-bottom: 1rem !important; }
            .mb-2 { margin-bottom: 0.5rem !important; }
            .mb-3 { margin-bottom: 0.75rem !important; }
            .mb-4 { margin-bottom: 1rem !important; }
            .mt-1 { margin-top: 0.25rem !important; }
            .mt-2 { margin-top: 0.5rem !important; }
            .mt-3 { margin-top: 0.75rem !important; }
            .mt-4 { margin-top: 1rem !important; }
            .text-xs { font-size: 0.75rem !important; }
            .text-sm { font-size: 0.875rem !important; }
            .text-base { font-size: 1rem !important; }
            .text-lg { font-size: 1.125rem !important; }
            .text-xl { font-size: 1.25rem !important; }
            .font-medium { font-weight: 500 !important; }
            .font-semibold { font-weight: 600 !important; }
            .font-bold { font-weight: 700 !important; }
            .uppercase { text-transform: uppercase !important; }
            .break-words { word-break: break-word !important; }
            .rounded-lg { border-radius: 0.5rem !important; }
            .rounded-md { border-radius: 0.375rem !important; }
            .w-full { width: 100% !important; }
            .w-fit { width: fit-content !important; }
            .h-3 { height: 0.75rem !important; }
            .h-4 { height: 1rem !important; }
            .h-5 { height: 1.25rem !important; }
            .h-auto { height: auto !important; }
            .max-h-\\[100px\\] { max-height: 100px !important; }
            .max-w-full { max-width: 100% !important; }
            .object-contain { object-fit: contain !important; }
            .whitespace-pre-wrap { white-space: pre-wrap !important; }
            .no-print, button:not(.keep-button) {
                display: none !important;
            }
            .dialog-content {
                max-width: 100% !important;
                padding: 0 !important;
            }
            .page-break {
                page-break-inside: avoid !important;
            }
            @media print {
                body { padding: 10px !important; }
                .section { break-inside: avoid !important; }
                .grid-cols-2 { break-inside: avoid !important; }
            }
            @media (min-width: 768px) {
                .md\\:grid-cols-2 {
                    grid-template-columns: 1fr 1fr !important;
                }
            }
        </style>
    `;

        const cleanContent = content.cloneNode(true) as HTMLElement;
        cleanContent.querySelectorAll('button, .no-print, [role="button"], .cursor-pointer').forEach(el => {
            if (el.classList.contains('keep-button')) return;
            el.remove();
        });

        const headerTitle = cleanContent.querySelector('.sticky .flex .flex-col .dialog-title');
        if (headerTitle) {
            const headerDiv = headerTitle.closest('.sticky');
            if (headerDiv) {
                const buttons = headerDiv.querySelectorAll('button, .flex.gap-2');
                buttons.forEach(btn => btn.remove());
            }
        }
        cleanContent.querySelector('.sticky.bottom-0')?.remove();

        printWindow.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Security Request #${selectedRequest.id}</title>
            ${stylesHTML}
            ${printStyles}
            <script src="https://cdn.tailwindcss.com"><\/script>
            <style>
                .dialog-content {
                    max-width: 100% !important;
                    padding: 0 !important;
                    background: white !important;
                }
                .sticky {
                    position: relative !important;
                }
                .overflow-y-auto {
                    overflow: visible !important;
                }
                .max-h-\\[90vh\\] {
                    max-height: none !important;
                }
                .bg-\\[\\#F4F6F8\\] {
                    background-color: #F4F6F8 !important;
                }
                .bg-\\[\\#b9a58b\\] {
                    background-color: #b9a58b !important;
                }
                .pdf-header-keep {
                    display: block !important;
                }
            </style>
        </head>
        <body>
            <div class="dialog-content">
                ${cleanContent.outerHTML}
            </div>
            <div class="no-print" style="position: fixed; bottom: 20px; left: 50%; transform: translateX(-50%); display: flex; gap: 10px; background: white; padding: 10px 20px; border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.15); z-index: 9999;">
                <button onclick="window.print(); setTimeout(() => { if (window.matchMedia('print').matches) { window.close(); } }, 1000)"
                        style="padding: 8px 24px; background: #6b0016; color: white; border: none; border-radius: 5px; cursor: pointer; font-weight: 600; font-size: 14px;">
                    💾 Save as PDF
                </button>
                <button onclick="window.close()"
                        style="padding: 8px 24px; background: #6b7280; color: white; border: none; border-radius: 5px; cursor: pointer; font-weight: 600; font-size: 14px;">
                    ✕ Close
                </button>
            </div>
            <script>
                window.onload = function() {
                    setTimeout(function() {
                        window.print();
                    }, 800);
                };
            <\/script>
        </body>
        </html>
    `);
        printWindow.document.close();
    };

    // Get status badge color and icon
    const getStatusBadge = (status: string) => {
        const colors: { [key: string]: string } = {
            pending: 'bg-yellow-100 text-yellow-800 border-yellow-200',
            reviewing: 'bg-purple-100 text-purple-800 border-purple-200',

            approved: 'bg-green-100 text-green-800 border-green-200',
            rejected: 'bg-red-100 text-red-800 border-red-200',
            completed: 'bg-blue-100 text-blue-800 border-blue-200',
            cancelled: 'bg-gray-100 text-gray-800 border-gray-200'
        };
        return colors[status] || 'bg-gray-100 text-gray-800';
    };

    const getStatusIcon = (status: string) => {
        const iconClass = "h-3 w-3 mr-1";
        const option = STATUS_OPTIONS.find(opt => opt.value === status);
        if (option) {
            const Icon = option.icon;
            return <Icon className={iconClass} />;
        }
        return null;
    };

    // Format date
// AFTER (correct — handles both date-only and full ISO strings)
const formatDate = (dateString: string | null | undefined) => {
    if (!dateString) return 'N/A';

    // 1) Date-only "YYYY-MM-DD" — format the string parts directly.
    //    NEVER pass a date-only string to `new Date()` — it parses as UTC
    //    midnight and shifts by a day for users west of UTC.
    const dateOnlyMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateString);
    if (dateOnlyMatch) {
        const [, y, m, d] = dateOnlyMatch;
        const monthNames = [
            'Jan','Feb','Mar','Apr','May','Jun',
            'Jul','Aug','Sep','Oct','Nov','Dec',
        ];
        return `${monthNames[parseInt(m, 10) - 1]} ${parseInt(d, 10)}, ${y}`;
    }

    // 2) Full ISO datetime — parse normally. This is only used for
    //    createdAt / updatedAt which ARE real instants.
    try {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
        });
    } catch {
        return dateString;
    }
};

    // Get initials for avatar
    const getInitials = (name: string) => {
        if (!name) return '?';
        return name.split(' ').map(n => n.charAt(0)).join('').toUpperCase().slice(0, 2) || '?';
    };

    // Get status counts
    const getStatusCount = (status: string) => {
        return Array.isArray(securityRequests) ? securityRequests.filter(q => q.status === status).length : 0;
    };

    const hasRequests = Array.isArray(securityRequests) && securityRequests.length > 0;

    // Get facility type badge
    const getFacilityTypeBadge = (type: string | null) => {
        if (!type) return <Badge variant="outline">Not specified</Badge>;

        const colors: { [key: string]: string } = {
            'Residential': 'bg-blue-100 text-blue-800',
            'Commercial': 'bg-green-100 text-green-800',
            'Industrial': 'bg-gray-100 text-gray-800',
            'Construction Site': 'bg-orange-100 text-orange-800',
            'Event': 'bg-purple-100 text-purple-800',
            'Retail': 'bg-pink-100 text-pink-800'
        };

        return (
            <Badge className={colors[type] || 'bg-gray-100'}>
                {type}
            </Badge>
        );
    };

    return (
        <>
            <Card className="shadow-sm rounded-2xl">
                {/* Header */}
                <div className="bg-[#F4F6F8] p-5 -mt-6 rounded-t-md flex flex-col gap-4">
                    <div className="flex flex-row items-center justify-between">
                        <div className="flex items-center gap-4">
                            <CardTitle className="text-lg flex items-center gap-2 dark:text-black">
                                <Shield className="h-5 w-5" />
                                Security Requests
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
                    <div className="flex items-center gap-2 flex-wrap">
                        <div className="flex border rounded-lg p-1 bg-white flex-wrap">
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
                            <span className="ml-2">Loading security requests...</span>
                        </div>
                    )}

                    {/* Error State */}
                    {error && !loading && (
                        <div className="p-4 text-center">
                            <div className="bg-red-50 text-red-600 p-4 rounded-lg inline-block">
                                Error loading requests: {error}
                            </div>
                        </div>
                    )}

                    {/* Security Requests Table */}
                    {!loading && !error && (
                        <div className="p-3">
                            {!hasRequests ? (
                                <div className="text-center p-12 text-gray-500">
                                    <Shield className="h-12 w-12 mx-auto mb-3 text-gray-400" />
                                    <p className="text-lg font-medium">No security requests found</p>
                                    <p className="text-sm mt-1">Security requests will appear here when submitted</p>
                                </div>
                            ) : filteredRequests.length === 0 ? (
                                <div className="text-center p-12 text-gray-500">
                                    <Shield className="h-12 w-12 mx-auto mb-3 text-gray-400" />
                                    <p className="text-lg font-medium">No requests match the selected filter</p>
                                    <Button
                                        variant="link"
                                        onClick={() => setStatusFilter("all")}
                                        className="mt-2"
                                    >
                                        View all requests
                                    </Button>
                                </div>
                            ) : (
                                <>
                                    <div className="rounded-md border overflow-x-auto">
                                        <Table>
                                            <TableHeader>
                                                <TableRow>
                                                    <TableHead>ID</TableHead>
                                                    <TableHead>Client</TableHead>
                                                    <TableHead>Contact</TableHead>
                                                    <TableHead>Facility Type</TableHead>
                                                    <TableHead>Service Date</TableHead>
                                                    <TableHead>Officers</TableHead>
                                                    <TableHead>Budget</TableHead>
                                                    <TableHead>Status</TableHead>
                                                    <TableHead>Created</TableHead>
                                                    <TableHead className="w-[120px]">Actions</TableHead>
                                                </TableRow>
                                            </TableHeader>
                                            <TableBody>
                                                {filteredRequests.map((request: SecurityRequest) => (
                                                    <TableRow key={request.id} className="hover:bg-gray-50">
                                                        <TableCell className="font-medium">#{request.id}</TableCell>
                                                        <TableCell>
                                                            <div className="flex items-center gap-2">
                                                                <Avatar className="h-8 w-8">
                                                                    <AvatarFallback className="bg-[#b9a58b] text-white text-xs">
                                                                        {getInitials(request.client_name)}
                                                                    </AvatarFallback>
                                                                </Avatar>
                                                                <div>
                                                                    <div className="font-medium">
                                                                        {request.client_name}
                                                                    </div>
                                                                    <div className="text-xs text-gray-500">
                                                                        {request.primary_contact}
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </TableCell>
                                                        <TableCell>
                                                            <div className="space-y-1">
                                                                <div className="flex items-center gap-1 text-sm">
                                                                    <Mail className="h-3 w-3 text-gray-400" />
                                                                    <span className="text-xs truncate max-w-[150px]">
                                                                        {request.email || 'N/A'}
                                                                    </span>
                                                                </div>
                                                                {request.location && (
                                                                    <div className="flex items-center gap-1 text-sm">
                                                                        <MapPin className="h-3 w-3 text-gray-400" />
                                                                        <span className="text-xs">{request.location}</span>
                                                                    </div>
                                                                )}
                                                            </div>
                                                        </TableCell>
                                                        <TableCell>
                                                            {getFacilityTypeBadge(request.facility_type)}
                                                        </TableCell>
                                                        <TableCell>
                                                            <div className="flex items-center gap-1">
                                                                <Calendar className="h-3 w-3 text-gray-400" />
                                                                <span className="text-sm">
                                                                    {request.start_date ? formatDate(request.start_date) : 'TBD'}
                                                                </span>
                                                            </div>
                                                        </TableCell>
                                                        <TableCell>
                                                            <div className="flex items-center gap-1">
                                                                <Users className="h-3 w-3 text-gray-400" />
                                                                <span className="text-sm">{request.num_officers || '0'}</span>
                                                            </div>
                                                        </TableCell>
                                                        <TableCell>
                                                            <div className="flex items-center gap-1">
                                                                <DollarSign className="h-3 w-3 text-gray-400" />
                                                                <span className="text-sm">{request.budget_range || 'N/A'}</span>
                                                            </div>
                                                        </TableCell>
                                                        <TableCell>
                                                            <Badge className={`${getStatusBadge(request.status)} border flex items-center`}>
                                                                {getStatusIcon(request.status)}
                                                                {request.status}
                                                            </Badge>
                                                        </TableCell>
                                                        <TableCell>
                                                            <span className="text-sm text-gray-600">
                                                                {formatDate(request.createdAt)}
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
                                                                    <DropdownMenuItem onClick={(e) => viewDetails(e, request)}>
                                                                        <Eye className="h-4 w-4 mr-2" />
                                                                        View details
                                                                    </DropdownMenuItem>
                                                                    <DropdownMenuItem onClick={(e) => handleStatusClick(e, request)}>
                                                                        <Clock className="h-4 w-4 mr-2" />
                                                                        Update status
                                                                    </DropdownMenuItem>
                                                                    <DropdownMenuSeparator />
                                                                    <DropdownMenuItem onClick={(e) => handleQuotationClick(e, request)}>
                                                                        <FileText className="h-4 w-4 mr-2" />
                                                                        Send Quotation
                                                                    </DropdownMenuItem>
                                                                    <DropdownMenuItem onClick={(e) => handleInvoiceClick(e, request)}>
                                                                        <FileSpreadsheet className="h-4 w-4 mr-2" />
                                                                        Send Invoice
                                                                    </DropdownMenuItem>
                                                                    <DropdownMenuSeparator />
                                                                    <DropdownMenuItem
                                                                        onClick={(e) => handleDeleteClick(e, request)}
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
                                    <div className="flex items-center justify-between mt-4 px-4 flex-wrap gap-2">
                                        <div className="text-sm text-gray-700">
                                            Showing {filteredRequests.length} of {count} total requests
                                        </div>
                                        <div className="flex gap-2 flex-wrap">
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

            {/* View Security Request Details Dialog - Responsive with PDF */}
            <Dialog open={viewDialogOpen} onOpenChange={setViewDialogOpen}>
                <DialogContent className="w-[95vw] max-w-[95vw] sm:max-w-[90vw] md:max-w-[85vw] lg:max-w-4xl xl:max-w-5xl h-auto max-h-[90vh] p-0 overflow-hidden flex flex-col">
                    {/* Sticky Header */}
                    <div className="sticky top-0 bg-white z-20 px-4 sm:px-6 py-3 sm:py-4 border-b">
                        <div className="flex flex-col xs:flex-row xs:items-center xs:justify-between gap-3">
                            <DialogTitle className="text-base sm:text-lg md:text-xl font-semibold flex items-center gap-2">
                                <Shield className="h-5 w-5 flex-shrink-0" />
                                <span className="truncate">Security Request Details</span>
                            </DialogTitle>
                            <div className="flex gap-2 self-end xs:self-auto">
                                <Button
                                    onClick={downloadPDF}
                                    size="sm"
                                    className="bg-green-600 hover:bg-green-700 text-white text-xs sm:text-sm"
                                >
                                    <Download className="h-3 w-3 sm:h-4 sm:w-4 mr-1" />
                                    <span className="hidden xs:inline">Download PDF</span>
                                    <span className="xs:hidden">PDF</span>
                                </Button>
                                <Button
                                    onClick={() => setViewDialogOpen(false)}
                                    variant="outline"
                                    size="sm"
                                    className="h-8 w-8 sm:h-9 sm:w-9 p-0"
                                >
                                    <X className="h-4 w-4" />
                                </Button>
                            </div>
                        </div>
                    </div>

                    {/* Scrollable Content */}
                    <div ref={detailsRef} className="overflow-y-auto flex-1 px-3 sm:px-4 md:px-6 py-4 sm:py-6 space-y-4 sm:space-y-6">
                        {selectedRequest && (
                            <>
                                {/* Status and ID Row */}
                                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 pb-3 border-b">
                                    <Badge className={`${getStatusBadge(selectedRequest.status)} flex items-center gap-1 w-fit text-xs sm:text-sm px-2 sm:px-3 py-0.5 sm:py-1`}>
                                        {getStatusIcon(selectedRequest.status)}
                                        <span className="uppercase">{selectedRequest.status}</span>
                                    </Badge>
                                    <div className="text-xs sm:text-sm text-gray-500">
                                        Request ID: #{selectedRequest.id}
                                    </div>
                                </div>

                                {/* 2 Column Layout - Becomes 1 column on mobile */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
                                    {/* Client Information */}
                                    <div className="bg-gray-50 rounded-lg p-3 sm:p-4">
                                        <h3 className="font-semibold mb-2 sm:mb-3 flex items-center gap-2 text-sm sm:text-base">
                                            <Users className="h-4 w-4 flex-shrink-0" />
                                            Client Information
                                        </h3>
                                        <div className="space-y-2 sm:space-y-2.5">
                                            <div className="flex flex-col xs:flex-row xs:justify-between gap-1">
                                                <span className="text-gray-600 text-xs sm:text-sm min-w-[100px]">Client Name:</span>
                                                <span className="font-medium text-xs sm:text-sm break-words flex-1">{selectedRequest.client_name}</span>
                                            </div>
                                            <div className="flex flex-col xs:flex-row xs:justify-between gap-1">
                                                <span className="text-gray-600 text-xs sm:text-sm min-w-[100px]">Primary Contact:</span>
                                                <span className="text-xs sm:text-sm break-words flex-1">{selectedRequest.primary_contact}</span>
                                            </div>
                                            <div className="flex flex-col xs:flex-row xs:justify-between gap-1">
                                                <span className="text-gray-600 text-xs sm:text-sm min-w-[100px]">Title:</span>
                                                <span className="text-xs sm:text-sm break-words flex-1">{selectedRequest.title || 'N/A'}</span>
                                            </div>
                                            <div className="flex flex-col xs:flex-row xs:justify-between gap-1">
                                                <span className="text-gray-600 text-xs sm:text-sm min-w-[100px]">Phone:</span>
                                                <span className="text-xs sm:text-sm break-words flex-1">{selectedRequest.phone}</span>
                                            </div>
                                            <div className="flex flex-col xs:flex-row xs:justify-between gap-1">
                                                <span className="text-gray-600 text-xs sm:text-sm min-w-[100px]">Location:</span>
                                                <span className="text-xs sm:text-sm break-words flex-1">{selectedRequest.location}</span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Facility Information */}
                                    <div className="bg-gray-50 rounded-lg p-3 sm:p-4">
                                        <h3 className="font-semibold mb-2 sm:mb-3 flex items-center gap-2 text-sm sm:text-base">
                                            <Building2 className="h-4 w-4 flex-shrink-0" />
                                            Facility Information
                                        </h3>
                                        <div className="space-y-2 sm:space-y-2.5">
                                            <div className="flex flex-col xs:flex-row xs:justify-between gap-1">
                                                <span className="text-gray-600 text-xs sm:text-sm min-w-[100px]">Facility Name:</span>
                                                <span className="text-xs sm:text-sm break-words flex-1">{selectedRequest.facility_name || 'N/A'}</span>
                                            </div>
                                            <div className="flex flex-col xs:flex-row xs:justify-between gap-1">
                                                <span className="text-gray-600 text-xs sm:text-sm min-w-[100px]">Facility Type:</span>
                                                <span className="text-xs sm:text-sm break-words flex-1">{selectedRequest.facility_type || 'N/A'}</span>
                                            </div>
                                            <div className="flex flex-col xs:flex-row xs:justify-between gap-1">
                                                <span className="text-gray-600 text-xs sm:text-sm min-w-[100px]">Property Size:</span>
                                                <span className="text-xs sm:text-sm break-words flex-1">{selectedRequest.property_size || 'N/A'}</span>
                                            </div>
                                            <div className="flex flex-col xs:flex-row xs:justify-between gap-1">
                                                <span className="text-gray-600 text-xs sm:text-sm min-w-[100px]">Buildings:</span>
                                                <span className="text-xs sm:text-sm break-words flex-1">{selectedRequest.num_buildings || 'N/A'}</span>
                                            </div>
                                            <div className="flex flex-col gap-1">
                                                <span className="text-gray-600 text-xs sm:text-sm">Address:</span>
                                                <span className="text-xs sm:text-sm break-words">{selectedRequest.full_address || 'N/A'}</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Security Concerns */}
                                {selectedRequest.security_concerns && selectedRequest.security_concerns.length > 0 && (
                                    <div className="bg-gray-50 rounded-lg p-3 sm:p-4">
                                        <h3 className="font-semibold mb-2 sm:mb-3 flex items-center gap-2 text-sm sm:text-base">
                                            <AlertCircle className="h-4 w-4 flex-shrink-0" />
                                            Security Concerns
                                        </h3>
                                        <div className="flex flex-wrap gap-1.5 sm:gap-2 mb-2 sm:mb-3">
                                            {selectedRequest.security_concerns.map((concern: string, index: number) => (
                                                <Badge key={index} variant="outline" className="text-xs sm:text-sm">
                                                    {concern}
                                                </Badge>
                                            ))}
                                        </div>
                                        {selectedRequest.high_risk_areas && (
                                            <div className="mt-2">
                                                <span className="text-gray-600 font-medium text-xs sm:text-sm">High Risk Areas:</span>
                                                <p className="text-xs sm:text-sm mt-1 break-words">{selectedRequest.high_risk_areas}</p>
                                            </div>
                                        )}
                                    </div>
                                )}

                                {/* Requested Services */}
                                {selectedRequest.requested_services && selectedRequest.requested_services.length > 0 && (
                                    <div className="bg-gray-50 rounded-lg p-3 sm:p-4">
                                        <h3 className="font-semibold mb-2 sm:mb-3 flex items-center gap-2 text-sm sm:text-base">
                                            <Shield className="h-4 w-4 flex-shrink-0" />
                                            Requested Services
                                        </h3>
                                        <div className="flex flex-wrap gap-1.5 sm:gap-2">
                                            {selectedRequest.requested_services.map((service: string, index: number) => (
                                                <Badge key={index} variant="outline" className="text-xs sm:text-sm">
                                                    {service}
                                                </Badge>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* Schedule Details - Responsive Grid */}
                                <div className="bg-gray-50 rounded-lg p-3 sm:p-4">
                                    <h3 className="font-semibold mb-2 sm:mb-3 flex items-center gap-2 text-sm sm:text-base">
                                        <CalendarDays className="h-4 w-4 flex-shrink-0" />
                                        Schedule Details
                                    </h3>
                                    <div className="grid grid-cols-1 xs:grid-cols-2 gap-2 sm:gap-3">
                                        <div>
                                            <span className="text-gray-600 text-xs sm:text-sm">Start Date:</span>
                                            <p className="font-medium text-xs sm:text-sm break-words">{selectedRequest.start_date ? formatDate(selectedRequest.start_date) : 'N/A'}</p>
                                        </div>
                                        <div>
                                            <span className="text-gray-600 text-xs sm:text-sm">Duration:</span>
                                            <p className="text-xs sm:text-sm break-words">{selectedRequest.duration || 'N/A'}</p>
                                        </div>
                                        <div>
                                            <span className="text-gray-600 text-xs sm:text-sm">Hours of Operation:</span>
                                            <p className="text-xs sm:text-sm break-words">{selectedRequest.hours_of_operation || 'N/A'}</p>
                                        </div>
                                        <div>
                                            <span className="text-gray-600 text-xs sm:text-sm">Officers Needed:</span>
                                            <p className="text-xs sm:text-sm break-words">{selectedRequest.num_officers || 'N/A'}</p>
                                        </div>
                                        <div className="xs:col-span-2">
                                            <span className="text-gray-600 text-xs sm:text-sm">Days Needed:</span>
                                            <p className="text-xs sm:text-sm break-words">{selectedRequest.days_needed?.join(', ') || 'N/A'}</p>
                                        </div>
                                        <div className="xs:col-span-2">
                                            <span className="text-gray-600 text-xs sm:text-sm">Shift Details:</span>
                                            <p className="text-xs sm:text-sm break-words">{selectedRequest.shift_details?.join(', ') || 'N/A'}</p>
                                        </div>
                                    </div>
                                </div>

                                {/* Payment Information - Responsive Grid */}
                                <div className="bg-gray-50 rounded-lg p-3 sm:p-4">
                                    <h3 className="font-semibold mb-2 sm:mb-3 flex items-center gap-2 text-sm sm:text-base">
                                        <CreditCard className="h-4 w-4 flex-shrink-0" />
                                        Payment Information
                                    </h3>
                                    <div className="grid grid-cols-1 xs:grid-cols-2 gap-2 sm:gap-3">
                                        <div>
                                            <span className="text-gray-600 text-xs sm:text-sm">Payment Method:</span>
                                            <p className="text-xs sm:text-sm break-words">{selectedRequest.payment_method || 'N/A'}</p>
                                        </div>
                                        <div>
                                            <span className="text-gray-600 text-xs sm:text-sm">Billing Frequency:</span>
                                            <p className="text-xs sm:text-sm break-words">{selectedRequest.billing_frequency || 'N/A'}</p>
                                        </div>
                                        <div className="xs:col-span-2">
                                            <span className="text-gray-600 text-xs sm:text-sm">Budget Range:</span>
                                            <p className="font-medium text-xs sm:text-sm break-words">{selectedRequest.budget_range || 'N/A'}</p>
                                        </div>
                                    </div>
                                </div>

                                {/* Additional Notes */}
                                {selectedRequest.additional_notes && (
                                    <div className="bg-gray-50 rounded-lg p-3 sm:p-4">
                                        <h3 className="font-semibold mb-2 text-sm sm:text-base">Additional Notes</h3>
                                        <p className="text-xs sm:text-sm whitespace-pre-wrap break-words">{selectedRequest.additional_notes}</p>
                                    </div>
                                )}

                                {/* Confirmation */}
                                <div className="bg-gray-50 rounded-lg p-3 sm:p-4">
                                    <h3 className="font-semibold mb-2 sm:mb-3 text-sm sm:text-base">Confirmation</h3>
                                    <div className="grid grid-cols-1 xs:grid-cols-2 gap-2 sm:gap-3">
                                        <div>
                                            <span className="text-gray-600 text-xs sm:text-sm">Confirmed By:</span>
                                            <p className="font-medium text-xs sm:text-sm break-words">{selectedRequest.confirmation_client_name}</p>
                                        </div>
                                        <div>
                                            <span className="text-gray-600 text-xs sm:text-sm">Confirmed Date:</span>
                                            <p className="text-xs sm:text-sm break-words">{formatDate(selectedRequest.confirmation_date)}</p>
                                        </div>
                                    </div>
                                </div>

                                {/* Signature */}
                                {selectedRequest.signature && (
                                    <div className="bg-gray-50 rounded-lg p-3 sm:p-4">
                                        <h3 className="font-semibold mb-2 sm:mb-3 text-sm sm:text-base">Signature</h3>
                                        <img
                                            src={selectedRequest.signature}
                                            alt="Signature"
                                            className="border rounded max-w-full h-auto max-h-[100px] object-contain"
                                        />
                                    </div>
                                )}

                                {/* Timestamps */}
                                <div className="text-xs text-gray-500 border-t pt-3">
                                    <p>Created: {new Date(selectedRequest.createdAt).toLocaleString()}</p>
                                    <p>Last Updated: {new Date(selectedRequest.updatedAt).toLocaleString()}</p>
                                </div>
                            </>
                        )}
                    </div>

                    {/* Sticky Footer */}
                    <div className="sticky bottom-0 bg-white pt-3 pb-3 px-4 sm:px-6 border-t mt-auto">
                        <Button onClick={() => setViewDialogOpen(false)} className="w-full sm:w-auto">
                            Close
                        </Button>
                    </div>
                </DialogContent>
            </Dialog>

            {/* ============================================ */}
            {/* SEND QUOTATION DIALOG */}
            {/* ============================================ */}
            <Dialog open={quotationDialogOpen} onOpenChange={setQuotationDialogOpen}>
                <DialogContent className="w-[95vw] max-w-[95vw] sm:max-w-[90vw] md:max-w-[85vw] lg:max-w-4xl xl:max-w-5xl h-auto max-h-[90vh] p-0 overflow-hidden flex flex-col">
                    <div className="sticky top-0 bg-white z-20 px-4 sm:px-6 py-3 sm:py-4 border-b">
                        <div className="flex flex-col xs:flex-row xs:items-center xs:justify-between gap-3">
                            <DialogTitle className="text-base sm:text-lg md:text-xl font-semibold flex items-center gap-2">
                                <FileText className="h-5 w-5 flex-shrink-0 text-blue-600" />
                                <span className="truncate">Send Quotation</span>
                            </DialogTitle>
                            <Button
                                onClick={() => setQuotationDialogOpen(false)}
                                variant="outline"
                                size="sm"
                                className="h-8 w-8 sm:h-9 sm:w-9 p-0"
                            >
                                <X className="h-4 w-4" />
                            </Button>
                        </div>
                        {requestForQuotation && (
                            <p className="text-xs sm:text-sm text-gray-500 mt-1">
                                For: {requestForQuotation.client_name} • #{requestForQuotation.id}
                            </p>
                        )}
                    </div>

                    <div className="overflow-y-auto flex-1 px-3 sm:px-4 md:px-6 py-4 sm:py-6">
                        {requestForQuotation && (
                            <div className="space-y-4 sm:space-y-6">
                                {/* Services Table */}
                                <div>
                                    <div className="flex items-center justify-between mb-3">
                                        <h3 className="font-semibold text-sm sm:text-base">Services</h3>
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            onClick={addQuotationService}
                                            className="text-xs"
                                        >
                                            <Plus className="h-3 w-3 mr-1" /> Add Service
                                        </Button>
                                    </div>
                                    <div className="overflow-x-auto border rounded-lg">
                                        <UITable>
                                            <UITableHeader>
                                                <UITableRow>
                                                    <UITableHead className="min-w-[150px]">Service Name</UITableHead>
                                                    <UITableHead className="min-w-[80px] text-center">Qty</UITableHead>
                                                    <UITableHead className="min-w-[150px]">Schedule</UITableHead>
                                                    <UITableHead className="min-w-[100px] text-center">Hours/Week</UITableHead>
                                                    <UITableHead className="min-w-[100px] text-center">Rate ($/hr)</UITableHead>
                                                    <UITableHead className="w-[50px]"></UITableHead>
                                                </UITableRow>
                                            </UITableHeader>
                                            <UITableBody>
                                                {quotationServices.map((service) => (
                                                    <UITableRow key={service.id}>
                                                        <UITableCell>
                                                            <Input
                                                                value={service.service_name}
                                                                onChange={(e) => updateQuotationService(service.id, 'service_name', e.target.value)}
                                                                placeholder="e.g., Armed Security Officer"
                                                                className="h-8 text-sm"
                                                            />
                                                        </UITableCell>
                                                        <UITableCell>
                                                            <Input
                                                                type="number"
                                                                min="1"
                                                                value={service.quantity}
                                                                onChange={(e) => updateQuotationService(service.id, 'quantity', parseInt(e.target.value) || 1)}
                                                                className="h-8 text-sm text-center w-[70px] mx-auto"
                                                            />
                                                        </UITableCell>
                                                        <UITableCell>
                                                            <Input
                                                                value={service.schedule}
                                                                onChange={(e) => updateQuotationService(service.id, 'schedule', e.target.value)}
                                                                placeholder="e.g., Mon-Thu, 5PM-8AM"
                                                                className="h-8 text-sm"
                                                            />
                                                        </UITableCell>
                                                        <UITableCell>
                                                            <Input
                                                                type="number"
                                                                min="1"
                                                                value={service.hours_per_week}
                                                                onChange={(e) => updateQuotationService(service.id, 'hours_per_week', parseInt(e.target.value) || 40)}
                                                                className="h-8 text-sm text-center w-[80px] mx-auto"
                                                            />
                                                        </UITableCell>
                                                        <UITableCell>
                                                            <Input
                                                                type="number"
                                                                min="0"
                                                                step="0.01"
                                                                value={service.rate}
                                                                onChange={(e) => updateQuotationService(service.id, 'rate', parseFloat(e.target.value) || 0)}
                                                                className="h-8 text-sm text-center w-[90px] mx-auto"
                                                            />
                                                        </UITableCell>
                                                        <UITableCell>
                                                            <Button
                                                                type="button"
                                                                variant="ghost"
                                                                size="sm"
                                                                onClick={() => removeQuotationService(service.id)}
                                                                className="h-8 w-8 p-0 text-red-500 hover:text-red-700"
                                                            >
                                                                <Trash className="h-4 w-4" />
                                                            </Button>
                                                        </UITableCell>
                                                    </UITableRow>
                                                ))}
                                            </UITableBody>
                                        </UITable>
                                    </div>
                                </div>

                                {/* Pricing Summary */}
                                <div className="bg-gray-50 rounded-lg p-3 sm:p-4">
                                    <h3 className="font-semibold text-sm sm:text-base mb-2">Pricing Summary</h3>
                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                        <div>
                                            <Label className="text-xs">Subtotal</Label>
                                            <p className="text-lg font-bold text-gray-900">
                                                ${calculateQuotationTotal().subtotal.toFixed(2)}
                                            </p>
                                        </div>
                                        <div>
                                            <Label className="text-xs">Service Fee ({quotationServiceFeePercentage}%)</Label>
                                            <p className="text-lg font-bold text-gray-900">
                                                ${calculateQuotationTotal().serviceFee.toFixed(2)}
                                            </p>
                                        </div>
                                        <div>
                                            <Label className="text-xs">Tax ({quotationTaxPercentage}%)</Label>
                                            <p className="text-lg font-bold text-gray-900">
                                                ${calculateQuotationTotal().tax.toFixed(2)}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="mt-3 pt-3 border-t">
                                        <div className="flex justify-between items-center">
                                            <Label className="text-sm font-semibold">Total Amount</Label>
                                            <p className="text-xl font-bold text-[#6b0016]">
                                                ${calculateQuotationTotal().total.toFixed(2)}
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                {/* Configuration */}
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    <div>
                                        <Label className="text-sm">Tax Percentage (%)</Label>
                                        <Input
                                            type="number"
                                            min="0"
                                            step="0.01"
                                            value={quotationTaxPercentage}
                                            onChange={(e) => setQuotationTaxPercentage(parseFloat(e.target.value) || 0)}
                                            className="mt-1"
                                        />
                                    </div>
                                    <div>
                                        <Label className="text-sm">Service Fee Percentage (%)</Label>
                                        <Input
                                            type="number"
                                            min="0"
                                            step="0.01"
                                            value={quotationServiceFeePercentage}
                                            onChange={(e) => setQuotationServiceFeePercentage(parseFloat(e.target.value) || 0)}
                                            className="mt-1"
                                        />
                                    </div>
                                </div>

                                {/* Recommended Solution - Without Quill */}
                                <div>
                                    <Label className="text-sm font-semibold">Service Overview</Label>
                                    <div className="flex items-center gap-1.5 mt-1.5 mb-2 flex-wrap">
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            onClick={() => applyFormatting('bold')}
                                            className="h-7 px-2 text-xs font-bold"
                                            title="Bold (Ctrl+B)"
                                        >
                                            <span className="font-bold text-sm">B</span>
                                        </Button>
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            onClick={() => applyFormatting('italic')}
                                            className="h-7 px-2 text-xs italic"
                                            title="Italic (Ctrl+I)"
                                        >
                                            <span className="italic text-sm">I</span>
                                        </Button>
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            onClick={() => applyFormatting('underline')}
                                            className="h-7 px-2 text-xs underline"
                                            title="Underline (Ctrl+U)"
                                        >
                                            <span className="underline text-sm">U</span>
                                        </Button>
                                        <span className="text-[10px] text-gray-400 ml-1">
                                            Select text and click a button to format
                                        </span>
                                    </div>
                                    <Textarea
                                        id="quotation-solution"
                                        value={quotationRecommendedSolution}
                                        onChange={(e) => setQuotationRecommendedSolution(e.target.value)}
                                        placeholder="Describe the recommended security solution based on the client's requirements..."
                                        className="mt-1 min-h-[200px] resize-none font-sans leading-relaxed"
                                        style={{ whiteSpace: 'pre-wrap' }}
                                    />
                                    <div className="flex justify-between items-center mt-1">
                                        <p className="text-xs text-gray-500">
                                            This will be included in the quotation email.
                                        </p>
                                        <p className="text-xs text-gray-400">
                                            Formatting: **bold**, *italic*, __underline__
                                        </p>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    <div className="sticky bottom-0 bg-white pt-3 pb-3 px-4 sm:px-6 border-t flex flex-col sm:flex-row gap-2 sm:justify-end">
                        <Button
                            variant="outline"
                            onClick={() => setQuotationDialogOpen(false)}
                            className="w-full sm:w-auto"
                        >
                            Cancel
                        </Button>
                        <Button
                            onClick={handleSendQuotation}
                            disabled={quotationSending}
                            className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 text-white"
                        >
                            {quotationSending ? (
                                <>
                                    <span className="animate-spin mr-2">⏳</span> Sending...
                                </>
                            ) : (
                                <>
                                    <Send className="h-4 w-4 mr-2" /> Send Quotation
                                </>
                            )}
                        </Button>
                    </div>
                </DialogContent>
            </Dialog>

            {/* ============================================ */}
            {/* SEND INVOICE DIALOG */}
            {/* ============================================ */}
            <Dialog open={invoiceDialogOpen} onOpenChange={setInvoiceDialogOpen}>
                <DialogContent className="w-[95vw] max-w-[95vw] sm:max-w-[90vw] md:max-w-[85vw] lg:max-w-4xl xl:max-w-5xl h-auto max-h-[90vh] p-0 overflow-hidden flex flex-col">
                    <div className="sticky top-0 bg-white z-20 px-4 sm:px-6 py-3 sm:py-4 border-b">
                        <div className="flex flex-col xs:flex-row xs:items-center xs:justify-between gap-3">
                            <DialogTitle className="text-base sm:text-lg md:text-xl font-semibold flex items-center gap-2">
                                <FileSpreadsheet className="h-5 w-5 flex-shrink-0 text-green-600" />
                                <span className="truncate">Send Invoice</span>
                            </DialogTitle>
                            <Button
                                onClick={() => setInvoiceDialogOpen(false)}
                                variant="outline"
                                size="sm"
                                className="h-8 w-8 sm:h-9 sm:w-9 p-0"
                            >
                                <X className="h-4 w-4" />
                            </Button>
                        </div>
                        {requestForInvoice && (
                            <p className="text-xs sm:text-sm text-gray-500 mt-1">
                                For: {requestForInvoice.client_name} • #{requestForInvoice.id}
                            </p>
                        )}
                    </div>

                    <div className="overflow-y-auto flex-1 px-3 sm:px-4 md:px-6 py-4 sm:py-6">
                        {requestForInvoice && (
                            <div className="space-y-4 sm:space-y-6">
                                {/* Services Table */}
                                <div>
                                    <div className="flex items-center justify-between mb-3">
                                        <h3 className="font-semibold text-sm sm:text-base">Invoice Items</h3>
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            onClick={addInvoiceService}
                                            className="text-xs"
                                        >
                                            <Plus className="h-3 w-3 mr-1" /> Add Item
                                        </Button>
                                    </div>
                                    <div className="overflow-x-auto border rounded-lg">
                                        <UITable>
                                            <UITableHeader>
                                                <UITableRow>
                                                    <UITableHead className="min-w-[150px]">Service Name</UITableHead>
                                                    <UITableHead className="min-w-[80px] text-center">Qty</UITableHead>
                                                    <UITableHead className="min-w-[100px] text-center">Hours/Week</UITableHead>
                                                    <UITableHead className="min-w-[100px] text-center">Rate ($/hr)</UITableHead>
                                                    <UITableHead className="min-w-[100px] text-center">Total</UITableHead>
                                                    <UITableHead className="w-[50px]"></UITableHead>
                                                </UITableRow>
                                            </UITableHeader>
                                            <UITableBody>
                                                {invoiceServices.map((service) => {
                                                    const total = service.quantity * service.rate * service.hours_per_week;
                                                    return (
                                                        <UITableRow key={service.id}>
                                                            <UITableCell>
                                                                <Input
                                                                    value={service.service_name}
                                                                    onChange={(e) => updateInvoiceService(service.id, 'service_name', e.target.value)}
                                                                    placeholder="e.g., Armed Security Officer"
                                                                    className="h-8 text-sm"
                                                                />
                                                            </UITableCell>
                                                            <UITableCell>
                                                                <Input
                                                                    type="number"
                                                                    min="1"
                                                                    value={service.quantity}
                                                                    onChange={(e) => updateInvoiceService(service.id, 'quantity', parseInt(e.target.value) || 1)}
                                                                    className="h-8 text-sm text-center w-[70px] mx-auto"
                                                                />
                                                            </UITableCell>
                                                            <UITableCell>
                                                                <Input
                                                                    type="number"
                                                                    min="1"
                                                                    value={service.hours_per_week}
                                                                    onChange={(e) => updateInvoiceService(service.id, 'hours_per_week', parseInt(e.target.value) || 40)}
                                                                    className="h-8 text-sm text-center w-[80px] mx-auto"
                                                                />
                                                            </UITableCell>
                                                            <UITableCell>
                                                                <Input
                                                                    type="number"
                                                                    min="0"
                                                                    step="0.01"
                                                                    value={service.rate}
                                                                    onChange={(e) => updateInvoiceService(service.id, 'rate', parseFloat(e.target.value) || 0)}
                                                                    className="h-8 text-sm text-center w-[90px] mx-auto"
                                                                />
                                                            </UITableCell>
                                                            <UITableCell className="text-center font-medium">
                                                                ${total.toFixed(2)}
                                                            </UITableCell>
                                                            <UITableCell>
                                                                <Button
                                                                    type="button"
                                                                    variant="ghost"
                                                                    size="sm"
                                                                    onClick={() => removeInvoiceService(service.id)}
                                                                    className="h-8 w-8 p-0 text-red-500 hover:text-red-700"
                                                                >
                                                                    <Trash className="h-4 w-4" />
                                                                </Button>
                                                            </UITableCell>
                                                        </UITableRow>
                                                    );
                                                })}
                                            </UITableBody>
                                        </UITable>
                                    </div>
                                </div>

                                {/* Pricing Summary */}
                                <div className="bg-gray-50 rounded-lg p-3 sm:p-4">
                                    <h3 className="font-semibold text-sm sm:text-base mb-2">Invoice Summary</h3>
                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                        <div>
                                            <Label className="text-xs">Subtotal</Label>
                                            <p className="text-lg font-bold text-gray-900">
                                                ${calculateInvoiceTotal().subtotal.toFixed(2)}
                                            </p>
                                        </div>
                                        <div>
                                            <Label className="text-xs">Tax ({invoiceTaxPercentage}%)</Label>
                                            <p className="text-lg font-bold text-gray-900">
                                                ${calculateInvoiceTotal().tax.toFixed(2)}
                                            </p>
                                        </div>
                                        <div>
                                            <Label className="text-xs">Due Date</Label>
                                            <p className="text-lg font-bold text-gray-900">
                                                {new Date(Date.now() + invoiceDueDays * 86400000).toLocaleDateString()}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="mt-3 pt-3 border-t">
                                        <div className="flex justify-between items-center">
                                            <Label className="text-sm font-semibold">Total Amount</Label>
                                            <p className="text-xl font-bold text-[#6b0016]">
                                                ${calculateInvoiceTotal().total.toFixed(2)}
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                {/* Configuration */}
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    <div>
                                        <Label className="text-sm">Tax Percentage (%)</Label>
                                        <Input
                                            type="number"
                                            min="0"
                                            step="0.01"
                                            value={invoiceTaxPercentage}
                                            onChange={(e) => setInvoiceTaxPercentage(parseFloat(e.target.value) || 0)}
                                            className="mt-1"
                                        />
                                    </div>
                                    <div>
                                        <Label className="text-sm">Due In (Days)</Label>
                                        <Input
                                            type="number"
                                            min="1"
                                            value={invoiceDueDays}
                                            onChange={(e) => setInvoiceDueDays(parseInt(e.target.value) || 30)}
                                            className="mt-1"
                                        />
                                    </div>
                                </div>

                                {/* Notes */}
                                <div>
                                    <Label className="text-sm font-semibold">Notes (Optional)</Label>
                                    <Textarea
                                        value={invoiceNotes}
                                        onChange={(e) => setInvoiceNotes(e.target.value)}
                                        placeholder="Add any additional notes for the client..."
                                        className="mt-1 min-h-[80px]"
                                    />
                                </div>
                            </div>
                        )}
                    </div>

                    <div className="sticky bottom-0 bg-white pt-3 pb-3 px-4 sm:px-6 border-t flex flex-col sm:flex-row gap-2 sm:justify-end">
                        <Button
                            variant="outline"
                            onClick={() => setInvoiceDialogOpen(false)}
                            className="w-full sm:w-auto"
                        >
                            Cancel
                        </Button>
                        <Button
                            onClick={handleSendInvoice}
                            disabled={invoiceSending}
                            className="w-full sm:w-auto bg-green-600 hover:bg-green-700 text-white"
                        >
                            {invoiceSending ? (
                                <>
                                    <span className="animate-spin mr-2">⏳</span> Sending...
                                </>
                            ) : (
                                <>
                                    <Send className="h-4 w-4 mr-2" /> Send Invoice
                                </>
                            )}
                        </Button>
                    </div>
                </DialogContent>
            </Dialog>

            {/* Update Status Dialog */}
            <Dialog open={statusDialogOpen} onOpenChange={setStatusDialogOpen}>
                <DialogContent className="sm:max-w-[425px]">
                    <DialogHeader>
                        <DialogTitle className="text-xl font-semibold">Update Security Request Status</DialogTitle>
                        <DialogDescription>
                            Change the status of this security request
                        </DialogDescription>
                    </DialogHeader>

                    {requestToUpdate && (
                        <div className="py-4">
                            <div className="mb-4 p-3 bg-gray-50 rounded-lg">
                                <p className="text-sm text-gray-600">Request #{requestToUpdate.id}</p>
                                <p className="font-medium">{requestToUpdate.client_name}</p>
                                <p className="text-sm text-gray-600">{requestToUpdate.facility_type || 'No facility type specified'}</p>
                            </div>

                            <div className="space-y-4">
                                <div className="space-y-2">
                                    <Label>Current Status</Label>
                                    <Badge className={`${getStatusBadge(requestToUpdate.status)} flex items-center gap-1 w-fit`}>
                                        {getStatusIcon(requestToUpdate.status)}
                                        {requestToUpdate.status}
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
                            Delete Security Request
                        </DialogTitle>
                        <DialogDescription>
                            Are you sure you want to delete this security request?
                        </DialogDescription>
                    </DialogHeader>

                    {requestToDelete && (
                        <div className="py-4">
                            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                                <div className="flex items-start gap-3">
                                    <AlertCircle className="h-5 w-5 text-red-600 mt-0.5" />
                                    <div>
                                        <p className="font-medium">Request #{requestToDelete.id}</p>
                                        <p className="text-sm text-gray-600 mt-1">
                                            {requestToDelete.client_name}
                                        </p>
                                        <p className="text-sm text-gray-600">
                                            {requestToDelete.facility_type || 'No facility type'}
                                        </p>
                                        <p className="text-sm text-gray-600">
                                            {requestToDelete.start_date ? formatDate(requestToDelete.start_date) : 'No start date'}
                                        </p>
                                    </div>
                                </div>
                            </div>
                            <p className="text-sm text-red-600 mt-3">
                                This action cannot be undone. The security request will be permanently deleted.
                            </p>
                        </div>
                    )}

                    <DialogFooter className="gap-2">
                        <Button variant="outline" onClick={() => setDeleteDialogOpen(false)}>
                            Cancel
                        </Button>
                        <Button variant="destructive" onClick={handleConfirmDelete}>
                            Delete Request
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}
