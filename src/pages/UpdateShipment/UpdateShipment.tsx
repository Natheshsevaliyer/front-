import "../UpdateTrack/UpdateTrack.css";
import {Card,Button,Table,Checkbox,Modal,Alert,Spin} from "antd";
import type { ColumnsType } from "antd/es/table";
import DashboardLayout from "../../components/DashboardLayout/DashboardLayout";
import { useShipment } from "./useUpdateShipment";
import type { Order } from "./updateShipmentType";
import { PulseLoader } from "react-spinners";

/* ================= COMPONENT ================= */

export default function UpdateShipment() {
  const {
    orders,
    selectedKeys,
    setSelectedKeys,
    loading,
    updating,
    processing,
    hasSearched,
    confirmUpdate,
  } = useShipment();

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
    { title: "SKU", dataIndex: "sku" },
    { title: "Tracking Number", dataIndex: "trackingNumber" },
    { title: "Campaign Number", dataIndex: "campaignNumber" },
    { title: "Order State", dataIndex: "orderState" },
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
          Update Shipment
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
                  onClick={fetchOrders}
                  className="update-fetch-btn"
                >
                  Fetch Orders
                </Button>
              </div>
            </Col>
          </Row>

          {error && (
            <Alert
              type="error"
              title={error}
              icon={<ExclamationCircleOutlined />}
              className="update-error"
            />
          )}
        </Card> */}
       {loading ? (
   <div
    style={{
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      height: "70vh", // full page feel
    }}
  >
    <PulseLoader color="#000" size={15} />
  
  </div>
        ):orders.length > 0 ? (
          <Card title={`Orders (${orders.length})`} style={{ marginTop: 24 }}>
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
                loading={updating}
                disabled={selectedKeys.length === 0 || updating}
                onClick={confirmUpdate}
                className="update-status-btn"
              >
                {updating ? "Updating..." : "Update Shipment"}
              </Button>
            </div>
          </Card>
        ) : (
          hasSearched &&
          !loading && (
            <Alert
              title="No orders found"
              type="warning"
              showIcon
              style={{ marginTop: 24 }}
            />
          )
        )}

        <Modal
          open={processing}
          footer={null}
          centered
          closable={false}
          title="Processing Shipments"
        >
          <div style={{ textAlign: "center", padding: 20 }}>
            <Spin size="large" />
            <p style={{ marginTop: 16 }}>
              Please wait while shipments are being confirmed...
            </p>
          </div>
        </Modal>
      </div>
    </DashboardLayout>
  );
}
