import { configureStore } from '@reduxjs/toolkit';

import settingsReducer from './slices/settingsSlice';
import authReducer from './slices/authSlice';
import clientReducer from './slices/clientSlice';
import guardReducer from './slices/guardSlice';
import contactReducer from './slices/contactSlice';
import siteReducer from './slices/siteSlice';
import siteLocationReducer from './slices/siteLocationSlice';
import dutyTimeTypesReducer from './slices/dutyTimeTypesSlice';
import dutyReducer from './slices/dutySlice';
import guardAssignmentReducer from './slices/guardAssignmentSlice';
import dutyStatusReportReducer from './slices/dutyStatusReportSlice';
import dutyAttendanceReducer from './slices/dutyAttendenceSlice';
import guardTypesReducer from './slices/guardTypeSlice';
import expenseCategoryReducer from './slices/expenseCategorySlice';
import complaintReducer from './slices/complaintSlice';
import expenseReducer from './slices/expenseSlice';
import leaveReducer from './slices/leaveSlice';
import incidentReducer from './slices/incidentSlice';
import expenseReviewReducer from './slices/expenseReviewSlice';
import clientContractReducer from './slices/clientContractSlice';
import shiftInstructionReducer from './slices/shiftInstruction';
import dashboardReducer from './slices/dashboardSlice';
import liveTrackingReducer from './slices/liveTrackingSlice';
import jobCategoriesReducer from './slices/jobCategoriesSlice';
import jobReducer from './slices/jobSlice';
import jobApplicationReducer from './slices/jobApplicationSlice';
import emailTemplateReducer from './slices/emailTemplateSlice';
import emailLogReducer from './slices/email-logSlice';
import shiftLogsReducer from './slices/shiftLogsSlice';
import companyServiceCategoryReducer from './slices/company-service-category.slice';
import companyServiceUnitTypeReducer from './slices/company-service-unit-type.slice';
import companyServiceBillingMethodReducer from './slices/company-service-billing-method.slice';
import companyServiceReducer from './slices/company-service.slice';
import companyServiceComponentReducer from './slices/company-service-component.slice';
import clientContractServiceReducer from './slices/client-contract-service.slice';
import clientContractServiceComponentReducer from './slices/client-contract-service-component.slice';
import dutyScheduleReducer from './slices/duty-schedule.slice';
import schedulingReducer from './slices/schedulingSlice';
import attendancePolicyReducer from './slices/attendancePolicy.slice';
import telegramReducer from './slices/telegramSlice';
import patrolVisitReducer from './slices/patrolVisitSlice';
import timesheetReducer from './slices/timesheetSlice';
import invoiceReducer from './slices/invoiceSlice';
import cmsSectionReducer from './slices/sectionSlice';
import cmsQuoteReducer from './slices/quoteSlice';
import cmsHeroReducer from './slices/heroSlice';
import cmsAppSettingsReducer from './slices/appSettingsSlice';
import cmsFaqReducer from './slices/faqSlice';
import cmsTestimonialReducer from './slices/testimonialSlice';
import cmsSecurityRequestReducer from './slices/securityRequestSlice';
import cmsEmploymentReducer from './slices/employmentSlice';
import cmsCrfSettingsReducer from './slices/crfSettingsSlice';
import cmsPolicyReducer from './slices/policySlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    client: clientReducer,
    guard: guardReducer,
    contact: contactReducer,
    site: siteReducer,
    siteLocation: siteLocationReducer,
    dutyTimeTypes: dutyTimeTypesReducer,
    duty: dutyReducer,
    guardAssignment: guardAssignmentReducer,
    dutyStatusReport: dutyStatusReportReducer,
    dutyAttendance: dutyAttendanceReducer,
    guardTypes: guardTypesReducer,
    expenseCategory: expenseCategoryReducer,
    complaint: complaintReducer,
    expense: expenseReducer,
    leave: leaveReducer,
    incident: incidentReducer,
    expenseReview: expenseReviewReducer,
    clientContract: clientContractReducer,
    shiftInstruction: shiftInstructionReducer,
    dashboard: dashboardReducer,
    liveTracking: liveTrackingReducer,
    jobCategories: jobCategoriesReducer,
    jobs: jobReducer,
    jobApplications: jobApplicationReducer,
    emailTemplates: emailTemplateReducer,
    emailLogs: emailLogReducer,
    shiftLogs: shiftLogsReducer,
    companyServiceCategory: companyServiceCategoryReducer,
    companyServiceUnitType: companyServiceUnitTypeReducer,
    companyServiceBillingMethod: companyServiceBillingMethodReducer,
    companyService: companyServiceReducer,
    companyServiceComponent: companyServiceComponentReducer,
    clientContractService: clientContractServiceReducer,
    attendancePolicy: attendancePolicyReducer,
    clientContractServiceComponent: clientContractServiceComponentReducer,
    dutySchedule: dutyScheduleReducer,
    settings: settingsReducer,
    scheduling: schedulingReducer,
    telegram: telegramReducer,
    patrolVisits: patrolVisitReducer,
    timesheet: timesheetReducer,
    invoice: invoiceReducer,
    section: cmsSectionReducer,
    quote: cmsQuoteReducer,
    hero: cmsHeroReducer,
    appSettings: cmsAppSettingsReducer,
    faq: cmsFaqReducer,
    testimonial: cmsTestimonialReducer,
    securityRequests: cmsSecurityRequestReducer,
    employment: cmsEmploymentReducer,
    crfSettings: cmsCrfSettingsReducer,
    policy: cmsPolicyReducer,
  },

  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['client/getClients/fulfilled'],
        ignoredPaths: ['client.currentClient'],
      },
    }),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;