import { Card, Row, Col, Typography,Alert } from "antd";
import { Users, Activity, Settings } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from "recharts";
import DashboardLayout from "../../components/DashboardLayout/DashboardLayout";
import useDashboardHooks from "./useDashboard";
import { useNavigate } from "react-router-dom";
import style from "./dashboard.module.css";
import { PulseLoader } from "react-spinners";

const { Title, Text } = Typography;

export default function Dashboard() {
  const isAdmin = true;
  const navigate = useNavigate();
  const { data, chartData, trackingData, isLoading, error, shipmentData } = useDashboardHooks();

  if (isLoading) return (
    <DashboardLayout>
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '80vh' }}>
        <PulseLoader color="#000"   size={15}margin={5} />
      </div>
    </DashboardLayout>
  );

  if (error) return (
    <DashboardLayout>
      <Alert type="error" message="Failed to load dashboard" style={{ marginTop: 20 }} />
    </DashboardLayout>
  );

  const stats = [
    { label: "Total Labels", value: data?.stats?.total_labels ?? 0, icon: <Users size={24} color="#2563eb" />, colorClass: "statPink", iconClass: "iconBlue" },
    { label: "Total Tracking", value: data?.stats?.total_tracking ?? 0, icon: <Activity size={24} color="#f59e0b" />, colorClass: "statYellow", iconClass: "iconYellow" },
    { label: "Total Shipments", value: data?.stats?.total_shipments ?? 0, icon: <Settings size={24} color="#8b5cf6" />, colorClass: "statPurple", iconClass: "iconGreen" },
    { label: "Today Labels", value: data?.stats?.today_labels ?? 0, icon: <Users size={24} color="#2563eb" />, colorClass: "statPink", iconClass: "iconBlue" },
    { label: "Today Tracking", value: data?.stats?.today_tracking ?? 0, icon: <Activity size={24} color="#f59e0b" />, colorClass: "statYellow", iconClass: "iconYellow" },
    { label: "Today Shipments", value: data?.stats?.today_shipments ?? 0, icon: <Settings size={24} color="#8b5cf6" />, colorClass: "statPurple", iconClass: "iconGreen" }
  ];

  return (
    <DashboardLayout>
      <div style={{ minHeight: '100vh' }}>
        {/* Header */}
        <div style={{ marginBottom: 16 }}>
          <Title level={2} style={{ fontSize: 36, fontWeight: 700 }}>Dashboard</Title>
          <Text type="secondary" style={{ fontSize: 18 }}>{data?.user?.greeting}</Text>
        </div>

        {/* Stats */}
        <Row gutter={[16, 16]}>
          {isAdmin && stats.map((s, i) => (
            <Col key={i} xs={24} sm={12} lg={8}>
              <Card hoverable className={style.statCard}>
                <div className={style.statRow}>
                  <div>
                    <Text type="secondary">{s.label}</Text>
                    <div className={`${style.statValue} ${style[s.colorClass]}`}>{s.value}</div>
                  </div>
                  <div className={`${style.statIcon} ${style[s.iconClass]}`}>{s.icon}</div>
                </div>
              </Card>
            </Col>
          ))}
        </Row>

        {/* Quick Actions */}
     <Card style={{ marginTop: 16 }}>
  <Title level={4} style={{ marginBottom: 16 }}>Admin Quick Actions</Title>
  <Row gutter={[16, 16]}>
    {[
      { title: "Generate Labels", desc: "Generate Shipping Labels", path: "/generate-label" },
      { title: "Update Tracking", desc: "Update Tracking Numbers", path: "/update-tracking" },
      { title: "Confirm Shipments", desc: "Confirm Shipment Details", path: "/update-shipment" }
    ].map((action, i) => (
      <Col key={i} xs={24} sm={8}>
        <Card
          style={{ textAlign: "left", cursor: "pointer" }}
          onClick={() => navigate(action.path)}
        >
          <Text strong>{action.title}</Text><br />
          <Text type="secondary">{action.desc}</Text>
        </Card>
      </Col>
    ))}
  </Row>
</Card>

        {/* Charts */}
        <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
          <Col xs={24} lg={12}>
            <Card title="Generate Labels" style={{ borderRadius: 16 }}>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="name" stroke="#9ca3af" />
                  <YAxis stroke="#9ca3af" />
                  <Tooltip contentStyle={{ backgroundColor: "#f3f4f6", border: "none", borderRadius: 8 }} />
                  <Bar dataKey="value" fill="#3b82f6" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </Card>
          </Col>

          <Col xs={24} lg={12}>
            <Card title="Update Tracking" style={{ borderRadius: 16 }}>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={trackingData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="name" stroke="#9ca3af" />
                  <YAxis stroke="#9ca3af" />
                  <Tooltip contentStyle={{ backgroundColor: "#f3f4f6", border: "none", borderRadius: 8 }} />
                  <Line type="monotone" dataKey="value" stroke="#8b5cf6" strokeWidth={2} dot={{ fill: "#8b5cf6", r: 5 }} activeDot={{ r: 7 }} />
                </LineChart>
              </ResponsiveContainer>
            </Card>
          </Col>
        </Row>
        <Row gutter={[16, 16]} style={{ marginTop: 16 }} justify='center'>
        <Col xs={24} lg={12}>
  <Card title="Confirm Shipments" style={{ borderRadius: 16 }}>
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={shipmentData}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
        <XAxis dataKey="name" stroke="#9ca3af" />
        <YAxis stroke="#9ca3af" />
        <Tooltip contentStyle={{ backgroundColor: "#f3f4f6", border: "none", borderRadius: 8 }} />
        <Bar dataKey="value" fill="#10b981" radius={[8, 8, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  </Card>
</Col>
</Row>
      </div>
    </DashboardLayout>
  );
}