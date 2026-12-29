import React, { useState } from 'react';

export const ClanAndBranchEditor: React.FC = () => {
  const [clanProfile, setClanProfile] = useState({
    name: 'Họ Nguyễn Văn - Đại Tộc',
    originPlace: 'Làng Cổ Đô, Xã Thu Bồn, Đà Nẵng',
    ancestralHallAddress: 'Thôn 2, Xã Thu Bồn, Đà Nẵng',
    ancestralHallGps: '15.812345,108.234567',
    clanRules: '1. Kính tổ tôn tông, hiếu thảo cha mẹ.\n2. Anh em hòa thuận, tương trợ lẫn nhau...',
  });

  const [branches, setBranches] = useState([
    { id: 'b1', name: 'Chi Nhất (Trưởng)', parentId: '', note: 'Hậu duệ Cụ Cả' },
    { id: 'b2', name: 'Chi Hai', parentId: '', note: 'Hậu duệ Cụ Thứ' },
  ]);

  const [newBranchName, setNewBranchName] = useState('');
  const [parentBranchId, setParentBranchId] = useState('');

  const handleAddBranch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBranchName.trim()) return;
    setBranches([...branches, { id: Date.now().toString(), name: newBranchName, parentId: parentBranchId, note: '' }]);
    setNewBranchName('');
  };

  return (
    <div className="p-4 max-w-4xl mx-auto space-y-6">
      <div className="bg-white p-5 rounded-xl shadow border border-amber-200">
        <h2 className="text-lg font-bold text-amber-900 mb-3">🏛️ Hồ Sơ Dòng Tộc & Từ Đường</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div><label className="font-semibold block mb-1">Tên Dòng Họ</label><input className="w-full border rounded p-2" value={clanProfile.name} onChange={(e) => setClanProfile({ ...clanProfile, name: e.target.value })} /></div>
          <div><label className="font-semibold block mb-1">Nguyên Quán</label><input className="w-full border rounded p-2" value={clanProfile.originPlace} onChange={(e) => setClanProfile({ ...clanProfile, originPlace: e.target.value })} /></div>
          <div><label className="font-semibold block mb-1">Địa chỉ Từ đường</label><input className="w-full border rounded p-2" value={clanProfile.ancestralHallAddress} onChange={(e) => setClanProfile({ ...clanProfile, ancestralHallAddress: e.target.value })} /></div>
          <div><label className="font-semibold block mb-1">Tọa độ GPS Từ đường</label><input className="w-full border rounded p-2" value={clanProfile.ancestralHallGps} onChange={(e) => setClanProfile({ ...clanProfile, ancestralHallGps: e.target.value })} /></div>
          <div className="md:col-span-2"><label className="font-semibold block mb-1">Tộc Ước / Gia Huấn</label><textarea rows={4} className="w-full border rounded p-2" value={clanProfile.clanRules} onChange={(e) => setClanProfile({ ...clanProfile, clanRules: e.target.value })} /></div>
        </div>
        <button onClick={() => alert('Đã lưu Hồ sơ dòng tộc!')} className="mt-3 bg-amber-800 text-white px-4 py-2 rounded text-sm font-semibold">💾 Lưu Hồ Sơ Dòng Tộc</button>
      </div>

      <div className="bg-white p-5 rounded-xl shadow border border-amber-200">
        <h2 className="text-lg font-bold text-amber-900 mb-3">🌿 Phân Chi & Phân Nhánh</h2>
        <form onSubmit={handleAddBranch} className="flex flex-wrap gap-2 mb-4 text-sm">
          <input type="text" placeholder="Tên Chi / Nhánh mới..." className="flex-1 border rounded p-2" value={newBranchName} onChange={(e) => setNewBranchName(e.target.value)} />
          <select className="border rounded p-2" value={parentBranchId} onChange={(e) => setParentBranchId(e.target.value)}>
            <option value="">-- Là Chi gốc --</option>
            {branches.map((b) => <option key={b.id} value={b.id}>Thuộc: {b.name}</option>)}
          </select>
          <button type="submit" className="bg-green-700 text-white px-4 py-2 rounded font-semibold">+ Tạo Chi/Nhánh</button>
        </form>
        <ul className="divide-y text-sm">
          {branches.map((b) => (
            <li key={b.id} className="py-2 flex justify-between items-center">
              <span className="font-bold text-amber-950">{b.name}</span>
              <button onClick={() => setBranches(branches.filter((item) => item.id !== b.id))} className="text-red-600 text-xs hover:underline">Xóa</button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};
