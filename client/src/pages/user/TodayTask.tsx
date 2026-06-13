import React, { useState, useEffect } from 'react';
import { Card, List, Button, Checkbox, Upload, message, Modal, Form, Steps, Progress, Row, Col, Tag, Empty, Typography, Alert, Divider } from 'antd';
import {
  CameraOutlined,
  UploadOutlined,
  CheckCircleOutlined,
  PlayCircleOutlined,
  TrophyOutlined,
  ExclamationCircleOutlined,
  InfoCircleOutlined,
} from '@ant-design/icons';
import { planApi, checkinApi } from '../../services';
import type { UploadFile, UploadProps } from 'antd';
import type { RcFile } from 'antd/es/upload/interface';

const { Title, Text } = Typography;
const { Step } = Steps;

const TodayTask: React.FC = () => {
  const [todayData, setTodayData] = useState<any>(null);
  const [exercises, setExercises] = useState<any[]>([]);
  const [checkinModal, setCheckinModal] = useState(false);
  const [fileList, setFileList] = useState<UploadFile[]>([]);
  const [analysisResult, setAnalysisResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadTodayTask();
  }, []);

  const loadTodayTask = async () => {
    try {
      const res: any = await planApi.getTodayTask();
      setTodayData(res);
      setExercises(res?.task?.exercises || []);
    } catch (e) {}
  };

  const handleExerciseComplete = async (idx: number) => {
    if (!todayData?.task?.id) return;
    try {
      const updated = exercises.map((ex, i) =>
        i === idx ? { ...ex, completed: !ex.completed } : ex
      );
      setExercises(updated);
      await planApi.completeTask(todayData.task.id, idx);
      message.success(exercises[idx].completed ? '已取消完成状态' : '动作完成，太棒了！');
    } catch (e) {
      setExercises(todayData.task.exercises);
    }
  };

  const completedCount = exercises.filter(e => e.completed).length;
  const progress = exercises.length > 0 ? Math.round((completedCount / exercises.length) * 100) : 0;
  const allCompleted = completedCount === exercises.length && exercises.length > 0;

  const beforeUpload = (file: RcFile) => {
    const isImage = file.type.startsWith('image/');
    if (!isImage) {
      message.error('只能上传图片文件！');
    }
    const isLt10M = file.size / 1024 / 1024 < 10;
    if (!isLt10M) {
      message.error('图片不能超过 10MB！');
    }
    return isImage && isLt10M;
  };

  const uploadProps: UploadProps = {
    beforeUpload,
    fileList,
    onChange: ({ fileList: list }) => setFileList(list),
    multiple: true,
    listType: 'picture-card',
    accept: 'image/*',
  };

  const handleSubmitCheckIn = async () => {
    if (fileList.length === 0) {
      message.warning('请至少上传一张动作照片');
      return;
    }
    setLoading(true);
    try {
      const photos = fileList.map(f => f.name);
      const res: any = await checkinApi.submit({
        taskId: todayData.task.id,
        photos,
      });
      setAnalysisResult(res);
      setCheckinModal(false);
      message.success('打卡成功！AI已分析动作规范性');
      Modal.success({
        title: '🎉 打卡提交成功',
        width: 640,
        content: (
          <div>
            <Alert
              message="AI 动作分析结果"
              description={res.autoAnalysis}
              type="success"
              showIcon
              style={{ marginBottom: 16 }}
            />
            <Alert
              message="纠正建议"
              description={res.correctionTip}
              type="info"
              showIcon
            />
            <Divider />
            <Text type="secondary">
              💡 康复师将在24小时内对您的打卡进行审核，如有问题会及时反馈纠正建议
            </Text>
          </div>
        ),
      });
      loadTodayTask();
    } catch (e) {
    } finally {
      setLoading(false);
      setFileList([]);
    }
  };

  if (!todayData?.task) {
    return (
      <Card>
        <Empty
          description={
            <div>
              <Title level={4} style={{ color: '#8c8c8c' }}>今日暂无训练任务</Title>
              <Text type="secondary">请先创建并激活康复计划</Text>
            </div>
          }
        />
      </Card>
    );
  }

  return (
    <div>
      <Row gutter={[24, 24]}>
        <Col span={16}>
          <Card
            title={
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="section-title">
                  🎯 第 {todayData.dayNumber} 天训练任务
                  <Tag color="blue" style={{ marginLeft: 12 }}>
                    {completedCount}/{exercises.length} 已完成
                  </Tag>
                </span>
                <Button
                  type="primary"
                  icon={<CameraOutlined />}
                  size="large"
                  onClick={() => setCheckinModal(true)}
                  disabled={!allCompleted}
                >
                  {!allCompleted ? '完成全部动作后打卡' : '打卡提交'}
                </Button>
              </div>
            }
          >
            {!allCompleted && (
              <Alert
                message="训练提示"
                description="请先完成今日所有训练动作，再进行打卡提交。完成一个动作后点击「标记完成」。"
                type="info"
                showIcon
                style={{ marginBottom: 20 }}
              />
            )}

            <Progress percent={progress} showInfo strokeColor={{ from: '#52c41a', to: '#95de64' }} style={{ marginBottom: 24 }} />

            <List
              itemLayout="horizontal"
              dataSource={exercises}
              renderItem={(item, idx) => (
                <div
                  className={`exercise-card ${item.completed ? 'done' : ''}`}
                  key={idx}
                  onClick={() => handleExerciseComplete(idx)}
                >
                  <Row align="middle" gutter={16}>
                    <Col span={2} style={{ textAlign: 'center' }}>
                      <div style={{
                        width: 40, height: 40, borderRadius: '50%',
                        background: item.completed ? '#52c41a' : '#1677ff',
                        color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: 18, fontWeight: 600,
                      }}>
                        {idx + 1}
                      </div>
                    </Col>
                    <Col span={12}>
                      <div style={{ display: 'flex', alignItems: 'center' }}>
                        {item.completed ? (
                          <CheckCircleOutlined style={{ color: '#52c41a', fontSize: 20, marginRight: 10 }} />
                        ) : (
                          <PlayCircleOutlined style={{ color: '#1677ff', fontSize: 20, marginRight: 10 }} />
                        )}
                        <div>
                          <div style={{ fontWeight: 600, fontSize: 16, color: item.completed ? '#52c41a' : '#262626' }}>
                            {item.name}
                          </div>
                          <div style={{ fontSize: 13, color: '#8c8c8c', marginTop: 4 }}>
                            {item.sets} 组 × {item.reps} 次 · 约 {item.duration}
                          </div>
                        </div>
                      </div>
                    </Col>
                    <Col span={8}>
                      <div style={{ padding: 12, background: item.completed ? '#f6ffed' : '#f5f7fa', borderRadius: 8 }}>
                        <div style={{ fontSize: 13, color: '#595959' }}>
                          <InfoCircleOutlined style={{ marginRight: 4 }} />
                          {item.description}
                        </div>
                      </div>
                    </Col>
                    <Col span={2} style={{ textAlign: 'center' }}>
                      <Checkbox checked={item.completed} onChange={() => handleExerciseComplete(idx)} />
                    </Col>
                  </Row>
                </div>
              )}
            />
          </Card>
        </Col>

        <Col span={8}>
          <Card
            className={`member-card ${progress === 100 ? 'gold' : ''}`}
            bodyStyle={{ padding: 24 }}
          >
            <div style={{ textAlign: 'center' }}>
              <TrophyOutlined style={{ fontSize: 56 }} />
              <div style={{ fontSize: 20, fontWeight: 600, marginTop: 12 }}>
                {progress === 100 ? '🎉 今日训练完成！' : '加油，继续努力！'}
              </div>
              <div style={{ opacity: 0.9, marginTop: 8 }}>
                完成 {completedCount} / {exercises.length} 个动作
              </div>
              <Progress
                type="dashboard"
                percent={progress}
                size={160}
                strokeColor={{ from: '#ffffff', to: '#ffffff' }}
                style={{ marginTop: 20 }}
              />
            </div>
          </Card>

          <Card title={<span className="section-title">💡 打卡说明</span>} style={{ marginTop: 24 }}>
            <Steps direction="vertical" size="small" current={3}>
              <Step title="完成训练动作" description="按照动作说明依次完成全部训练内容" />
              <Step title="拍摄动作照片" description="每个动作拍摄1-2张清晰照片，确保动作标准可辨" />
              <Step title="上传照片打卡" description="提交后AI自动分析规范性，康复师人工审核" />
              <Step title="获取纠正反馈" description="查看AI分析和康复师纠正建议，改进动作质量" />
            </Steps>
          </Card>

          <Card title={<span className="section-title">📝 今日计划目标</span>} style={{ marginTop: 24 }}>
            <div style={{ padding: 16, background: '#f0f5ff', borderRadius: 12 }}>
              <div style={{ fontSize: 15, lineHeight: 1.8 }}>
                {todayData.plan?.notes || '按照康复方案完成今日训练，注意动作规范，如出现疼痛请立即停止并咨询康复师。'}
              </div>
            </div>
          </Card>
        </Col>
      </Row>

      <Modal
        title="📸 上传动作照片打卡"
        open={checkinModal}
        onCancel={() => setCheckinModal(false)}
        width={720}
        footer={[
          <Button key="cancel" onClick={() => setCheckinModal(false)}>取消</Button>,
          <Button key="submit" type="primary" icon={<UploadOutlined />} onClick={handleSubmitCheckIn} loading={loading}>
            提交打卡
          </Button>,
        ]}
      >
        <Alert
          message="拍照提示"
          description="请拍摄清晰的动作照片，建议从正面、侧面各角度拍摄，确保动作完整可见，每张照片不超过10MB。"
          type="info"
          showIcon
          style={{ marginBottom: 20 }}
        />
        <Form.Item label="动作照片" required>
          <Upload.Dragger {...uploadProps}>
            <p className="ant-upload-drag-icon">
              <CameraOutlined style={{ fontSize: 48, color: '#1677ff' }} />
            </p>
            <p className="ant-upload-text">点击或拖拽照片到此区域上传</p>
            <p className="ant-upload-hint">
              支持 JPG、PNG 格式，最多上传 9 张照片
            </p>
          </Upload.Dragger>
        </Form.Item>
        {fileList.length > 0 && (
          <Alert
            message={`已选择 ${fileList.length} 张照片`}
            description="提交后系统将使用AI算法自动分析动作规范性，并生成纠正建议，康复师也会进行人工审核。"
            type="success"
            showIcon
          />
        )}
      </Modal>
    </div>
  );
};

export default TodayTask;
