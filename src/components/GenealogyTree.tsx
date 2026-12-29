import React, { useState, useCallback, useRef } from 'react';
import ReactFlow, {
  Background, Controls, MiniMap, Node, Edge, Position, useNodesState, useEdgesState
} from 'reactflow';
import 'reactflow/dist/style.css';
import dagre from 'dagre';
import { toPng } from 'html-to-image';
import jsPDF from 'jspdf';
import * as XLSX from 'xlsx';

export interface PersonalChartTheme {
  direction: 'TB' | 'LR';
  maleBg: string;
  femaleBg: string;
  showDates: boolean;
  showBranchBadge: boolean;
  fontFamily: string;
}

const DEFAULT_THEME: PersonalChartTheme = {
  direction: 'TB',
  maleBg: '#1e3a8a',
  femaleBg: '#881337',
  showDates: true,
  showBranchBadge: true,
  fontFamily: 'serif',
};

const getLayoutedElements = (nodes: Node[], edges: Edge[], direction: 'TB' | 'LR') => {
  const dagreGraph = new dagre.graphlib.Graph();
  dagreGraph.setDefaultEdgeLabel(() => ({}));
  const isHorizontal = direction === 'LR';
  dagreGraph.setGraph({ rankdir: direction, nodesep: 60, ranksep: 100 });

  nodes.forEach((node) => dagreGraph.setNode(node.id, { width: 200, height: 110 }));
  edges.forEach((edge) => dagreGraph.setEdge(edge.source, edge.target));
  dagre.layout(dagreGraph);

  const layoutedNodes = nodes.map((node) => {
    const pos = dagreGraph.node(node.id);
    return {
      ...node,
      targetPosition: isHorizontal ? Position.Left : Position.Top,
      sourcePosition: isHorizontal ? Position.Right : Position.Bottom,
      position: { x: pos.x - 100, y: pos.y - 55 },
    };
  });
  return { nodes: layoutedNodes, edges };
};

