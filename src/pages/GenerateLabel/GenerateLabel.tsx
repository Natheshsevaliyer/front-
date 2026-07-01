import DashboardLayout from "../../components/DashboardLayout/DashboardLayout";
import { Card,Button,Modal,Alert,Row,Col,Select,Progress,InputNumber,DatePicker,Segmented, Input} from "antd";
import { ExclamationCircleOutlined } from "@ant-design/icons";
import type { CustomPlaceholderProps } from "./generateType";
import { useGenerateLabel } from "./useGenerateLabel";
import "./GenerateLabel.css";

export default function GenerateLabel() {
  const { Option } = Select;
  const {
    orderCount,
    setOrderCount,
    orderStatesFilter,
    setOrderStatesFilter,
    error,
    isGeneratingLabel,
    showModal,
    downloadUrls,
    progress,
    isProcessing,
    printedCount,
    generateLabels,
    downloadFile,
    resetModal,
    isCompleted, 
    setStartDate,
    setEndDate,
    mode,
    setMode,
    failedCount,
    resetResult,
    totalOrders ,
    isInitialLoading, 
    orderId,
  setOrderId,
  label_count,
  setLabelCount,
    backendError,
      setError,
  setBackendError,
  printingType,
  } = useGenerateLabel();

  const CustomPlaceholder: React.FC<CustomPlaceholderProps> = ({ count }) => (
    <div style={{ color: "black", fontWeight: "600", fontSize: "16px" }}>
      {count > 0 ? `${count} Order States Selected` : "Select Order State"}
    </div>
  );

  return (
    <DashboardLayout>
      <div style={{ maxWidth: 1200 }}>
        <div style={{ marginBottom: 16 }}>
          <h1 className="page-title">Generate Label</h1>
          <p className="page-subtitle">Create shipping labels from your orders</p>
        </div>
        <Card  className="date-card"
         title={
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span>Select Range</span>
              {isCompleted && (
      <span style={{ fontWeight: 600 }}>
        Total - {totalOrders}  | Generated - {printedCount} | Failed - {failedCount}
      </span>
    )}
              <Segmented
                value={mode}
                onChange={(v) => {
  setMode(v as any);
  // Clear errors
    setError("");
  setBackendError("");
    // Clear all inputs
  setOrderCount(null);
  setStartDate(null);
  setEndDate(null);
  setOrderId("");
  setLabelCount(null);

  resetResult();
}}
                options={[
                  { label: "Count Base", value: "count" },
                  { label: "Date Base", value: "date" },
                   { label: "Orders", value: "orders" }
                ]}
              />
            </div>
          }
        >
          <Row gutter={20} align="middle">
            <Col xs={24} md={mode === "date" || mode === "orders" ? 6 : 8}>
              <div className="field">
                
                <label>Order State</label>
                <Select
                  mode="multiple" // allow selecting both
                  value={orderStatesFilter}
                  onChange={(values) =>
                    setOrderStatesFilter(values as string[])
                  }
                  placeholder={
                    <CustomPlaceholder count={orderStatesFilter.length} />
                  }
                  allowClear
                  className="order-state-select"
                  style={{ width: "100%", height: 44, padding: "6px 15px" }}
                >
                  <Option value="SHIPPED">SRP</Option>
                </Select>
              </div>
            </Col>
           {mode === "count" && (
            <Col xs={24} md={8}>
              <div className="field">
                <label>Order Count</label>
                <InputNumber
                  value={orderCount}
                  onChange={setOrderCount}
                  min={1}
                  max={100}
                  type="number"
                  placeholder="Enter count"
                  controls={false}
                  className="order-count-input"
                  style={{ width: "100%", height: 44 }}
                   onKeyDown={(e) => {
    const value = Number((e.target as HTMLInputElement).value + e.key);
    if (value > 100) {
      e.preventDefault();
    }
  }}

                />
              </div>
            </Col>
             )}

           {mode === "date" && (
  <>
    <Col xs={24} md={6}>
      <div className="field">
        <label>Start Date</label>

        <DatePicker
          style={{ width: "100%", height: 44 }}
          placeholder="Select start date"
          className="date-input"
            disabledDate={(current) =>
    current ? current.toDate() > new Date() : false
  }
          onChange={(date) => {
            setStartDate(date ? date.format("YYYY-MM-DD") : null);
          }}
        />
      </div>
    </Col>

    <Col xs={24} md={6}>
      <div className="field">
        <label>End Date</label>

        <DatePicker
          style={{ width: "100%", height: 44 }}
          placeholder="Select end date"
          className="date-input"
            disabledDate={(current) =>
    current ? current.toDate() > new Date() : false
  }
          onChange={(date) => {
            setEndDate(date ? date.format("YYYY-MM-DD") : null);
          }}
        />
      </div>
    </Col>
  </>
)}

{mode === "orders" && (
  <>
    <Col xs={24} md={6}>
      <div className="field">
        <label>Order IDs</label>

   <Input
  value={orderId}
    onChange={(e) =>
    setOrderId(e.target.value.replace(/\s/g, ""))
  }
  placeholder="Enter Order ID"
  className="order-id-input"
  style={{ width: "100%", height: 44 }}
/>
      </div>
    </Col>
    <Col xs={24} md={6}>
      <div className="field">
        <label>Label count</label>

   <InputNumber
  value={label_count}
  onChange={(value) => setLabelCount(value)}
  min={1}
  placeholder="Enter Label Count"
   className="order-count-input"
  controls={false}
  style={{ width: "100%", height: 44 }}
/>
  
      </div>
    </Col>
  </>
)}
            <Col xs={24} md={mode === "date" || mode === "orders" ? 6 : 8}>
              <div className="field button-field">
                <label>&nbsp;</label>
                <Button
  onClick={generateLabels}
  disabled={isGeneratingLabel || isProcessing || isInitialLoading}
  loading={isInitialLoading || isGeneratingLabel} // 🔄 spinner
  type="primary"
  style={{
    width: "100%",
    height: 44,
    background:
      "linear-gradient(100deg, #000000fa, #3b3b3b, #4c4b4ba7)",
    border: "none",
    fontWeight: 600,
    color: "#fff",
  }}
>
  {isInitialLoading
    ? "Generate"               // 👈 spinner only
    : isGeneratingLabel
    ? "Fetching Orders..."     // 👈 next phase
    : "Generate"}
</Button>
              </div>
            </Col>
          </Row>
 {isCompleted &&
  (downloadUrls?.labels ||
   downloadUrls?.labels_only ||
   downloadUrls?.report) && (
  <Row gutter={20} align="middle" style={{ marginTop: 20 }}>
    
    {downloadUrls?.labels && (
      <Col xs={24} md={8}>
        <Button
          block
          loading={printingType === "labels"}
          className="btn-purple"
          onClick={() =>
            downloadUrls.labels && downloadFile(downloadUrls.labels, true, "labels")
          }
        >
         {printingType === "labels"
    ? "Printing..."
    : "Print Labels & Report"}
        </Button>
      </Col>
    )}

    {downloadUrls?.labels_only && (
      <Col xs={24} md={8}>
        <Button
          block
          className="btn-yellow"
          loading={printingType === "labelsOnly"}
          onClick={() =>
            downloadUrls.labels_only &&
            downloadFile(downloadUrls.labels_only, true, "labelsOnly")
          }
        >
          {printingType === "labelsOnly"
    ? "Printing..."
    : "Print Labels"}
        </Button>
      </Col>
    )}

    {downloadUrls?.report && (
      <Col xs={24} md={8}>
        <Button
          block
          loading={printingType === "report"}
          className="btn-lightgreen"
          onClick={() =>
            downloadUrls.report &&
            downloadFile(downloadUrls.report, true, "report")
          }
        >
          {printingType === "report"
    ? "Printing..."
    : "Print Report"}
        </Button>
      </Col>
    )}

  </Row>
)}
          {error && (
            <Alert
              type="error"
              message={error}
              icon={<ExclamationCircleOutlined />}
              className="error-alert"
            />
          )}
          {backendError && (
            <Alert
              type="error"
              message={backendError}
              icon={<ExclamationCircleOutlined />}
              className="error-alert"
            />
          )}
        </Card>
        {/* download labels */}
       <Modal
  open={showModal}
  centered
  width={420}
  onCancel={resetModal}
  className="download-modal"
  maskClosable={false} 
  footer={
    isCompleted && (
      <Button type="primary" onClick={resetModal}>
        OK
      </Button>
    )
  }
>
  <h2 className="download-title">Labels Generating in Progress</h2>

  {/* {processId && (
    <p style={{ fontSize: 13, color: "#6B7280", marginBottom: 12 }}>
      Process ID: {processId}
    </p>
  )} */}

  <div style={{ marginBottom: 20 }}>
    <Progress percent={progress} />
  </div>
</Modal>
      </div>
    </DashboardLayout>
  );
}
