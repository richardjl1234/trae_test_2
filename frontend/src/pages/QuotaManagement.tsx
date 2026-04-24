import React, { useState, useEffect, useCallback } from 'react';
import { Table, Button, Select, Typography, Space, message, Spin, Card } from 'antd';
import { RightOutlined, LeftOutlined, ImportOutlined } from '@ant-design/icons';
import { quotaAPI, processCat1API } from '../services/api';
import { QuotaFilterCombination, QuotaMatrixResponse, QuotaMatrixColumn, CascadeOption } from '../types';

const { Title, Text } = Typography;

interface PriceInfo {
  price: number;
  id: number;
}

interface MatrixDataRow {
  key: string;
  model_code: string;
  model_name: string;
  model_display: string;
  [key: string]: string | PriceInfo | undefined;
}

interface CascadeOptionWithLabel extends CascadeOption {
  label: string;
}

const QuotaManagement: React.FC = () => {
  const [filterCombinations, setFilterCombinations] = useState<QuotaFilterCombination[]>([]);
  const [currentCombinationIndex, setCurrentCombinationIndex] = useState(0);
  const [matrixDataByDate, setMatrixDataByDate] = useState<Record<string, QuotaMatrixResponse>>({});
  const [loading, setLoading] = useState(false);
  const [matrixLoading, setMatrixLoading] = useState(false);
  
  const [cat1Options, setCat1Options] = useState<CascadeOptionWithLabel[]>([]);
  const [cat2Options, setCat2Options] = useState<CascadeOptionWithLabel[]>([]);
  const [selectedCat1, setSelectedCat1] = useState<string | null>(null);
  const [selectedCat2, setSelectedCat2] = useState<string | null>(null);
  const [effectiveDates, setEffectiveDates] = useState<string[]>([]);

  const fetchCat1Options = useCallback(async () => {
    try {
      const data = await processCat1API.getProcessCat1List();
      const options: CascadeOptionWithLabel[] = data.map((item: any) => ({
        value: item.cat1_code,
        label: `${item.name} (${item.cat1_code})`
      }));
      setCat1Options(options);
    } catch (error) {
      message.error('获取工段类别列表失败');
    }
  }, []);

  const fetchCat2Options = useCallback(async (cat1: string | null) => {
    try {
      const params: { cat1_code?: string } = {};
      if (cat1) params.cat1_code = cat1;
      
      const data = await quotaAPI.getCat2Options(params);
      setCat2Options(data as CascadeOptionWithLabel[]);
    } catch (error) {
      message.error('获取工序类别列表失败');
    }
  }, []);

  const fetchFilterCombinations = useCallback(async () => {
    try {
      setLoading(true);
      const data = await quotaAPI.getFilterCombinations();
      setFilterCombinations(data);
      
      if (data.length > 0) {
        setCurrentCombinationIndex(0);
        applyCombination(data[0]);
      }
    } catch (error) {
      message.error('获取过滤器组合列表失败');
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchEffectiveDates = useCallback(async (cat1: string | null, cat2: string | null) => {
    try {
      const params: { cat1_code?: string; cat2_code?: string } = {};
      if (cat1) params.cat1_code = cat1;
      if (cat2) params.cat2_code = cat2;
      
      const dates = await quotaAPI.getEffectiveDates(params);
      setEffectiveDates(dates);
      return dates;
    } catch (error) {
      message.error('获取生效日期列表失败');
      return [];
    }
  }, []);

  const applyCombination = async (combination: QuotaFilterCombination) => {
    setSelectedCat1(combination.cat1_code);
    setSelectedCat2(combination.cat2_code);
    
    fetchCat2Options(combination.cat1_code);
    
    const dates = await fetchEffectiveDates(combination.cat1_code, combination.cat2_code);
    
    loadAllMatrixData(combination.cat1_code, combination.cat2_code, dates);
  };

  const loadAllMatrixData = async (cat1: string, cat2: string, dates: string[]) => {
    try {
      setMatrixLoading(true);
      const matrixDataMap: Record<string, QuotaMatrixResponse> = {};
      
      for (const date of dates) {
        try {
          const data = await quotaAPI.getQuotaMatrix({
            cat1_code: cat1,
            cat2_code: cat2,
            effective_date: date
          });
          matrixDataMap[date] = data;
        } catch (error) {
          if ((error as any).response && (error as any).response.status === 404) {
            console.warn(`No data for date: ${date}`);
          } else {
            message.error(`获取日期 ${date} 的定额矩阵数据失败`);
          }
        }
      }
      
      setMatrixDataByDate(matrixDataMap);
    } catch (error) {
      message.error('获取定额矩阵数据失败');
    } finally {
      setMatrixLoading(false);
    }
  };

  const loadDataByCurrentSelection = async () => {
    if (!selectedCat1 || !selectedCat2) {
      return;
    }
    
    const dates = await fetchEffectiveDates(selectedCat1, selectedCat2);
    
    await loadAllMatrixData(selectedCat1, selectedCat2, dates);
    
    const index = filterCombinations.findIndex(
      c => c.cat1_code === selectedCat1 && 
           c.cat2_code === selectedCat2
    );
    if (index >= 0) {
      setCurrentCombinationIndex(index);
    }
  };

  useEffect(() => {
    fetchCat1Options();
    fetchFilterCombinations();
  }, [fetchCat1Options, fetchFilterCombinations]);

  useEffect(() => {
    if (selectedCat1) {
      fetchCat2Options(selectedCat1);
    }
  }, [selectedCat1, fetchCat2Options]);

  useEffect(() => {
    if (selectedCat1 && selectedCat2) {
      loadDataByCurrentSelection();
    } else {
      setMatrixDataByDate({});
      setEffectiveDates([]);
    }
  }, [selectedCat1, selectedCat2]);

  const handleCat1Change = (value: string | null) => {
    setSelectedCat1(value);
    setSelectedCat2(null);
    setMatrixDataByDate({});
    setEffectiveDates([]);
  };

  const handleNext = () => {
    if (filterCombinations.length === 0) return;
    
    const nextIndex = (currentCombinationIndex + 1) % filterCombinations.length;
    setCurrentCombinationIndex(nextIndex);
    applyCombination(filterCombinations[nextIndex]);
  };

  const handlePrev = () => {
    if (filterCombinations.length === 0) return;
    
    const prevIndex = currentCombinationIndex === 0 
      ? filterCombinations.length - 1 
      : currentCombinationIndex - 1;
    setCurrentCombinationIndex(prevIndex);
    applyCombination(filterCombinations[prevIndex]);
  };

  const getTableColumns = (matrixData: QuotaMatrixResponse) => {
    if (!matrixData || !matrixData.columns || matrixData.columns.length === 0) {
      return [];
    }

    const columns: any[] = [
      {
        title: '型号',
        dataIndex: 'model_display',
        key: 'model_display',
        fixed: 'left',
        width: 180,
        onCell: () => ({
          style: { backgroundColor: '#FFC0CB', fontWeight: 'bold' }
        }),
        render: (_: unknown, record: MatrixDataRow) => (
          <span>
            {record.model_name}
            <span style={{ color: '#5DADE2' }}> ({record.model_code})</span>
          </span>
        )
      }
    ];

    matrixData.columns.forEach((col: QuotaMatrixColumn & { seq?: number }) => {
      columns.push({
        title: (
          <div style={{ 
            textAlign: 'center', 
            backgroundColor: '#FFFFCC', 
            padding: '4px',
            borderBottom: col.seq === undefined ? '2px solid orange' : 'none'
          }}>
            <div>{col.process_name}</div>
            <div style={{ fontSize: '12px', color: '#5DADE2' }}>({col.process_code})</div>
            {col.seq === undefined && (
              <div style={{ fontSize: '10px', color: 'orange' }}>未配置顺序</div>
            )}
          </div>
        ),
        dataIndex: `price_${col.process_code}`,
        key: `price_${col.process_code}`,
        width: 120,
        align: 'right',
        onCell: () => ({
          style: { backgroundColor: '#FFFFFF', textAlign: 'right' }
        }),
        render: (priceInfo: PriceInfo | undefined | null) => {
          if (priceInfo === undefined || priceInfo === null) {
            return '-';
          }
          return (
            <span>
              <span>¥{priceInfo.price.toFixed(2)}</span>
              <span style={{ color: '#5DADE2', marginLeft: '4px' }}>({priceInfo.id})</span>
            </span>
          );
        }
      });
    });

    return columns;
  };

  const getTableData = (matrixData: QuotaMatrixResponse): MatrixDataRow[] => {
    if (!matrixData || !matrixData.rows || matrixData.rows.length === 0) {
      return [];
    }

    return matrixData.rows.map((row: { model_code: string; model_name: string; prices: Record<string, PriceInfo> }) => {
      const rowData: MatrixDataRow = {
        key: row.model_code,
        model_code: row.model_code,
        model_name: row.model_name,
        model_display: `${row.model_name} (${row.model_code})`
      };

      matrixData.columns.forEach((col: QuotaMatrixColumn) => {
        rowData[`price_${col.process_code}`] = row.prices[col.process_code];
      });

      return rowData;
    });
  };

  const getCurrentCombinationDisplay = () => {
    if (Object.keys(matrixDataByDate).length === 0) return '';
    const firstMatrixData = Object.values(matrixDataByDate)[0];
    return `${firstMatrixData.cat1.name} (${firstMatrixData.cat1.code}) / ${firstMatrixData.cat2.name} (${firstMatrixData.cat2.code})`;
  };

  const renderMatrixTable = (effectiveDate: string, matrixData: QuotaMatrixResponse) => {
    const columns = getTableColumns(matrixData);
    const data = getTableData(matrixData);

    return (
      <div key={effectiveDate} style={{ marginBottom: 24 }}>
        <Title level={4} style={{ marginBottom: 16, color: '#1890ff' }}>
          生效日期: {effectiveDate}
        </Title>
        <Table
          columns={columns}
          dataSource={data}
          rowKey="model_code"
          pagination={false}
          scroll={{ x: 'max-content', y: 500 }}
          size="small"
        />
      </div>
    );
  };

  return (
    <div style={{ padding: 24 }}>
      <Title level={2}>定额管理</Title>
      
      <Space style={{ marginBottom: 16 }}>
        <Button 
          icon={<ImportOutlined />} 
          disabled
          title="批量Excel导入功能待实现"
        >
          批量Excel导入
        </Button>
        <Button 
          icon={<LeftOutlined />} 
          onClick={handlePrev}
          disabled={filterCombinations.length <= 1}
        >
          上一个 ({currentCombinationIndex + 1}/{filterCombinations.length})
        </Button>
        <Button 
          type="primary" 
          icon={<RightOutlined />} 
          onClick={handleNext}
          disabled={filterCombinations.length <= 1}
        >
          下一个 ({currentCombinationIndex + 1}/{filterCombinations.length})
        </Button>
      </Space>

      <Space style={{ marginBottom: 16 }} wrap>
        <Select
          placeholder="工段类别"
          style={{ width: 200 }}
          value={selectedCat1}
          onChange={handleCat1Change}
          options={cat1Options}
          allowClear
        />
        <Select
          placeholder="工序类别"
          style={{ width: 200 }}
          value={selectedCat2}
          onChange={setSelectedCat2}
          options={cat2Options}
          allowClear
          disabled={!selectedCat1}
        />
      </Space>

      {Object.keys(matrixDataByDate).length > 0 && (
        <div style={{ marginBottom: 16 }}>
          <Text type="secondary">
            {getCurrentCombinationDisplay()} - 共有{Object.keys(matrixDataByDate).length}个生效日期: {effectiveDates.sort((a, b) => new Date(b).getTime() - new Date(a).getTime()).join(', ')}
          </Text>
        </div>
      )}

      {matrixLoading && (
        <div style={{ textAlign: 'center', padding: 40 }}>
          <Spin size="large" tip="加载中..." />
        </div>
      )}

      {!matrixLoading && Object.keys(matrixDataByDate).length > 0 && (
        <div>
          {effectiveDates
            .sort((a, b) => new Date(b).getTime() - new Date(a).getTime())
            .map(date => {
              const matrixData = matrixDataByDate[date];
              if (matrixData) {
                return renderMatrixTable(date, matrixData);
              }
              return null;
            })}
        </div>
      )}

      {!matrixLoading && Object.keys(matrixDataByDate).length === 0 && selectedCat1 && selectedCat2 && (
        <div style={{ textAlign: 'center', padding: 40, color: '#999' }}>
          <Text type="secondary">暂无定额数据，请选择有效的过滤器组合</Text>
        </div>
      )}

      {loading && (
        <div style={{ textAlign: 'center', padding: 40 }}>
          <Spin size="large" tip="加载中..." />
        </div>
      )}
    </div>
  );
};

export default QuotaManagement;