export const GenealogyTree: React.FC<{ canEdit: boolean }> = ({ canEdit }) => {
  const chartRef = useRef<HTMLDivElement>(null);
  const [theme, setTheme] = useState<PersonalChartTheme>(DEFAULT_THEME);
  const [selectedBranch, setSelectedBranch] = useState<string>('ALL');

  const rawMembers = [
    { id: '1', name: 'Nguyễn Văn Thủy Tổ', gen: 1, gender: 'MALE', branch: 'Gốc', dates: 'Giỗ 10/03 ÂL', type: 'BIOLOGICAL', gps: '15.8801,108.3380' },
    { id: '2', name: 'Lê Thị Chính Thất', gen: 1, gender: 'FEMALE', branch: 'Gốc', dates: 'Giỗ 15/07 ÂL', type: 'SPOUSE_1' },
    { id: '3', name: 'Nguyễn Thị Thứ Thất', gen: 1, gender: 'FEMALE', branch: 'Gốc', dates: 'Giỗ 22/11 ÂL', type: 'SPOUSE_2' },
    { id: '4', name: 'Nguyễn Văn Trưởng', gen: 2, gender: 'MALE', branch: 'Chi Nhất', dates: '1920 - 1995', type: 'BIOLOGICAL', parentId: '1' },
    { id: '5', name: 'Nguyễn Văn Thứ', gen: 2, gender: 'MALE', branch: 'Chi Hai', dates: '1925 - 2002', type: 'BIOLOGICAL', parentId: '1' },
    { id: '6', name: 'Nguyễn Văn Nghĩa', gen: 2, gender: 'MALE', branch: 'Chi Nhất', dates: '1930 - Nay', type: 'ADOPTED', parentId: '1' },
  ];

  const buildGraph = useCallback(() => {
    const filtered = selectedBranch === 'ALL'
      ? rawMembers
      : rawMembers.filter(m => m.branch === selectedBranch || m.branch === 'Gốc');

    const initialNodes: Node[] = filtered.map((m) => ({
      id: m.id,
      data: {
        label: (
          <div
            style={{ backgroundColor: m.gender === 'MALE' ? theme.maleBg : theme.femaleBg, fontFamily: theme.fontFamily }}
            className="p-3 rounded-lg text-white shadow-md border-2 border-amber-300 text-center w-[200px]"
          >
            <div className="flex justify-between text-[10px] text-amber-200 mb-1">
              <span>Đời {m.gen}</span>
              {theme.showBranchBadge && <span>{m.branch}</span>}
            </div>
            <div className="font-bold text-sm">{m.name}</div>
            {m.type === 'ADOPTED' && <span className="text-[10px] bg-amber-600 px-1 rounded">Con nuôi</span>}
            {m.type === 'SPOUSE_2' && <span className="text-[10px] bg-purple-700 px-1 rounded">Vợ hai</span>}
            {theme.showDates && <div className="text-xs mt-1 text-gray-200">{m.dates}</div>}
            {m.gps && (
              <a href={`https://google.com{m.gps}`} target="_blank" rel="noreferrer" className="text-[10px] underline text-amber-300 block mt-1">
                📍 Vị trí mộ phần
              </a>
            )}
          </div>
        ),
      },
      position: { x: 0, y: 0 },
    }));

    const initialEdges: Edge[] = filtered
      .filter((m) => m.parentId)
      .map((m) => ({
        id: `e-${m.parentId}-${m.id}`,
        source: m.parentId!,
        target: m.id,
        type: 'smoothstep',
        animated: m.type === 'ADOPTED',
        style: { stroke: '#78350f', strokeWidth: 2 },
      }));

    return getLayoutedElements(initialNodes, initialEdges, theme.direction);
  }, [selectedBranch, theme]);

  const { nodes: initN, edges: initE } = buildGraph();
  const [nodes, setNodes, onNodesChange] = useNodesState(initN);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initE);

  React.useEffect(() => {
    const { nodes: n, edges: e } = buildGraph();
    setNodes(n);
    setEdges(e);
  }, [buildGraph, setNodes, setEdges]);

  const exportImage = async () => {
    if (!chartRef.current) return;
    const dataUrl = await toPng(chartRef.current, { pixelRatio: 3 });
    const link = document.createElement('a');
    link.download = 'Pha_Do_Dong_Ho.png';
    link.href = dataUrl;
    link.click();
  };

  const exportLargePDF = async () => {
    if (!chartRef.current) return;
    const dataUrl = await toPng(chartRef.current, { pixelRatio: 2 });
    const pdf = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a1' });
    pdf.addImage(dataUrl, 'PNG', 10, 10, 820, 570);
    pdf.save('Pha_Do_Kho_Lon_A1.pdf');
  };

  const exportExcel = () => {
    const worksheet = XLSX.utils.json_to_sheet(rawMembers);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'PhaHe');
    XLSX.writeFile(workbook, 'Du_Lieu_Gia_Pha.xlsx');
  };

  return (
    <div className="h-[85vh] flex flex-col">
      <div className="p-3 bg-amber-50 border-b flex flex-wrap gap-3 items-center justify-between">
        <div className="flex flex-wrap gap-2 items-center">
          <span className="font-bold text-amber-900">Lọc Chi/Nhánh:</span>
          <select className="border rounded px-2 py-1" value={selectedBranch} onChange={(e) => setSelectedBranch(e.target.value)}>
            <option value="ALL">Toàn bộ dòng tộc</option>
            <option value="Chi Nhất">Chi Nhất</option>
            <option value="Chi Hai">Chi Hai</option>
          </select>
          <button onClick={() => setTheme({ ...theme, direction: theme.direction === 'TB' ? 'LR' : 'TB' })} className="bg-amber-800 text-white px-3 py-1 rounded text-sm">
            Đổi hướng: {theme.direction === 'TB' ? 'Cây Dọc ↓' : 'Cây Ngang →'}
          </button>
          <label className="text-xs flex items-center gap-1">Màu Nam:<input type="color" value={theme.maleBg} onChange={(e) => setTheme({ ...theme, maleBg: e.target.value })} /></label>
          <label className="text-xs flex items-center gap-1">Màu Nữ:<input type="color" value={theme.femaleBg} onChange={(e) => setTheme({ ...theme, femaleBg: e.target.value })} /></label>
        </div>
        <div className="flex flex-wrap gap-2">
          <button onClick={exportImage} className="bg-blue-700 text-white px-3 py-1 rounded text-sm">Xuất Ảnh HD</button>
          <button onClick={exportLargePDF} className="bg-red-700 text-white px-3 py-1 rounded text-sm">In PDF Khổ Lớn (A1)</button>
          <button onClick={exportExcel} className="bg-emerald-700 text-white px-3 py-1 rounded text-sm">Sao lưu Excel</button>
        </div>
      </div>
      <div className="flex-1" ref={chartRef}>
        <ReactFlow nodes={nodes} edges={edges} onNodesChange={canEdit ? onNodesChange : undefined} onEdgesChange={canEdit ? onEdgesChange : undefined} fitView>
          <Background color="#d6d3d1" gap={20} />
          <Controls />
          <MiniMap />
        </ReactFlow>
      </div>
    </div>
  );
};
