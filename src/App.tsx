import React, { useState, useEffect, useRef } from 'react';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { GenealogyTree } from './components/GenealogyTree';
import { MemberFormModal, MemberInputData } from './components/MemberFormModal';
import { ClanAndBranchEditor } from './components/ClanAndBranchEditor';
import { ChronicleAndNewsEditor } from './components/ChronicleAndNewsEditor';
import { ShareAndImportPanel } from './components/ShareAndImportPanel';
import { exportGiaPhaBookletA4, ClanBookData } from './utils/exportBookletA4';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || '';
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || '';
const supabase: SupabaseClient | null =
  SUPABASE_URL && SUPABASE_ANON_KEY ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY) : null;
const STORAGE_KEY = 'GIA_PHA_VIET_DATA_V1';

export interface AppDatabase {
  clanInfo: {
    name: string;
    originPlace: string;
    ancestralHallAddress: string;
    ancestralHallGps: string;
    clanRules: string;
  };
  branches: { id: string; name: string; parentId: string; note: string }[];
  members: MemberInputData[];
  posts: { id: string; type: 'PHA_KY' | 'TIN_TUC' | 'SU_KIEN'; title: string; date: string; content: string }[];
}

const DEFAULT_DATA: AppDatabase = {
  clanInfo: {
    name: 'Họ Nguyễn Văn - Đại Tộc',
    originPlace: 'Làng Cổ Đô, Xã Thu Bồn, Đà Nẵng',
    ancestralHallAddress: 'Thôn 2, Xã Thu Bồn, Đà Nẵng',
    ancestralHallGps: '15.812345,108.234567',
    clanRules: '1. Kính tổ tôn tông, hiếu thảo cha mẹ.\n2. Anh em hòa thuận, giữ gìn gia phong.',
  },
  branches: [
    { id: 'b1', name: 'Chi Nhất (Trưởng)', parentId: '', note: '' },
    { id: 'b2', name: 'Chi Hai', parentId: '', note: '' },
  ],
  members: [
    {
      id: 'm1',
      fullName: 'Nguyễn Văn Thủy Tổ',
      courtesyName: 'Tự Phúc Đức',
      gender: 'MALE',
      generation: 1,
      branchId: 'b1',
      childType: 'BIOLOGICAL',
      fatherId: '',
      motherId: '',
      spouses: [],
      birthSolar: '1850-05-10',
      birthLunar: '29/03 (Canh Tuất)',
      isAlive: false,
      deathSolar: '1920-09-23',
      deathLunar: '12/08',
      burialPlace: 'Gò Đồi Thông, Thu Bồn',
      burialGps: '15.812500,108.234800',
      biography: 'Khai canh lập ấp.',
      meritNotes: 'Hiến đất xây Từ đường.',
    },
  ],
  posts: [
    {
      id: 'p1',
      type: 'SU_KIEN',
      title: 'Lễ Giỗ Tổ Dòng Họ',
      date: '12/08 Âm lịch',
      content: 'Kính mời con cháu tề tựu về Từ đường.',
    },
  ],
};

