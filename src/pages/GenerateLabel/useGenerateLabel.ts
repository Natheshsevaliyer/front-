import { useState,useRef,useEffect  } from "react";
import { generateLabelsApi } from "../../Api/GenerateApi";
import type { DownloadUrls } from "./generateType";
import apiClient from "../../Api/axiosConfig";

export const useGenerateLabel = () => {
  // ================== STATE ==================
  const [orderCount, setOrderCount] = useState<number | null>(null);
  const [orderStatesFilter, setOrderStatesFilter] = useState<string[]>(["SHIPPED"]);
  const [error, setError] = useState("");
  const [isGeneratingLabel, setIsGeneratingLabel] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const [processId, setProcessId] = useState<number | null>(null);
  const [downloadUrls, setDownloadUrls] = useState<DownloadUrls | null>(null);
  const [progress, setProgress] = useState<number>(0);
  const [isProcessing, setIsProcessing] = useState(false);
  const [printedCount, setPrintedCount] = useState<number>(0);
   const [mode, setMode] = useState<"count" | "date" | "orders">("count");
   const [orderId, setOrderId] = useState<string>("");
   const [label_count, setLabelCount] = useState<number | null>(null);
   const [startDate, setStartDate] = useState<string | null>(null);
  const [endDate, setEndDate] = useState<string | null>(null);
  const [failedCount, setFailedCount] = useState<number>(0);
  const [totalOrders, setTotalOrders] = useState<number>(0);
  const [isInitialLoading, setIsInitialLoading] = useState(false);
  const [backendError, setBackendError] = useState<string>("");
  const [printingType, setPrintingType] = useState<
  "labels" | "labelsOnly" | "report" | null
>(null);
  const eventSourceRef = useRef<EventSource | null>(null);

  // GENERATE LABELS 
  const generateLabels = async () => {
    setError("");
    setBackendError("")

   
    if (mode === "count" && !orderCount) {
      if (!orderCount || orderCount <= 0) {
        setError("Please enter valid order count");
        setIsInitialLoading(false);
        return;
      }
    }

    if (mode === "date") {
      if (!startDate || !endDate) {
        setError("Please select start and end date");
        return;
      }
    }
     
    if (mode === "orders") {
  if (!orderId || orderId.trim() === "") {
    setError("Please enter valid order ID");
    return;
  }
}

    try {
      setIsGeneratingLabel(true);
       // small delay for UX (optional but recommended)
  await new Promise((res) => setTimeout(res, 300));

  setIsInitialLoading(false); // STOP FIRST
  setIsGeneratingLabel(true); // THEN FETCH STARTS
      setIsProcessing(true);
      setProgress(0);
      setDownloadUrls(null);
      // setShowModal(true);
      setIsCompleted(false);

      const srp = orderStatesFilter.includes("SHIPPED") ? "SRP" : "MIRAKAL";
      const res = await generateLabelsApi(
        srp,
        mode === "count" ? orderCount ?? undefined : undefined,
        mode === "date" ? startDate ?? undefined : undefined,
        mode === "date" ? endDate ?? undefined : undefined,
        mode === "orders"
  ? orderId
    ? orderId
    : undefined
  : undefined,
        mode === "orders" ? label_count ?? undefined : undefined
      );
      setTotalOrders(res.data.total_orders);
      
    // IMPORTANT CHECK
   if (!res.success) {
  const backendMsg =
    res.message ||
    res.data?.message ||
    res.error ||
    "Something went wrong";
  setError(backendMsg);
      setIsProcessing(false);
       setIsGeneratingLabel(false);
  setShowModal(false);
      setShowModal(false); // optional: close modal
      return; // STOP HERE — DO NOT POLL
    }
      const pid = res.data.process_id;
      setProcessId(pid);
      connectToSSE(pid);
    } catch (err: any) {
        if (err.response?.data?.error) {
          setError(err.response.data.error); 
        } else if (err.message) {
          setError(err.message); 
        } else {
          setError("Label generation failed"); 
        }

        setIsInitialLoading(false); // ADD THIS
setShowModal(false);
setIsProcessing(false);
setIsGeneratingLabel(false);
      } 
  };
  // CONNECT TO SSE
 const connectToSSE = async (pid: number) => {

try {
  const response = await fetch(
    `${import.meta.env.VITE_API_URL}/sse/process/${pid}/stream`,
    {
      // This tells the browser to send the HttpOnly cookies
      credentials: "include", 
      headers: {
        // This satisfies the CSRF protection middleware on the backend
        "X-Requested-With": "XMLHttpRequest",
      },
    }
  );

    if (!response.ok) {
      throw new Error("SSE connection failed");
    }

    const reader = response.body?.getReader();
    const decoder = new TextDecoder("utf-8");

    if (!reader) return;

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      const chunk = decoder.decode(value);
      const lines = chunk.split("\n");

      for (let line of lines) {
        if (line.startsWith("data:")) {

          const json = line.replace("data:", "").trim();
          if (!json) continue;

          const statusData = JSON.parse(json);

          console.log("SSE Update:", statusData);

        if (statusData.total) {
  const doneCount =
    (statusData.successful || 0) +
    (statusData.failed || 0);

  const percent = Math.round(
    (doneCount / statusData.total) * 100
  );

  setProgress(percent);

  const processedCount =
    statusData.successful ?? 0;

  setPrintedCount(processedCount);
  setFailedCount(statusData.failed ?? 0);

   setTotalOrders(statusData.total);

  // ✅ OPEN MODAL ONLY WHEN PROCESS STARTS
  if (processedCount > 0 && !showModal) {
    setShowModal(true);
  }
}

          if (
            statusData.status === "Completed" ||
            statusData.status === "Partial" ||
            statusData.status === "Failed"
          ) {
            setProgress(100);
            setIsProcessing(false);
            setIsCompleted(true);
             setShowModal(false)
             setIsGeneratingLabel(false); 


           if (statusData.failed > 0) {
  const ids = statusData.failed_orders
    ?.map((o: any) => o.order_id)
    .join(", ");

  const uniqueError = [
    ...new Set(
      statusData.failed_orders?.map((o: any) => o.error)
    ),
  ][0]; // 👈 first unique error

  setBackendError(
    `${statusData.failed} orders failed (${ids}) - ${uniqueError}`
  );
}
            setDownloadUrls({
              labels: statusData.download_url,
              labels_only: statusData.labels_only_url,
              report: statusData.report_url,
            });

            return;
          }
        }
      }
    }

  } catch (error) {
    console.error("SSE error:", error);
    setError("Connection lost. Please try again.");
    setIsProcessing(false);
  }
};
  // ================== DOWNLOAD FILE ==================
