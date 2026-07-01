import "../UpdateTrack/UpdateTrack.css";
import { useState } from "react";
import { Card, Table, Tag, Alert, Row, Col, DatePicker } from "antd";
import type { ColumnsType } from "antd/es/table";
import DashboardLayout from "../../components/DashboardLayout/DashboardLayout";
import { useFetchOrders } from "./useFetchOrders";
import type { OrderRow } from "./fetchOrder.type";
import { PulseLoader } from "react-spinners";
import dayjs from "dayjs";

export default function FetchOrders() {
const [currentPage, setCurrentPage] = useState(1);
const [pageSize, setPageSize] = useState(10);
const [dateRange, setDateRange] = useState<any>(null);
const { RangePicker } = DatePicker;

const { data, isLoading, isError, error } = useFetchOrders(currentPage, pageSize);

  const columns: ColumnsType<OrderRow> = [
    { title: "S.No", dataIndex: "serialNumber" },
    { title: "Order ID", dataIndex: "orderId" },
    { title: "Order Date", dataIndex: "orderDate", render: (date: string) => {
    return new Date(date).toLocaleDateString('en-GB'); }},
    { title: "Campaign Number", dataIndex: "campaignNumber" },
    {
      title: "Label Count",
      dataIndex: "labelGeneratedCount",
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
  const filteredOrders =
    data?.orders.filter((order) => {
      if (!dateRange) return true;

      const orderDate = dayjs(order.orderDate);

      return (
        orderDate.isAfter(dateRange[0].startOf("day").subtract(1, "millisecond")) &&
        orderDate.isBefore(dateRange[1].endOf("day").add(1, "millisecond"))
      );
    }) || [];
  return (
    <DashboardLayout>
      <div style={{ maxWidth: 1200 }}>
        <h1 style={{ fontSize: 32, fontWeight: 700 }}>
          Fetch Orders
        </h1>
        {isError && (
       <div style={{ marginTop: 20 }}>
         <Alert
            type="error"
            title="Failed to load orders"
            description={(error as Error)?.message || "Something went wrong"}
           showIcon
         />
       </div>
       )}
        {isLoading ? (
            <div style={{
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              height: "70vh",
            }}>
              <PulseLoader color="#000" size={15} />
            </div>
        ) : (
         <Card
  style={{ marginTop: 20 }}
  title={
    <Row justify="space-between" align="middle">
      <Col>
        <strong>
          Orders ({data?.total || 0})
        </strong>
      </Col>

      <Col>
        <Row gutter={16} align="middle">
          <Col>
            <Tag color="green">
              Generated: {data?.generatedCount || 0}
            </Tag>
          </Col>

          <Col>
            <Tag color="orange">
              Non Generated: {data?.nonGeneratedCount || 0}
            </Tag>
          </Col>

          <Col>
           <RangePicker
  onChange={(dates) => setDateRange(dates)}
/>
          </Col>
        </Row>
      </Col>
    </Row>
  }
>
            <Table
              columns={columns}
              dataSource={filteredOrders}
              scroll={{ x: "max-content" }}
             pagination={{
  current: currentPage,
  pageSize: pageSize,
  total: dateRange ? filteredOrders.length : data?.total || 0,
  showSizeChanger: true,
  pageSizeOptions: ["10", "20", "50"],
  onChange: (page, size) => {
    setCurrentPage(page);
    setPageSize(size);
  },
}}
            />
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
}