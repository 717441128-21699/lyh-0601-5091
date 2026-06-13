import React, { useState, useEffect } from 'react';
import { Card, Button, Table, Tag, Modal, Form, Input, Select, DatePicker, message, Descriptions, Divider, Row, Col, List, Empty } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, FileAddOutlined, FileTextOutlined, EyeOutlined } from '@ant-design/icons';
import { medicalApi, planApi } from '../../services';
import dayjs from 'dayjs';

const { TextArea } = Input;
const { Option } = Select;

const injuryTypes = ['膝关节损伤', '肩关节损伤', '腰部损伤', '踝关节损伤', '肘关节损伤', '腕关节损伤', '髋关节损伤', '肌肉拉伤', '其他'];
const severities = ['轻度', '中度', '重度'];
const bodyParts = ['左上肢', '右上肢', '左下肢', '右下肢', '腰部', '颈部', '肩部', '背部', '全身多处'];

const MedicalHistory: React.FC = () => {
  const [histories, setHistories] = useState<any[]>([]);
  const [diagnoses, setDiagnoses] = useState<any[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [diagnosisModal, setDiagnosisModal] = useState(false);
  const [planModal, setPlanModal] = useState(false);
  const [editingRecord, setEditingRecord] = useState<any>(null);
  const [selectedHistory, setSelectedHistory] = useState<any>(null);
  const [detailModal, setDetailModal] = useState(false);
  const [form] = Form.useForm();
  const [diagnosisForm] = Form.useForm();
  const [planForm] = Form.useForm();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [h, d]: any = await Promise.all([
        medicalApi.getHistories(),
        medicalApi.getDiagnoses(),
      ]);
      setHistories(h || []);
      setDiagnoses(d || []);
    } catch (e) {}
  };

  const handleAdd = () => {
    setEditingRecord(null);
    form.resetFields();
    setModalVisible(true);
  };

  const handleEdit = (record: any) => {
    setEditingRecord(record);
    form.setFieldsValue({
      ...record,
      injuryDate: dayjs(record.injuryDate),
    });
    setModalVisible(true);
  };

  const handleDelete = async (id: string) => {
    Modal.confirm({
      title: '确认删除',
      content: '删除后不可恢复，确定要删除这条伤病史记录吗？',
      onOk: async () => {
        try {
          await medicalApi.deleteHistory(id);
          message.success('删除成功');
          loadData();
        } catch (e) {}
      },
    });
  };

  const handleSubmit = async (values: any) => {
    try {
      const data = {
        ...values,
        injuryDate: values.injuryDate?.toISOString(),
      };
      if (editingRecord) {
        await medicalApi.updateHistory(editingRecord.id, data);
        message.success('更新成功');
      } else {
        await medicalApi.createHistory(data);
        message.success('添加成功');
      }
      setModalVisible(false);
      loadData();
    } catch (e) {}
  };

  const handleAddDiagnosis = (history: any) => {
    setSelectedHistory(history);
    diagnosisForm.resetFields();
    setDiagnosisModal(true);
  };

  const handleDiagnosisSubmit = async (values: any) => {
    try {
      await medicalApi.createDiagnosis({
        ...values,
        diagnosisDate: values.diagnosisDate?.toISOString(),
      });
      message.success('诊断报告添加成功');
      setDiagnosisModal(false);
      loadData();
    } catch (e) {}
  };

  const handleGeneratePlan = (history: any) => {
    setSelectedHistory(history);
    planForm.setFieldsValue({
      injuryType: history.injuryType,
      severity: history.severity,
    });
    setPlanModal(true);
  };

  const handlePlanSubmit = async (values: any) => {
    try {
      await planApi.generate(values);
      message.success('康复计划已生成，等待康复师审核');
      setPlanModal(false);
    } catch (e) {}
  };

  const columns = [
    { title: '损伤类型', dataIndex: 'injuryType', key: 'injuryType', width: 120,
      render: (t: string) => <Tag color="blue">{t}</Tag>
    },
    { title: '受伤部位', dataIndex: 'injuryPart', key: 'injuryPart', width: 120 },
    { title: '严重程度', dataIndex: 'severity', key: 'severity', width: 100,
      render: (s: string) => (
        <Tag color={s === '轻度' ? 'green' : s === '中度' ? 'orange' : 'red'}>{s}</Tag>
      )
    },
    { title: '受伤日期', dataIndex: 'injuryDate', key: 'injuryDate', width: 120,
      render: (d: string) => dayjs(d).format('YYYY-MM-DD')
    },
    { title: '损伤描述', dataIndex: 'description', key: 'description', ellipsis: true },
    { title: '操作', key: 'action', width: 280, fixed: 'right' as const,
      render: (_: any, record: any) => (
        <>
          <Button size="small" type="link" icon={<EyeOutlined />} onClick={() => { setSelectedHistory(record); setDetailModal(true); }}>详情</Button>
          <Button size="small" type="link" icon={<EditOutlined />} onClick={() => handleEdit(record)}>编辑</Button>
          <Button size="small" type="link" icon={<FileAddOutlined />} onClick={() => handleAddDiagnosis(record)}>诊断</Button>
          <Button size="small" type="link" icon={<FileTextOutlined />} onClick={() => handleGeneratePlan(record)}>生成计划</Button>
          <Button size="small" type="link" danger icon={<DeleteOutlined />} onClick={() => handleDelete(record.id)}>删除</Button>
        </>
      )
    },
  ];

  return (
    <div>
      <Row gutter={[24, 24]}>
        <Col span={16}>
          <Card 
            title={<span className="section-title">📋 伤病史记录</span>}
            extra={<Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>添加记录</Button>}
          >
            <Table 
              columns={columns} 
              dataSource={histories} 
              rowKey="id" 
              scroll={{ x: 1000 }}
              locale={{ emptyText: <Empty description="暂无伤病史记录" /> }}
            />
          </Card>
        </Col>
        <Col span={8}>
          <Card title={<span className="section-title">🏥 诊断报告</span>}>
            {diagnoses.length === 0 ? (
              <Empty description="暂无诊断报告" />
            ) : (
              <List
                dataSource={diagnoses}
                renderItem={(item) => (
                  <List.Item style={{ padding: '12px 0', borderBottom: '1px solid #f0f0f0' }}>
                    <List.Item.Meta
                      title={<strong>{item.hospital}</strong>}
                      description={
                        <div>
                          <div style={{ color: '#595959' }}>医生：{item.doctor}</div>
                          <div style={{ fontSize: 12, color: '#bfbfbf', marginTop: 4 }}>
                            {dayjs(item.diagnosisDate).format('YYYY-MM-DD')}
                          </div>
                          <div style={{ fontSize: 13, marginTop: 8, lineHeight: 1.6 }}>
                            {item.diagnosisContent}
                          </div>
                        </div>
                      }
                    />
                  </List.Item>
                )}
              />
            )}
          </Card>
        </Col>
      </Row>

      <Modal
        title={editingRecord ? '编辑伤病史' : '添加伤病史'}
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        footer={null}
        width={640}
      >
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="injuryType" label="损伤类型" rules={[{ required: true }]}>
                <Select placeholder="请选择损伤类型">
                  {injuryTypes.map(t => <Option key={t} value={t}>{t}</Option>)}
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="injuryPart" label="受伤部位" rules={[{ required: true }]}>
                <Select placeholder="请选择受伤部位">
                  {bodyParts.map(p => <Option key={p} value={p}>{p}</Option>)}
                </Select>
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="severity" label="严重程度" rules={[{ required: true }]}>
                <Select placeholder="请选择严重程度">
                  {severities.map(s => <Option key={s} value={s}>{s}</Option>)}
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="injuryDate" label="受伤日期" rules={[{ required: true }]}>
                <DatePicker style={{ width: '100%' }} />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="description" label="损伤描述" rules={[{ required: true, message: '请描述受伤情况' }]}>
            <TextArea rows={3} placeholder="请详细描述受伤经过、症状等" />
          </Form.Item>
          <Form.Item name="treatmentHistory" label="已接受的治疗">
            <TextArea rows={2} placeholder="请描述已接受的治疗、用药、手术等" />
          </Form.Item>
          <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
            <Button onClick={() => setModalVisible(false)} style={{ marginRight: 8 }}>取消</Button>
            <Button type="primary" htmlType="submit">保存</Button>
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="添加诊断报告"
        open={diagnosisModal}
        onCancel={() => setDiagnosisModal(false)}
        footer={null}
        width={640}
      >
        <Form form={diagnosisForm} layout="vertical" onFinish={handleDiagnosisSubmit}>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="hospital" label="就诊医院" rules={[{ required: true }]}>
                <Input placeholder="请输入医院名称" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="doctor" label="主治医生" rules={[{ required: true }]}>
                <Input placeholder="请输入医生姓名" />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="diagnosisDate" label="诊断日期" rules={[{ required: true }]}>
            <DatePicker style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="diagnosisContent" label="诊断内容" rules={[{ required: true }]}>
            <TextArea rows={4} placeholder="请详细描述诊断结果" />
          </Form.Item>
          <Form.Item name="prescription" label="治疗方案/处方">
            <TextArea rows={3} placeholder="请描述医生建议的治疗方案、用药等" />
          </Form.Item>
          <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
            <Button onClick={() => setDiagnosisModal(false)} style={{ marginRight: 8 }}>取消</Button>
            <Button type="primary" htmlType="submit">保存</Button>
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="生成个性化康复计划"
        open={planModal}
        onCancel={() => setPlanModal(false)}
        footer={null}
        width={520}
      >
        <div style={{ marginBottom: 16, padding: 16, background: '#f5f7fa', borderRadius: 8 }}>
          <div><strong>损伤类型：</strong>{selectedHistory?.injuryType}</div>
          <div style={{ marginTop: 4 }}><strong>严重程度：</strong>{selectedHistory?.severity}</div>
          <div style={{ marginTop: 4 }}><strong>受伤部位：</strong>{selectedHistory?.injuryPart}</div>
        </div>
        <Form form={planForm} layout="vertical" onFinish={handlePlanSubmit}>
          <Form.Item name="injuryType" label="损伤类型" rules={[{ required: true }]}>
            <Select>
              {injuryTypes.map(t => <Option key={t} value={t}>{t}</Option>)}
            </Select>
          </Form.Item>
          <Form.Item name="severity" label="严重程度" rules={[{ required: true }]}>
            <Select>
              {severities.map(s => <Option key={s} value={s}>{s}</Option>)}
            </Select>
          </Form.Item>
          <Divider />
          <p style={{ color: '#8c8c8c', fontSize: 13 }}>
            ℹ️ 系统将根据损伤类型和严重程度自动生成{severities.includes(planForm.getFieldValue('severity')) ? '' : '4-12周'}的个性化康复训练计划，包含每日动作安排、组数、次数等，计划生成后需经康复师审核方可开始训练。
          </p>
          <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
            <Button onClick={() => setPlanModal(false)} style={{ marginRight: 8 }}>取消</Button>
            <Button type="primary" htmlType="submit">生成计划</Button>
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="伤病史详情"
        open={detailModal}
        onCancel={() => setDetailModal(false)}
        footer={<Button onClick={() => setDetailModal(false)}>关闭</Button>}
        width={640}
      >
        {selectedHistory && (
          <Descriptions bordered column={1}>
            <Descriptions.Item label="损伤类型">{selectedHistory.injuryType}</Descriptions.Item>
            <Descriptions.Item label="受伤部位">{selectedHistory.injuryPart}</Descriptions.Item>
            <Descriptions.Item label="严重程度">{selectedHistory.severity}</Descriptions.Item>
            <Descriptions.Item label="受伤日期">{dayjs(selectedHistory.injuryDate).format('YYYY-MM-DD')}</Descriptions.Item>
            <Descriptions.Item label="损伤描述">{selectedHistory.description}</Descriptions.Item>
            <Descriptions.Item label="治疗历史">{selectedHistory.treatmentHistory || '无'}</Descriptions.Item>
            <Descriptions.Item label="记录时间">{dayjs(selectedHistory.createdAt).format('YYYY-MM-DD HH:mm')}</Descriptions.Item>
          </Descriptions>
        )}
      </Modal>
    </div>
  );
};

export default MedicalHistory;
