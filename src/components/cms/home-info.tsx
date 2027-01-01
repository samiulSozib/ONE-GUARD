// app/dashboard/page.tsx or components/HomeInfo.tsx
"use client";

import { useEffect, useState } from "react";
import { 
    IconTrendingUp, 
    IconTrendingDown,
    IconShield, 
    IconUsers, 
    IconCalendarClock, 
    IconAlertTriangle, 
    IconCoin,
    IconUserShield,
    IconBuildingCommunity,
    IconFileText,
    IconHelpCircle,
    IconStar,
    IconBriefcase,
    IconChecklist,
    IconClock,
    IconPhone,
    IconMail,
    IconMapPin,
    IconWorld,
    IconBrandFacebook,
    IconBrandTwitter,
    IconBrandLinkedin,
    IconBrandInstagram,
    IconMessage,
    IconCheck,
    IconX
} from "@tabler/icons-react";
import {
    Card,
    CardContent,
    CardFooter,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { useAppDispatch } from "@/hooks/useAppDispatch";
import { useAppSelector } from "@/hooks/useAppSelector";
import { fetchAppSettings } from "@/store/slices/appSettingsSlice";
import { fetchFAQs } from "@/store/slices/faqSlice";
import { fetchHeroSection } from "@/store/slices/heroSlice";
import { fetchQuotes } from "@/store/slices/quoteSlice";
import { fetchSections } from "@/store/slices/sectionSlice";
import { fetchTestimonials } from "@/store/slices/testimonialSlice";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";

export function HomeInfo() {
    const dispatch = useAppDispatch();

    // Fetch all data on component mount
    useEffect(() => {
        dispatch(fetchAppSettings());
        dispatch(fetchFAQs());
        dispatch(fetchHeroSection());
        dispatch(fetchQuotes());
        dispatch(fetchSections());
        dispatch(fetchTestimonials());
    }, [dispatch]);

    // Get data from Redux store
    const { settings, loading: settingsLoading } = useAppSelector((state) => state.appSettings);
    const { faqs, loading: faqsLoading } = useAppSelector((state) => state.faq);
    const { hero, loading: heroLoading } = useAppSelector((state) => state.hero);
    const { quotes, loading: quotesLoading } = useAppSelector((state) => state.quote);
    const { sections, loading: sectionsLoading } = useAppSelector((state) => state.section);
    const { testimonials, loading: testimonialsLoading } = useAppSelector((state) => state.testimonial);

    const isLoading = settingsLoading || faqsLoading || heroLoading || quotesLoading || sectionsLoading || testimonialsLoading;

    // Calculate stats
    const totalFAQs = faqs?.length || 0;
    const totalQuotes = quotes?.length || 0;
    const totalSections = sections?.length || 0;
    const totalTestimonials = testimonials?.length || 0;
    
    // Calculate quote status counts
    const pendingQuotes = quotes?.filter(q => q.status === 'pending').length || 0;
    const contactedQuotes = quotes?.filter(q => q.status === 'contacted').length || 0;
    const quotedQuotes = quotes?.filter(q => q.status === 'quoted').length || 0;
    const approvedQuotes = quotes?.filter(q => q.status === 'approved').length || 0;
    const rejectedQuotes = quotes?.filter(q => q.status === 'rejected').length || 0;
    const completedQuotes = quotes?.filter(q => q.status === 'completed').length || 0;

    // Calculate section items count
    const totalSectionItems = sections?.reduce((acc, section) => 
        acc + (section.sectionitems?.length || 0), 0) || 0;

    // Get recent quotes (last 3)
    const recentQuotes = [...(quotes || [])]
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        .slice(0, 3);

    // Get recent testimonials (last 3)
    const recentTestimonials = [...(testimonials || [])]
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        .slice(0, 3);

    // Get status badge color
    const getStatusBadge = (status: string) => {
        const colors: { [key: string]: string } = {
            pending: 'bg-yellow-100 text-yellow-800 border-yellow-200',
            contacted: 'bg-blue-100 text-blue-800 border-blue-200',
            quoted: 'bg-purple-100 text-purple-800 border-purple-200',
            approved: 'bg-green-100 text-green-800 border-green-200',
            rejected: 'bg-red-100 text-red-800 border-red-200',
            completed: 'bg-gray-100 text-gray-800 border-gray-200'
        };
        return colors[status] || 'bg-gray-100 text-gray-800';
    };

    if (isLoading) {
        return (
            <div className="space-y-6">
                {/* Stats Skeleton */}
                <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                    {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
                        <Card key={i} className="rounded-2xl">
                            <CardHeader className="pb-2">
                                <Skeleton className="h-8 w-8 rounded-lg" />
                                <Skeleton className="h-8 w-20 mt-2" />
                            </CardHeader>
                            <CardContent>
                                <Skeleton className="h-4 w-24" />
                            </CardContent>
                        </Card>
                    ))}
                </div>

                {/* Recent Activity Skeleton */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <Card className="rounded-2xl">
                        <CardHeader>
                            <Skeleton className="h-6 w-40" />
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {[1, 2, 3].map((i) => (
                                <div key={i} className="flex items-center gap-3">
                                    <Skeleton className="h-10 w-10 rounded-full" />
                                    <div className="flex-1">
                                        <Skeleton className="h-4 w-32" />
                                        <Skeleton className="h-3 w-24 mt-1" />
                                    </div>
                                </div>
                            ))}
                        </CardContent>
                    </Card>

                    <Card className="rounded-2xl">
                        <CardHeader>
                            <Skeleton className="h-6 w-40" />
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {[1, 2, 3].map((i) => (
                                <div key={i} className="flex items-center gap-3">
                                    <Skeleton className="h-10 w-10 rounded-full" />
                                    <div className="flex-1">
                                        <Skeleton className="h-4 w-32" />
                                        <Skeleton className="h-3 w-24 mt-1" />
                                    </div>
                                </div>
                            ))}
                        </CardContent>
                    </Card>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Welcome Section with Site Info */}
            <div className="bg-gradient-to-r from-[#6b0016] to-[#8b001c] rounded-2xl p-6 text-white">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold">Welcome back, Admin!</h1>
                    </div>
                    {settings && (
                        <div className="flex items-center gap-4">
                            {settings.logo && (
                                <Avatar className="h-12 w-12 rounded-lg bg-white">
                                    <AvatarImage src={settings.logo} alt={settings.site_title} />
                                    <AvatarFallback className="bg-white text-[#6b0016]">
                                        {settings.site_title?.charAt(0)}
                                    </AvatarFallback>
                                </Avatar>
                            )}
                            <div className="text-right">
                                <p className="font-semibold">{settings.site_title}</p>
                                <p className="text-sm text-white/80">{settings.email}</p>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                {/* Total Sections Card */}
                <Card className="rounded-2xl shadow-sm border-0 bg-white hover:shadow-md transition-shadow">
                    <CardHeader className="pb-2">
                        <div className="flex items-center justify-between">
                            <div className="p-2 bg-blue-50 rounded-lg">
                                <IconBriefcase className="h-5 w-5 text-blue-600" />
                            </div>
                            <Badge variant="outline" className="bg-blue-50 text-blue-600 border-blue-200">
                                {totalSections} total
                            </Badge>
                        </div>
                        <CardTitle className="text-2xl font-bold mt-3">{totalSections}</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-sm text-gray-500">Website Sections</p>
                    </CardContent>
                    <CardFooter className="pt-2 pb-3 px-6 border-t">
                        <div className="flex items-center gap-2 text-xs text-gray-500">
                            <IconChecklist className="h-3 w-3" />
                            <span>{totalSectionItems} items across sections</span>
                        </div>
                    </CardFooter>
                </Card>

                {/* Total FAQs Card */}
                <Card className="rounded-2xl shadow-sm border-0 bg-white hover:shadow-md transition-shadow">
                    <CardHeader className="pb-2">
                        <div className="flex items-center justify-between">
                            <div className="p-2 bg-purple-50 rounded-lg">
                                <IconHelpCircle className="h-5 w-5 text-purple-600" />
                            </div>
                            <Badge variant="outline" className="bg-purple-50 text-purple-600 border-purple-200">
                                {totalFAQs} FAQs
                            </Badge>
                        </div>
                        <CardTitle className="text-2xl font-bold mt-3">{totalFAQs}</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-sm text-gray-500">Frequently Asked Questions</p>
                    </CardContent>
                    <CardFooter className="pt-2 pb-3 px-6 border-t">
                        <div className="flex items-center gap-2 text-xs text-gray-500">
                            <IconFileText className="h-3 w-3" />
                            <span>Last updated: {faqs[0] ? new Date(faqs[0].updatedAt).toLocaleDateString() : 'N/A'}</span>
                        </div>
                    </CardFooter>
                </Card>

                {/* Total Testimonials Card */}
                <Card className="rounded-2xl shadow-sm border-0 bg-white hover:shadow-md transition-shadow">
                    <CardHeader className="pb-2">
                        <div className="flex items-center justify-between">
                            <div className="p-2 bg-amber-50 rounded-lg">
                                <IconStar className="h-5 w-5 text-amber-600" />
                            </div>
                            <Badge variant="outline" className="bg-amber-50 text-amber-600 border-amber-200">
                                {totalTestimonials} reviews
                            </Badge>
                        </div>
                        <CardTitle className="text-2xl font-bold mt-3">{totalTestimonials}</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-sm text-gray-500">Client Testimonials</p>
                    </CardContent>
                    <CardFooter className="pt-2 pb-3 px-6 border-t">
                        <div className="flex items-center gap-2 text-xs text-gray-500">
                            <IconUsers className="h-3 w-3" />
                            <span>Average rating: {testimonials.length > 0 
                                ? (testimonials.reduce((acc, t) => acc + t.rating, 0) / testimonials.length).toFixed(1) 
                                : 'N/A'} ⭐
                            </span>
                        </div>
                    </CardFooter>
                </Card>

                {/* Total Quotes Card */}
                <Card className="rounded-2xl shadow-sm border-0 bg-white hover:shadow-md transition-shadow">
                    <CardHeader className="pb-2">
                        <div className="flex items-center justify-between">
                            <div className="p-2 bg-green-50 rounded-lg">
                                <IconFileText className="h-5 w-5 text-green-600" />
                            </div>
                            <Badge variant="outline" className="bg-green-50 text-green-600 border-green-200">
                                {totalQuotes} total
                            </Badge>
                        </div>
                        <CardTitle className="text-2xl font-bold mt-3">{totalQuotes}</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-sm text-gray-500">Quote Requests</p>
                    </CardContent>
                    <CardFooter className="pt-2 pb-3 px-6 border-t">
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                            <Badge className="bg-yellow-100 text-yellow-800 border-0">
                                <IconClock className="h-3 w-3 mr-1" /> {pendingQuotes}
                            </Badge>
                            <Badge className="bg-blue-100 text-blue-800 border-0">
                                <IconMessage className="h-3 w-3 mr-1" /> {contactedQuotes}
                            </Badge>
                            <Badge className="bg-purple-100 text-purple-800 border-0">
                                <IconFileText className="h-3 w-3 mr-1" /> {quotedQuotes}
                            </Badge>
                            <Badge className="bg-green-100 text-green-800 border-0">
                                <IconCheck className="h-3 w-3 mr-1" /> {approvedQuotes}
                            </Badge>
                        </div>
                    </CardFooter>
                </Card>
            </div>

            {/* Hero Section Preview */}
            {hero && (
                <Card className="rounded-2xl shadow-sm border-0 bg-gradient-to-r from-gray-50 to-white">
                    <CardContent className="p-6">
                        <div className="flex items-start justify-between">
                            <div className="space-y-2">
                                <Badge variant="outline" className="bg-[#6b0016]/10 text-[#6b0016] border-[#6b0016]/20">
                                    Hero Section
                                </Badge>
                                <h2 className="text-xl font-bold">{hero.title}</h2>
                                <p className="text-gray-600">{hero.subtitle}</p>
                                <p className="text-sm text-gray-500 line-clamp-2">{hero.description}</p>
                                
                                {/* Badges */}
                                {hero.badges && hero.badges.length > 0 && (
                                    <div className="flex flex-wrap gap-2 mt-3">
                                        {hero.badges.slice(0, 3).map((badge, index) => (
                                            <Badge key={index} variant="secondary" className="bg-gray-100">
                                                {badge.text}
                                            </Badge>
                                        ))}
                                        {hero.badges.length > 3 && (
                                            <Badge variant="secondary">+{hero.badges.length - 3} more</Badge>
                                        )}
                                    </div>
                                )}
                            </div>
                            {hero.shield_image && (
                                <Avatar className="h-20 w-20 rounded-lg">
                                    <AvatarImage src={hero.shield_image} alt="Hero" />
                                    <AvatarFallback>Hero</AvatarFallback>
                                </Avatar>
                            )}
                        </div>
                    </CardContent>
                </Card>
            )}

            {/* Recent Activity Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Recent Quotes */}
                <Card className="rounded-2xl shadow-sm">
                    <CardHeader className="pb-3">
                        <div className="flex items-center justify-between">
                            <CardTitle className="text-lg flex items-center gap-2">
                                <IconFileText className="h-5 w-5 text-[#6b0016]" />
                                Recent Quote Requests
                            </CardTitle>
                            <Badge variant="outline">{recentQuotes.length} new</Badge>
                        </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {recentQuotes.length > 0 ? (
                            recentQuotes.map((quote) => (
                                <div key={quote.id} className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                                    <Avatar className="h-10 w-10">
                                        <AvatarFallback className="bg-[#6b0016] text-white">
                                            {quote.first_name?.charAt(0)}{quote.last_name?.charAt(0)}
                                        </AvatarFallback>
                                    </Avatar>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center justify-between">
                                            <p className="font-medium text-sm">
                                                {quote.first_name} {quote.last_name}
                                            </p>
                                            <Badge className={getStatusBadge(quote.status)}>
                                                {quote.status}
                                            </Badge>
                                        </div>
                                        <p className="text-xs text-gray-500 mt-1">{quote.service_type}</p>
                                        <div className="flex items-center gap-2 mt-1">
                                            <span className="text-xs text-gray-400">
                                                Guards: {quote.guards_needed}
                                            </span>
                                            <span className="text-xs text-gray-400">
                                                • {new Date(quote.createdAt).toLocaleDateString()}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="text-center py-8 text-gray-500">
                                <IconFileText className="h-8 w-8 mx-auto mb-2 text-gray-400" />
                                <p className="text-sm">No recent quotes</p>
                            </div>
                        )}
                    </CardContent>
                    <CardFooter className="pt-0">
                        <div className="w-full grid grid-cols-3 gap-1 text-xs">
                            <Badge className="bg-yellow-100 text-yellow-800 border-0 justify-center">
                                Pending: {pendingQuotes}
                            </Badge>
                            <Badge className="bg-blue-100 text-blue-800 border-0 justify-center">
                                Contacted: {contactedQuotes}
                            </Badge>
                            <Badge className="bg-green-100 text-green-800 border-0 justify-center">
                                Approved: {approvedQuotes}
                            </Badge>
                        </div>
                    </CardFooter>
                </Card>

                {/* Recent Testimonials */}
                <Card className="rounded-2xl shadow-sm">
                    <CardHeader className="pb-3">
                        <div className="flex items-center justify-between">
                            <CardTitle className="text-lg flex items-center gap-2">
                                <IconStar className="h-5 w-5 text-[#6b0016]" />
                                Recent Testimonials
                            </CardTitle>
                            <Badge variant="outline">{recentTestimonials.length} new</Badge>
                        </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {recentTestimonials.length > 0 ? (
                            recentTestimonials.map((testimonial) => (
                                <div key={testimonial.id} className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                                    <Avatar className="h-10 w-10">
                                        {testimonial.image ? (
                                            <AvatarImage src={testimonial.image} alt={testimonial.name} />
                                        ) : (
                                            <AvatarFallback className="bg-[#6b0016] text-white">
                                                {testimonial.name?.charAt(0)}
                                            </AvatarFallback>
                                        )}
                                    </Avatar>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center justify-between">
                                            <p className="font-medium text-sm">{testimonial.name}</p>
                                            <div className="flex items-center gap-1">
                                                {[1, 2, 3, 4, 5].map((star) => (
                                                    <IconStar
                                                        key={star}
                                                        size={12}
                                                        className={star <= testimonial.rating ? "fill-yellow-400 text-yellow-400" : "text-gray-300"}
                                                    />
                                                ))}
                                            </div>
                                        </div>
                                        <p className="text-xs text-gray-500">{testimonial.role} at {testimonial.company}</p>
                                        <p className="text-xs text-gray-600 mt-1 line-clamp-2">{testimonial.content}</p>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="text-center py-8 text-gray-500">
                                <IconStar className="h-8 w-8 mx-auto mb-2 text-gray-400" />
                                <p className="text-sm">No recent testimonials</p>
                            </div>
                        )}
                    </CardContent>
                    <CardFooter className="pt-0">
                        <Badge variant="outline" className="w-full justify-center py-2">
                            Average Rating: {testimonials.length > 0 
                                ? (testimonials.reduce((acc, t) => acc + t.rating, 0) / testimonials.length).toFixed(1) 
                                : '0'} / 5
                        </Badge>
                    </CardFooter>
                </Card>
            </div>

            {/* Quote Status Summary */}
            <Card className="rounded-2xl shadow-sm">
                <CardHeader className="pb-3">
                    <CardTitle className="text-lg">Quote Status Overview</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
                        <div className="text-center p-3 bg-yellow-50 rounded-lg">
                            <Badge className="bg-yellow-100 text-yellow-800 border-0 mb-1">Pending</Badge>
                            <p className="text-xl font-bold">{pendingQuotes}</p>
                        </div>
                        <div className="text-center p-3 bg-blue-50 rounded-lg">
                            <Badge className="bg-blue-100 text-blue-800 border-0 mb-1">Contacted</Badge>
                            <p className="text-xl font-bold">{contactedQuotes}</p>
                        </div>
                        <div className="text-center p-3 bg-purple-50 rounded-lg">
                            <Badge className="bg-purple-100 text-purple-800 border-0 mb-1">Quoted</Badge>
                            <p className="text-xl font-bold">{quotedQuotes}</p>
                        </div>
                        <div className="text-center p-3 bg-green-50 rounded-lg">
                            <Badge className="bg-green-100 text-green-800 border-0 mb-1">Approved</Badge>
                            <p className="text-xl font-bold">{approvedQuotes}</p>
                        </div>
                        <div className="text-center p-3 bg-red-50 rounded-lg">
                            <Badge className="bg-red-100 text-red-800 border-0 mb-1">Rejected</Badge>
                            <p className="text-xl font-bold">{rejectedQuotes}</p>
                        </div>
                        <div className="text-center p-3 bg-gray-50 rounded-lg">
                            <Badge className="bg-gray-100 text-gray-800 border-0 mb-1">Completed</Badge>
                            <p className="text-xl font-bold">{completedQuotes}</p>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Quick Stats Row */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <Card className="rounded-xl shadow-sm bg-gradient-to-br from-blue-50 to-white">
                    <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-xs text-gray-500">Website Sections</p>
                                <p className="text-xl font-bold mt-1">{totalSections}</p>
                            </div>
                            <div className="p-2 bg-blue-100 rounded-lg">
                                <IconBriefcase className="h-4 w-4 text-blue-600" />
                            </div>
                        </div>
                        <div className="mt-2 text-xs text-gray-500">
                            {totalSectionItems} total items
                        </div>
                    </CardContent>
                </Card>

                <Card className="rounded-xl shadow-sm bg-gradient-to-br from-purple-50 to-white">
                    <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-xs text-gray-500">FAQs</p>
                                <p className="text-xl font-bold mt-1">{totalFAQs}</p>
                            </div>
                            <div className="p-2 bg-purple-100 rounded-lg">
                                <IconHelpCircle className="h-4 w-4 text-purple-600" />
                            </div>
                        </div>
                        <div className="mt-2 text-xs text-gray-500">
                            Last updated: {faqs[0] ? new Date(faqs[0].updatedAt).toLocaleDateString() : 'N/A'}
                        </div>
                    </CardContent>
                </Card>

                <Card className="rounded-xl shadow-sm bg-gradient-to-br from-amber-50 to-white">
                    <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-xs text-gray-500">Testimonials</p>
                                <p className="text-xl font-bold mt-1">{totalTestimonials}</p>
                            </div>
                            <div className="p-2 bg-amber-100 rounded-lg">
                                <IconStar className="h-4 w-4 text-amber-600" />
                            </div>
                        </div>
                        <div className="mt-2 text-xs text-gray-500">
                            Avg rating: {testimonials.length > 0 
                                ? (testimonials.reduce((acc, t) => acc + t.rating, 0) / testimonials.length).toFixed(1) 
                                : '0'} ⭐
                        </div>
                    </CardContent>
                </Card>

                <Card className="rounded-xl shadow-sm bg-gradient-to-br from-green-50 to-white">
                    <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-xs text-gray-500">Quote Requests</p>
                                <p className="text-xl font-bold mt-1">{totalQuotes}</p>
                            </div>
                            <div className="p-2 bg-green-100 rounded-lg">
                                <IconFileText className="h-4 w-4 text-green-600" />
                            </div>
                        </div>
                        <div className="mt-2 text-xs text-gray-500">
                            {pendingQuotes} pending, {completedQuotes} completed
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Contact Info */}
            {settings && (
                <Card className="rounded-2xl shadow-sm">
                    <CardHeader className="pb-3">
                        <CardTitle className="text-lg">Contact Information</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                            {settings.phone && (
                                <div className="flex items-center gap-2 text-sm">
                                    <IconPhone className="h-4 w-4 text-gray-400" />
                                    <span>{settings.phone}</span>
                                </div>
                            )}
                            {settings.email && (
                                <div className="flex items-center gap-2 text-sm">
                                    <IconMail className="h-4 w-4 text-gray-400" />
                                    <span>{settings.email}</span>
                                </div>
                            )}
                            {settings.address && (
                                <div className="flex items-center gap-2 text-sm">
                                    <IconMapPin className="h-4 w-4 text-gray-400" />
                                    <span className="truncate">{settings.address}</span>
                                </div>
                            )}
                            <div className="flex items-center gap-3">
                                {settings.facebook && (
                                    <a href={settings.facebook} target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-blue-600">
                                        <IconBrandFacebook className="h-4 w-4" />
                                    </a>
                                )}
                                {settings.twitter && (
                                    <a href={settings.twitter} target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-blue-400">
                                        <IconBrandTwitter className="h-4 w-4" />
                                    </a>
                                )}
                                {settings.linkedin && (
                                    <a href={settings.linkedin} target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-blue-700">
                                        <IconBrandLinkedin className="h-4 w-4" />
                                    </a>
                                )}
                                {settings.instagram && (
                                    <a href={settings.instagram} target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-pink-600">
                                        <IconBrandInstagram className="h-4 w-4" />
                                    </a>
                                )}
                            </div>
                        </div>
                    </CardContent>
                    <CardFooter className="border-t pt-4">
                        <p className="text-xs text-gray-400">{settings.copyright_text}</p>
                    </CardFooter>
                </Card>
            )}
        </div>
    );
}