export default function App() {
  const [activeTab, setActiveTab] = useState<'TREE' | 'LIST' | 'CLAN' | 'NEWS' | 'SHARE'>('TREE');
  const [db, setDb] = useState<AppDatabase>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : DEFAULT_DATA;
  });
  const [isMemberModalOpen, setIsMemberModalOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<MemberInputData | null>(null);
  const treePrintRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!supabase) return;
    supabase
      .from('clan_sync_backup')
      .select('payload')
      .eq('id', 'main_clan')
      .single()
      .then(({ data, error }) => {
        if (!error && data?.payload) {
          setDb(data.payload);
          localStorage.setItem(STORAGE_KEY, JSON.stringify(data.payload));
        }
      });
  }, []);

  const updateDatabase = async (newData: AppDatabase) => {
    setDb(newData);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newData));
    if (supabase) {
      await supabase
        .from('clan_sync_backup')
        .upsert({ id: 'main_clan', payload: newData, updated_at: new Date() });
    }
  };

  const handleSaveMember = (memberData: MemberInputData) => {
    const updatedMembers = memberData.id
      ? db.members.map((m) => (m.id === memberData.id ? memberData : m))
      : [...db.members, { ...memberData, id: `m_${Date.now()}` }];
    updateDatabase({ ...db, members: updatedMembers });
    setEditingMember(null);
  };

  const handleImportExcel = (rows: any[]) => {
    const imported: MemberInputData[] = rows.map((r, idx) => ({
      id: `m_excel_${Date.now()}_${idx}`,
      fullName: r['HoTen'] || r['Họ và tên'] || 'Chưa rõ',
      courtesyName: r['TenTu'] || '',
      gender: r['GioiTinh'] === 'Nữ' ? 'FEMALE' : 'MALE',
      generation: Number(r['Doi'] || 1),
      branchId: db.branches[0]?.id || 'b1',
      childType: 'BIOLOGICAL',
      fatherId: '',
      motherId: '',
      spouses: [],
      birthSolar: '',
      birthLunar: r['NgaySinhAm'] || '',
      isAlive: !r['NgayGioAm'],
      deathSolar: '',
      deathLunar: r['NgayGioAm'] || '',
      burialPlace: r['MoPhan'] || '',
      burialGps: r['GPS'] || '',
      biography: r['TieuSu'] || '',
      meritNotes: r['CongDuc'] || '',
    }));
    updateDatabase({ ...db, members: [...db.members, ...imported] });
  };

  const handleExportBookletA4 = () => {
    const bookData: ClanBookData = {
      clanName: db.clanInfo.name,
      originPlace: db.clanInfo.originPlace,
      ancestralHallAddress: db.clanInfo.ancestralHallAddress,
      clanRules: db.clanInfo.clanRules,
      members: db.members.map((m) => ({
        id: m.id!,
        fullName: m.fullName,
        courtesyName: m.courtesyName,
        generation: m.generation,
        branchName: db.branches.find((b) => b.id === m.branchId)?.name || 'Chính tộc',
        gender: m.gender,
        birthLunar: m.birthLunar,
        deathLunar: m.deathLunar,
        burialPlace: m.burialPlace,
        biography: m.biography,
      })),
      chronicles: db.posts.map((p) => ({
        title: p.title,
        dateLunar: p.date,
        content: p.content,
      })),
    };
    exportGiaPhaBookletA4(bookData, treePrintRef.current);
  };

  return (
    <div className="min-h-screen flex flex-col bg-stone-100">
      <header className="bg-red-950 text-amber-100 px-4 py-3 shadow-md">
        <div className="flex flex-wrap justify-between items-center gap-2">
          <h1 className="font-bold text-lg text-amber-300">🏯 {db.clanInfo.name.toUpperCase()}</h1>
          <div className="flex flex-wrap gap-2 text-xs md:text-sm">
            <button
              onClick={() => {
                setEditingMember(null);
                setIsMemberModalOpen(true);
              }}
              className="bg-green-700 text-white px-3 py-1.5 rounded font-bold"
            >
              + Thêm Thành Viên
            </button>
            <button
              onClick={handleExportBookletA4}
              className="bg-amber-600 text-white px-3 py-1.5 rounded font-bold"
            >
              📖 Xuất Sách A4 Đóng Tập
            </button>
          </div>
        </div>
        <nav className="flex flex-wrap gap-1.5 mt-3 pt-2 border-t border-red-900 text-xs md:text-sm">
          {[
            { id: 'TREE', label: '🌳 Cây Phả Hệ & Phả Đồ' },
            { id: 'LIST', label: `📋 Danh Sách Phả Hệ (${db.members.length})` },
            { id: 'CLAN', label: '🏛️ Hồ Sơ & Phân Chi' },
            { id: 'NEWS', label: '📜 Phả Ký & Sự Kiện' },
            { id: 'SHARE', label: '🔐 Chia Sẻ & Nhập Excel' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-3 py-1.5 rounded-t ${
                activeTab === tab.id ? 'bg-stone-100 text-red-950 font-bold' : 'text-amber-100 hover:bg-red-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </header>

      <main className="flex-1">
        {activeTab === 'TREE' && (
          <div ref={treePrintRef}>
            <GenealogyTree canEdit={true} />
          </div>
        )}
        {activeTab === 'LIST' && (
          <div className="p-4 max-w-5xl mx-auto bg-white mt-4 rounded-xl shadow overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-amber-900 text-white">
                  <th className="p-3">Đời</th>
                  <th className="p-3">Họ Tên</th>
                  <th className="p-3">Ngày Giỗ ÂL</th>
                  <th className="p-3">Mộ Phần</th>
                  <th className="p-3">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {db.members.map((m) => (
                  <tr key={m.id}>
                    <td className="p-3 font-bold">Đời {m.generation}</td>
                    <td className="p-3 font-bold">{m.fullName}</td>
                    <td className="p-3 text-red-700">{m.isAlive ? 'Còn sống' : m.deathLunar}</td>
                    <td className="p-3">{m.burialPlace}</td>
                    <td className="p-3 space-x-2">
                      <button
                        onClick={() => {
                          setEditingMember(m);
                          setIsMemberModalOpen(true);
                        }}
                        className="text-blue-700 underline"
                      >
                        Sửa
                      </button>
                      <button
                        onClick={() => {
                          updateDatabase({
                            ...db,
                            members: db.members.filter((i) => i.id !== m.id),
                          });
                        }}
                        className="text-red-600 underline"
                      >
                        Xóa
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {activeTab === 'CLAN' && <ClanAndBranchEditor />}
        {activeTab === 'NEWS' && <ChronicleAndNewsEditor />}
        {activeTab === 'SHARE' && <ShareAndImportPanel onImportMembers={handleImportExcel} />}
      </main>

      <MemberFormModal
        isOpen={isMemberModalOpen}
        initialData={editingMember}
        branches={db.branches}
        allMembers={db.members.map((m) => ({
          id: m.id!,
          fullName: m.fullName,
          generation: m.generation,
          gender: m.gender,
        }))}
        onClose={() => {
          setIsMemberModalOpen(false);
          setEditingMember(null);
        }}
        onSave={handleSaveMember}
      />
    </div>
  );
}