const downloadFile = async (url: string, print = true, type: "labels" | "labelsOnly" | "report") => {
    try {
      setPrintingType(type);
      const cleanUrl = url.replace("/api/v1", "");

      const res = await apiClient.get(cleanUrl, {
        responseType: "blob",
      });
      

      const blob = new Blob([res.data], { type: "application/pdf" });
      const blobUrl = window.URL.createObjectURL(blob);

      if (print) {
        const printWindow = window.open(blobUrl);
        if (printWindow) {
          printWindow.onload = () => {
             setPrintingType(null); 
            printWindow.focus();
            printWindow.print();
            printWindow.onafterprint = () => {
              setPrintingType(null);
              printWindow.close();
            };
          };
        }else{
          setPrintingType(null);
        }
      } else {
        const link = document.createElement("a");
        link.href = blobUrl;
        link.download = url.split("/").pop() || "file.pdf";
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        setPrintingType(null);
      }

      return true;
    } catch (err: any) {
    console.error("Download Error", err);
    console.error("Response", err?.response);
    setError("Print failed");
    setPrintingType(null);
  }
  };

  // ================== RESET MODAL ==================
  const resetModal = () => {
   if (eventSourceRef.current) {
  eventSourceRef.current.close();
  eventSourceRef.current = null;
}
    setShowModal(false);
    setProcessId(null);
    setDownloadUrls(null);
    setProgress(0);
    setIsProcessing(false);
  };
  const resetResult = () => {
  setPrintedCount(0);
  setFailedCount(0);
  setDownloadUrls(null);
  setProgress(0);
  setIsCompleted(false);
};
  // Cleanup on unmount
  useEffect(() => {
  return () => {
    if (eventSourceRef.current) {
      eventSourceRef.current.close();
    }
  };
}, []);

  // ================== RETURN ==================
  return {
    orderCount,
    setOrderCount,
    orderStatesFilter,
    setOrderStatesFilter,
    error,
    isGeneratingLabel,
    showModal,
    isCompleted,
    processId,
    downloadUrls,
    progress,
    isProcessing,
    printedCount,
    generateLabels,
    downloadFile,
    resetModal,
    resetResult,
     mode,
    setMode,
     startDate,
    setStartDate,
    endDate,
    setEndDate,
    failedCount,
     totalOrders,
     isInitialLoading,
     orderId,
    setOrderId,
    label_count,
    setLabelCount,
    backendError,
    setBackendError,
    setError,
    printingType,
  };
};