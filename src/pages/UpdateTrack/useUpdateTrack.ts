import { useState } from "react";
import type { Order,BackendOrder } from "./updateTrackType";
import { fetchOrdersApi, bulkUpdateApi } from "../../Api/updateTrackApi";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";


const mapOrders = (data: BackendOrder[]): Order[] => {
  return data.map((o, i) => ({
    key: o.order_id,
    serialNumber: i + 1,
    orderId: o.order_id,
    orderDate: o.order_date?.split("T")[0],
    campaignNumber: o.campaign_number,
    trackingNumber: o.tracking_number,
    country: o.country,
    carrierName: o.carrier,
    orderState: o.order_state,
    status: "pending",
    labelStatus: o.label_status,
    process_id: o.process_id,
  }));
};

export const useUpdateTrack = () => {
   const queryClient = useQueryClient();
   
  const [progress, setProgress] = useState(0);
  const [selectedKeys, setSelectedKeys] = useState<string[]>([]);
  const [showSuccessModal, setShowSuccessModal] = useState(false); 
  
 /* ---------- FETCH ---------- */
  const {
    data: orders = [],
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ["tracking-orders"],
    queryFn: fetchOrdersApi,
    select: mapOrders,
    staleTime: 0,
    retry: 2,
    refetchOnWindowFocus: false
  });

  /* ---------- MUTATION ---------- */
  const mutation = useMutation({
    mutationFn: ({
      orderIds,
      processId,
    }: {
      orderIds: string[];
      processId: number;
    }) => bulkUpdateApi(orderIds, processId),

    onMutate: () => {
       setProgress(10);
    },

    onSuccess: () => {
       setProgress(60);

  setTimeout(() => setProgress(100), 200);
      setShowSuccessModal(true);
      setSelectedKeys([]);

      
      queryClient.invalidateQueries({
        queryKey: ["tracking-orders"],
      });
    },

    onError: () => {
      setProgress(0);
      setShowSuccessModal(false);
    },
  });

  const handleBulkUpdate = (orderIds: string[]) => {
    const first = orders.find((o) => o.orderId === orderIds[0]);
    if (!first) return;

    mutation.mutate({
      orderIds,
      processId: first.process_id,
    });
  };

  return {
    orders,
    loading: isLoading,
    error: error ? "Failed to fetch orders" : null,
    selectedKeys,
    setSelectedKeys,
    handleBulkUpdate,
    isUpdating: mutation.isPending,
    showSuccessModal,
    setShowSuccessModal,
    progress,
    refetch,
  };
};
