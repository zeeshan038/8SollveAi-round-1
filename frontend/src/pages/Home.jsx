import React, { useMemo } from 'react';
import { useSelector } from 'react-redux';
import { Card, Col, Row, List, Typography } from 'antd';

const Home = () => {
  const role = useSelector((s) => s.auth?.user?.role || 'USER')
  const name = useSelector((s) => s.auth?.user?.name || 'User')
  const { Title, Text } = Typography

  const data = useMemo(() => {
    switch (role) {
      case 'SUPER_ADMIN':
        return {
          stats: [
            { label: 'Total Tenants', value: 32 },
            { label: 'Active Users', value: 1287 },
            { label: 'Monthly Revenue', value: '$42,300' },
          ],
          listTitle: 'Platform Alerts',
          list: ['DB migration scheduled', 'New feature flags rollout', '3 tenants near quota'],
        }
      case 'ADMIN':
        return {
          stats: [
            { label: 'My Tenant Users', value: 145 },
            { label: 'Active Projects', value: 12 },
            { label: 'Errors (24h)', value: 3 },
          ],
          listTitle: 'Admin Tasks',
          list: ['Approve 4 new users', 'Review billing usage', 'Configure SSO'],
        }
      case 'MANAGER':
        return {
          stats: [
            { label: 'Team Members', value: 18 },
            { label: 'Open Tickets', value: 9 },
            { label: 'On-time Delivery', value: '96%' },
          ],
          listTitle: 'Team Updates',
          list: ['Sprint planning tomorrow', '2 PRs awaiting review', 'New hire onboarding'],
        }
      default:
        return {
          stats: [
            { label: 'Assigned Tasks', value: 7 },
            { label: 'Completed (7d)', value: 14 },
            { label: 'Messages', value: 5 },
          ],
          listTitle: 'My Notices',
          list: ['Complete profile', 'Timesheet due EOD', 'Security training next week'],
        }
    }
  }, [role])

  return (
    <div>
      <Title level={3} style={{ marginBottom: 16 }}>Welcome, {name}</Title>
      <Row gutter={[16, 16]}>
        {data.stats.map((s) => (
          <Col xs={24} sm={12} md={8} key={s.label}>
            <Card bordered>
              <Text type="secondary">{s.label}</Text>
              <div style={{ fontSize: 24, fontWeight: 700, marginTop: 8 }}>{s.value}</div>
            </Card>
          </Col>
        ))}
      </Row>
      <Card bordered style={{ marginTop: 16 }} title={data.listTitle}>
        <List
          dataSource={data.list}
          renderItem={(item) => <List.Item>{item}</List.Item>}
        />
      </Card>
    </div>
  );
};

export default Home;
