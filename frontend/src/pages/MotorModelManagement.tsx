import React, { useState, useEffect } from 'react';
import { 
  Table, 
  Button, 
  Modal, 
  Form, 
  Input, 
  message, 
  Space, 
  Card,
  Typography 
} from 'antd';
import { 
  PlusOutlined, 
  EditOutlined, 
  DeleteOutlined 
} from '@ant-design/icons';
import { motorModelAPI } from '../services/api';
import { MotorModel, MotorModelFormValues } from '../types';

const { Title } = Typography;

const MotorModelManagement: React.FC = () => {
  const [data, setData] = useState<MotorModel[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingRecord, setEditingRecord] = useState<MotorModel | null>(null);
  const [form] = Form.useForm<MotorModelFormValues>();

  const fetchData = async () => {
    try {
      setLoading(true);
      const response = await motorModelAPI.getMotorModelList();
      setData(response);
    } catch (error) {
      message.error('获取电机型号数据失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSubmit = async (values: MotorModelFormValues) => {
    try {
      if (editingRecord) {
        await motorModelAPI.updateMotorModel(editingRecord.model_code, values);
        message.success('电机型号更新成功');
      } else {
        await motorModelAPI.createMotorModel(values);
        message.success('电机型号创建成功');
      }
      setModalVisible(false);
      form.resetFields();
      setEditingRecord(null);
      fetchData();
    } catch (error) {
      message.error((error as any).response?.data?.detail || '操作失败');
    }
  };

  const handleEdit = (record: MotorModel) => {
    setEditingRecord(record);
    form.setFieldsValue({
      model_code: record.model_code,
      name: record.name,
      description: record.description
    });
    setModalVisible(true);
  };

  const handleDelete = async (modelCode: string) => {
    Modal.confirm({
      title: '确认删除电机型号',
      content: (
        <div>
          <p>删除电机型号将同时删除以下相关数据：</p>
          <ul>
            <li>所有相关的定额记录</li>
            <li>所有相关的工资记录</li>
          </ul>
          <p style={{ color: '#ff4d4f', fontWeight: 'bold' }}>
            此操作不可恢复，确定要继续吗？
          </p>
        </div>
      ),
      okText: '确定删除',
      okType: 'danger',
      cancelText: '取消',
      onOk: async () => {
        try {
          await motorModelAPI.deleteMotorModel(modelCode);
          message.success('电机型号删除成功');
          fetchData();
        } catch (error) {
          message.error('删除失败');
        }
      },
    });
  };

  const showModal = () => {
    setEditingRecord(null);
    form.resetFields();
    setModalVisible(true);
  };

  const handleCancel = () => {
    setModalVisible(false);
    setEditingRecord(null);
    form.resetFields();
  };

  const columns = [
    {
      title: '电机型号编码',
      dataIndex: 'model_code',
      key: 'model_code',
      width: 120,
    },
    {
      title: '电机型号名称',
      dataIndex: 'name',
      key: 'name',
      width: 120,
    },
    {
      title: '描述',
      dataIndex: 'description',
      key: 'description',
      ellipsis: true,
    },
    {
      title: '创建时间',
      dataIndex: 'created_at',
      key: 'created_at',
      width: 180,
      render: (text: string) => new Date(text).toLocaleString(),
    },
    {
      title: '操作',
      key: 'action',
      width: 150,
      render: (_: unknown, record: MotorModel) => (
        <Space size="middle">
          <Button 
            type="link" 
            icon={<EditOutlined />} 
            onClick={() => handleEdit(record)}
          >
            编辑
          </Button>
          <Button 
            type="link" 
            danger 
            icon={<DeleteOutlined />}
            onClick={() => handleDelete(record.model_code)}
          >
            删除
          </Button>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <Card>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <Title level={3}>电机型号管理</Title>
          <Button type="primary" icon={<PlusOutlined />} onClick={showModal}>
            新增电机型号
          </Button>
        </div>
        
        <Table
          columns={columns}
          dataSource={data}
          rowKey="model_code"
          loading={loading}
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total: number) => `共 ${total} 条记录`,
          }}
        />
      </Card>

      <Modal
        title={editingRecord ? '编辑电机型号' : '新增电机型号'}
        open={modalVisible}
        onCancel={handleCancel}
        footer={null}
        width={600}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
        >
          {!editingRecord && (
            <Form.Item
              label="电机型号编码"
              name="model_code"
              rules={[
                { required: true, message: '请输入电机型号编码' },
                { min: 1, max: 10, message: '电机型号编码长度应为1-10个字符' }
              ]}
            >
              <Input placeholder="请输入电机型号编码" />
            </Form.Item>
          )}
          
          <Form.Item
            label="电机型号名称"
            name="name"
            rules={[
              { required: true, message: '请输入电机型号名称' },
              { min: 1, max: 40, message: '电机型号名称长度应为1-40个字符' }
            ]}
          >
            <Input placeholder="请输入电机型号名称" />
          </Form.Item>
          
          <Form.Item
            label="描述"
            name="description"
            rules={[{ max: 100, message: '描述长度不能超过100个字符' }]}
          >
            <Input.TextArea 
              placeholder="请输入描述（可选）" 
              rows={3}
            />
          </Form.Item>
          
          <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
            <Button onClick={handleCancel} style={{ marginRight: 8 }}>
              取消
            </Button>
            <Button type="primary" htmlType="submit">
              {editingRecord ? '更新' : '创建'}
            </Button>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default MotorModelManagement;
