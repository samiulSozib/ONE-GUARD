"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import SweetAlertService from "@/lib/sweetAlert";
import {
  ClientShiftChangeRequest,
  shiftChangeRequestService,
} from "@/service/shift-change-request.service";
import { useEffect, useState } from "react";

export function ShiftChangeRequestManagement() {
  const [items, setItems] = useState<ClientShiftChangeRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [siteWide, setSiteWide] = useState(false);

  const load = async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const result = await shiftChangeRequestService.list({ per_page: 50 });
      setItems(result.items || []);
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Could not load change requests.";
      setItems([]);
      setLoadError(message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const applyRequest = async (item: ClientShiftChangeRequest) => {
    try {
      await shiftChangeRequestService.apply(item.id, { site_wide: siteWide });
      await SweetAlertService.success("Applied", "The request was applied with the admin shift actions.");
      load();
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "This request needs to be applied from the matching shift or schedule screen.";
      const confirmed = await SweetAlertService.confirm(
        "Apply from admin screens",
        `${message} Mark this request as applied after you make the change?`
      );
      if (confirmed.isConfirmed) {
        await shiftChangeRequestService.markApplied(item.id);
        load();
      }
    }
  };

  const rejectRequest = async (item: ClientShiftChangeRequest) => {
    try {
      await shiftChangeRequestService.reject(item.id);
      await SweetAlertService.success("Rejected", "Live shifts were not changed.");
      load();
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Could not reject this request.";
      SweetAlertService.error("Reject failed", message);
    }
  };

  return (
    <div className="flex flex-1 flex-col gap-4 p-4 md:p-6">
      <Card>
        <CardContent className="p-4 md:p-6">
          <div className="mb-4 flex items-center justify-between">
            <CardTitle>Client shift change requests</CardTitle>
            <Button variant="outline" onClick={load}>Refresh</Button>
          </div>
          <p className="mb-4 text-sm text-muted-foreground">
            Clients can request a change. An admin reviews it and applies the same shift, schedule, or roster actions. Clients do not rewrite live shifts.
          </p>
          <label className="mb-4 flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={siteWide}
              onChange={(event) => setSiteWide(event.target.checked)}
            />
            Apply 24-hour site-wide to all 8-hour posts
          </label>
          {loadError ? (
            <p className="mb-4 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900">
              Change requests could not be loaded. {loadError}
            </p>
          ) : null}
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Client</TableHead>
                <TableHead>Site</TableHead>
                <TableHead>Change</TableHead>
                <TableHead>Scope</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Notes</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={8}>Loading...</TableCell>
                </TableRow>
              ) : items.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8}>{loadError ? "No change requests are available." : "No change requests yet."}</TableCell>
                </TableRow>
              ) : (
                items.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell>{item.client?.company_name || item.client?.full_name || item.client_id}</TableCell>
                    <TableCell>{item.site?.site_name || item.site_id}</TableCell>
                    <TableCell>{item.change_type}</TableCell>
                    <TableCell>{item.apply_scope}</TableCell>
                    <TableCell>{item.effective_date || "—"}</TableCell>
                    <TableCell className="max-w-[220px] truncate">{item.client_notes || "—"}</TableCell>
                    <TableCell>{item.status}</TableCell>
                    <TableCell className="space-x-2">
                      {item.status === "pending" ? (
                        <>
                          <Button size="sm" onClick={() => applyRequest(item)}>Apply</Button>
                          <Button size="sm" variant="outline" onClick={() => rejectRequest(item)}>Reject</Button>
                        </>
                      ) : (
                        "—"
                      )}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
