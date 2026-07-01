import "./UpdateTrack.css";
import {Card,Button,Table,Checkbox,Tag,Modal,Alert,Progress} from "antd";
import type { ColumnsType } from "antd/es/table";
import DashboardLayout from "../../components/DashboardLayout/DashboardLayout";
import type { Order } from "./updateTrackType";
import { useUpdateTrack } from "./useUpdateTrack";
import { PulseLoader } from "react-spinners";
import { ExclamationCircleOutlined } from "@ant-design/icons";

export default function UpdateTracking() {
 
  const {
    orders,
    selectedKeys,
    setSelectedKeys,
    loading,
    error,
    progress,
    isUpdating,
    showSuccessModal,
    setShowSuccessModal,
    refetch,
    handleBulkUpdate,
  } = useUpdateTrack();

  const columns: ColumnsType<Order> = [
    {
      title: (
        <Checkbox
          checked={orders.length > 0 && selectedKeys.length === orders.length}
          indeterminate={
            selectedKeys.length > 0 && selectedKeys.length < orders.length
          }
          onChange={() =>
            setSelectedKeys(
              selectedKeys.length === orders.length
                ? []
                : orders.map((o) => o.key),
            )
          }
        />
      ),
      dataIndex: "key",
      render: (key: string) => (
        <Checkbox
          checked={selectedKeys.includes(key)}
          onChange={() =>
            setSelectedKeys((prev) =>
              prev.includes(key)
                ? prev.filter((id) => id !== key)
                : [...prev, key],
            )
          }
        />
      ),
    },
    { title: "S.No", dataIndex: "serialNumber" },
    { title: "Order ID", dataIndex: "orderId" },
    { title: "Order Date", dataIndex: "orderDate" },
    { title: "Tracking Number", dataIndex: "trackingNumber" },
    { title: "Campaign Number", dataIndex: "campaignNumber" },
    { title: "Country", dataIndex: "country"},
    { title: "Carrier Name", dataIndex: "carrierName"},
    {
      title: "Label Status",
      dataIndex: "labelStatus",
      render: (status: string) => {
        const labelStatusMap: Record<string, string> = {
          GENERATED: "status-completed",
        };

        const className = labelStatusMap[status] || "status-completed";

        return (
          <Tag className={`status-tag ${className}`}>
            {status?.replaceAll("_", " ") || "UNKNOWN"}
          </Tag>
        );
      },
    },
    {
      title: "Order State",
      dataIndex: "orderState",
      render: (state: string) => {
        const stateClassMap: Record<string, string> = {
          SHIPPED: "status-shipped",
          SHIPPING: "status-shipping",
        };

        const className = stateClassMap[state] || "status-notyet";

        return (
          <Tag className={`status-tag ${className}`}>
            {state.replaceAll("_", " ")}
          </Tag>
        );
      },
    },
  ];

  /* ================= UI ================= */

  return (
    <DashboardLayout>
      <div style={{ maxWidth: 1200 }}>
        <h1
          style={{
            fontSize: 36,
            fontWeight: 700,
            lineHeight: 1.15,
            marginBottom: 10,
          }}
        >
          Update Tracking
        </h1>
        <p style={{ color: "#4B5563", marginBottom: 12 }}>
          Update shipping status for selected orders
        </p>

        {/* FILTER */}
        {/* <Card title="Filter Orders by Date" className="update-card">
          <Row gutter={20} align="middle">
            <Col xs={24} md={8}>
              <div className="update-field">
                <label>From Date</label>
                <DatePicker
                  value={fromDate}
                  onChange={setFromDate}
                  className="update-date"
                />
              </div>
            </Col>

            <Col xs={24} md={8}>
              <div className="update-field">
                <label>To Date</label>
                <DatePicker
                  value={toDate}
                  onChange={setToDate}
                  className="update-date"
                />
              </div>
            </Col>

            <Col xs={24} md={8}>
              <div className="update-field">
                <label>&nbsp;</label>
                <Button
                  loading={loading}
                  onClick={() => fetchOrders(fromDate!, toDate!)}
                  className="update-fetch-btn"
                >
                  Fetch Orders
                </Button>
              </div>
            </Col>
          </Row>

        
        </Card> */}

        {/* TABLE */}
        {/* TABLE OR NO ORDERS */}
       {loading ? (
  <div style={{
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    height: "70vh",
  }}>
    <PulseLoader color="#000" size={15} />
  </div>
) : error ? (
  <Alert
    type="error"
    message={error}
    icon={<ExclamationCircleOutlined />}
    className="update-error"
  />
) : orders.length === 0 ? (
  <Alert
    message="No tracking orders found"
    type="warning"
    showIcon
    style={{ marginTop: 24 }}
  />
) : (
          <Card
            title={`Orders (${orders.length})`}
            className="date-card"
            style={{ marginTop: 24 }}
          >
            <Table
              columns={columns}
              dataSource={orders}
              scroll={{ x: "max-content" }}
              pagination={{
                showSizeChanger: true,
                pageSizeOptions: ["10", "20", "50"],
                showTotal: (total, range) =>
                  `${range[0]}-${range[1]} of ${total} orders`,
              }}
            />

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                marginTop: 16,
              }}
            >
              <span>
                {selectedKeys.length} of {orders.length} selected
              </span>

              <Button
                disabled={selectedKeys.length === 0}
               onClick={() => handleBulkUpdate(selectedKeys)}
                className="update-status-btn"
              >
                {isUpdating ? "Updating..." : "Update Track"}
              </Button>
            </div>
          </Card>
        
        )}
        

        {/* PROGRESS MODAL */}
        <Modal
          open={showSuccessModal}
          footer={null}
          centered
          width={450}
          closable={false}
        >
          <div style={{ textAlign: "center" }}>
            <h3
              style={{
                color: progress === 100 ? "green" : "#000",
                fontSize: 22,
              }}
            >
              {progress === 100
                ? "Tracking Updated Successfully"
                : "Processing Shipment"}
            </h3>

            <Progress
              percent={progress}
              status={progress === 100 ? "success" : "active"}
              style={{ marginTop: 20 }}
            />

            {progress === 100 && (
              <Button
                type="primary"
                style={{ marginTop: 20 }}
                 onClick={() => {
                  setShowSuccessModal(false);
                  refetch();
                }}
              >
                OK
              </Button>
            )}
          </div>
        </Modal>
      </div>
    </DashboardLayout>
  );
}
