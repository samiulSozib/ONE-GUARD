// components/guard-assignment/guard-assignment-edit-form.tsx

"use client";

import {
  Dialog,
  DialogContent,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { ReactNode, useState, useEffect } from 'react';
import Image from "next/image";
import { useAppDispatch } from "@/hooks/useAppDispatch";
import { updateAssignment, fetchAssignment } from "@/store/slices/guardAssignmentSlice";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import SweetAlertService from "@/lib/sweetAlert";
import { DialogActionFooter } from "../shared/dialog-action-footer";
import { GuardAssignment } from "@/app/types/guardAssignment";
import { AsyncEntitySelect } from "../ui/async-entity-select";

interface GuardAssignmentEditFormProps {
  trigger: ReactNode;
  assignment: GuardAssignment;
  isOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  onSuccess?: () => void;
}

// Zod schema for update - only guard_id and duty_id are editable
const guardAssignmentSchema = z.object({
  guard_id: z.number()
    .min(1, { message: "Guard is required" }),
  duty_id: z.number()
    .min(1, { message: "Duty is required" }),
});

type GuardAssignmentFormData = z.infer<typeof guardAssignmentSchema>;

export function GuardAssignmentEditForm({
  trigger,
  assignment,
  isOpen,
  onOpenChange,
  onSuccess
}: GuardAssignmentEditFormProps) {
  const dispatch = useAppDispatch();
  const [isLoading, setIsLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(false);

  const {
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
    reset,
  } = useForm<GuardAssignmentFormData>({
    resolver: zodResolver(guardAssignmentSchema),
    defaultValues: {
      guard_id: 0,
      duty_id: 0,
    },
    mode: "onBlur"
  });

  const formValues = watch();

  useEffect(() => {
    if (isOpen && assignment?.id) {
      loadAssignment();
    }
  }, [isOpen, assignment?.id]);

  const loadAssignment = async () => {
    if (!assignment?.id) return;

    setIsFetching(true);
    try {
      const result = await dispatch(fetchAssignment({
        id: assignment.id,
      }));

      if (fetchAssignment.fulfilled.match(result)) {
        const data = result.payload.item;

        reset({
          guard_id: data.guard_id || 0,
          duty_id: data.duty_id || 0,
        });
      }
    } catch (error) {
      console.error("Failed to load assignment:", error);
      SweetAlertService.error('Error', 'Failed to load assignment details');
    } finally {
      setIsFetching(false);
    }
  };

  const onSubmit = async (data: GuardAssignmentFormData) => {
    if (!assignment?.id) return;

    setIsLoading(true);
    try {
      const submitData = {
        guard_id: data.guard_id,
        duty_id: data.duty_id,
      };

      const result = await dispatch(updateAssignment({
        id: assignment.id,
        data: submitData
      }));

      if (updateAssignment.fulfilled.match(result)) {
        SweetAlertService.success(
          'Assignment Updated',
          'Guard assignment has been updated successfully.'
        ).then(() => {
          onSuccess?.();
          onOpenChange?.(false);
        });
      } else {
        throw result.payload;
      }
    } catch (error: unknown) {
      let errorMessage = "Failed to update guard assignment. Please try again.";
      if (typeof error === 'string') {
        errorMessage = error;
      } else if (error instanceof Error) {
        errorMessage = error.message;
      } else if (error && typeof error === 'object') {
        if ('message' in error && typeof error.message === 'string') {
          errorMessage = error.message;
        }
      }
      SweetAlertService.error('Update Failed', errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDialogOpenChange = (open: boolean) => {
    onOpenChange?.(open);
    if (!open) {
      reset();
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleDialogOpenChange}>
      <DialogTrigger asChild>
        {trigger}
      </DialogTrigger>

      <DialogContent className="sm:max-w-[600px] w-[95vw] max-w-[95vw] mx-auto max-h-[90vh] overflow-y-auto dark:bg-gray-900 p-4 sm:p-6">
        <div className="flex items-center gap-2 text-lg font-semibold mb-4 sm:mb-6 sticky top-0 bg-white dark:bg-gray-900 z-10 pb-2 border-b">
          <Image src="/images/logo.png" alt="" width={24} height={24} />
          <span className="whitespace-nowrap">Edit Guard Assignment</span>
        </div>

        {isFetching ? (
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto mb-4"></div>
              <p className="text-gray-600">Loading assignment details...</p>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
                Assignment Information
              </h3>
              <div className="grid grid-cols-1 gap-4 md:gap-6">
                {/* Guard Selection */}
                <div className="space-y-2">
                  <Label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Guard <span className="text-red-500">*</span>
                  </Label>
                  <AsyncEntitySelect
                    entity="guard"
                    value={formValues.guard_id || ""}
                    onChange={(value) => {
                      setValue("guard_id", Number(value) || 0, { shouldValidate: true });
                      setValue("duty_id", 0);
                    }}
                    placeholder="Select guard"
                    searchPlaceholder="Search guards by name or code..."
                    disabled={isLoading || isFetching}
                    enabled={isOpen !== false}
                  />
                  {errors.guard_id && (
                    <p className="text-sm text-red-500 mt-1">{errors.guard_id.message}</p>
                  )}
                </div>

                {/* Duty Selection */}
                <div className="space-y-2">
                  <Label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Duty <span className="text-red-500">*</span>
                  </Label>
                  <AsyncEntitySelect
                    entity="duty"
                    value={formValues.duty_id || ""}
                    onChange={(value) => {
                      setValue("duty_id", Number(value) || 0, { shouldValidate: true });
                    }}
                    extraParams={{
                      is_active: true,
                      ...(formValues.guard_id ? { guard_id: formValues.guard_id } : {}),
                    }}
                    placeholder={formValues.guard_id ? "Select duty" : "Select guard first"}
                    searchPlaceholder="Search duties..."
                    disabled={isLoading || isFetching || !formValues.guard_id}
                    enabled={isOpen !== false && Boolean(formValues.guard_id)}
                  />
                  {errors.duty_id && (
                    <p className="text-sm text-red-500 mt-1">{errors.duty_id.message}</p>
                  )}
                  <p className="text-xs text-gray-500 mt-1">
                    {formValues.guard_id && formValues.guard_id > 0
                      ? "Showing duties assigned to selected guard"
                      : "Select a guard to see available duties"}
                  </p>
                </div>
              </div>
            </div>

            <DialogActionFooter
              cancelText="Cancel"
              submitText="Update Assignment"
              isSubmitting={isLoading}
              submitColor="bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800"
              onSubmit={handleSubmit(onSubmit)}
            />
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
