"use client";

import { useParams, useSearchParams } from "next/navigation";
import { Client } from "@/app/types/client";
import { Card } from "@/components/ui/card";
import ViewClientContent from "@/components/clients/view-client-content";
import { useCallback, useEffect, useState } from "react";
import ViewClientTopCard from "@/components/clients/view-client-top-card";
import { useAppDispatch } from "@/hooks/useAppDispatch";
import { fetchClient } from "@/store/slices/clientSlice";
import { fetchSites } from "@/store/slices/siteSlice";
import { Loader2 } from "lucide-react";

export default function ViewClientPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const dispatch = useAppDispatch();
  const [client, setClient] = useState<Client | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const clientId = Number(params.id);

  const loadClient = useCallback(async (showSpinner = true) => {
    if (showSpinner) setIsLoading(true);
    setError(null);

    const clientParam = searchParams.get("client");
    if (clientParam) {
      try {
        const decodedClient = JSON.parse(decodeURIComponent(clientParam));
        setClient(decodedClient);
      } catch {
        // fall through to API
      }
    }

    if (!clientId || Number.isNaN(clientId)) {
      setIsLoading(false);
      setError("Invalid client id.");
      return;
    }

    try {
      const result = await dispatch(
        fetchClient({
          id: clientId,
          params: { include: ["sites", "contacts", "documents"] },
        })
      ).unwrap();
      setClient(result);
      dispatch(fetchSites({
        client_id: clientId,
        per_page: 100,
        include_locations: true,
      }));
    } catch (e: any) {
      if (!clientParam) {
        setError(e || "Client not found.");
      }
    } finally {
      setIsLoading(false);
    }
  }, [clientId, searchParams, dispatch]);

  useEffect(() => {
    loadClient();
  }, [loadClient]);

  if (isLoading && !client) {
    return (
      <div className="flex flex-1 flex-col h-full">
        <div className="@container/main flex flex-1 flex-col gap-2 h-full">
          <div className="flex justify-center pt-16">
            <Loader2 className="h-6 w-6 animate-spin" />
          </div>
        </div>
      </div>
    );
  }

  if (!client) {
    return (
      <div className="flex flex-1 flex-col h-full">
        <div className="@container/main flex flex-1 flex-col gap-2 h-full">
          <div className="pt-6 px-4 md:px-6">
            <Card className="p-6 text-center">
              <h2 className="text-xl font-semibold text-gray-900">
                Client Not Found
              </h2>
              <p className="text-gray-600 mt-2">
                {error ||
                  `The client with ID ${clientId} does not exist or the data is not available.`}
              </p>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col h-full">
      <div className="@container/main flex flex-1 flex-col gap-2 h-full">
        <div className="pt-6 px-4 md:px-6">
          <ViewClientTopCard client={client} onRefresh={() => loadClient(false)} />
        </div>
        <div className="py-2 px-4 md:px-6">
          <ViewClientContent client={client} onRefresh={() => loadClient(false)} />
        </div>
      </div>
    </div>
  );
}
