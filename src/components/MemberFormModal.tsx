import React, { useState, useEffect } from 'react';
import { convertSolarToLunar } from '../utils/lunarHelper';

export interface MemberInputData {
  id?: string;
  fullName: string;
  courtesyName: string;
  gender: 'MALE' | 'FEMALE';
  generation: number;
  branchId: string;
  childType: 'BIOLOGICAL' | 'ADOPTED' | 'STEP';
  fatherId: string;
  motherId: string;
  spouses: { spouseId: string; order: number; note: string }[];
  birthSolar: string;
  birthLunar: string;
  isAlive: boolean;
  deathSolar: string;
  deathLunar: string;
  burialPlace: string;
  burialGps: string;
  biography: string;
  meritNotes: string;
}

interface Props {
  isOpen: boolean;
  initialData?: MemberInputData | null;
  branches: { id: string; name: string }[];
  allMembers: { id: string; fullName: string; generation: number; gender: string }[];
  onClose: () => void;
  onSave: (data: MemberInputData) => void;
}

export const MemberFormModal: React.FC<Props> = ({ isOpen, initialData, branches, allMembers, onClose, onSave }) => {
  const [formData, setFormData] = useState<MemberInputData>({
    fullName: '', courtesyName: '', gender: 'MALE', generation: 1, branchId: branches[0]?.id || '',
    childType: 'BIOLOGICAL', fatherId: '', motherId: '', spouses: [], birthSolar: '', birthLunar: '',
    isAlive: true, deathSolar: '', deathLunar: '', burialPlace: '', burialGps: '', biography: '', meritNotes: '',
  });

  useEffect(() => {
    if (initialData) setFormData(initialData);
    else setFormData({
      fullName: '', courtesyName: '', gender: 'MALE', generation: 1, branchId: branches[0]?.id || '',
      childType: 'BIOLOGICAL', fatherId: '', motherId: '', spouses: [], birthSolar: '', birthLunar: '',
      isAlive: true, deathSolar: '', deathLunar: '', burialPlace: '', burialGps: '', biography: '', meritNotes: '',
    });
  }, [initialData, branches, isOpen]);

  const handleBirthSolarChange = (solarVal: string) => {
    const lunar = solarVal ? convertSolarToLunar(solarVal).lunarFullStr : '';
    setFormData({ ...formData, birthSolar: solarVal, birthLunar: lunar });
  };

  const handleDeathSolarChange = (solarVal: string) => {
    const lunar = solarVal ? convertSolarToLunar(solarVal).lunarDateStr : '';
    setFormData({ ...formData, deathSolar: solarVal, deathLunar: lunar });
  };

  const handleGetCurrentGPS = () => {
    if (!navigator.geolocation) return alert('Thiết bị không hỗ trợ GPS');
    navigator.geolocation.getCurrentPosition(
      (pos) => setFormData({ ...formData, burialGps: `${pos.coords.latitude.toFixed(6)},${pos.coords.longitude.toFixed(6)}` }),
      () => alert('Không thể lấy vị trí. Hãy bật quyền GPS.')
    );
  };

  const addSpouseRow = () => {
    setFormData({ ...formData, spouses: [...formData.spouses, { spouseId: '', order: formData.spouses.length + 1, note: '' }] });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-2 overflow-y-auto">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-3xl max-h-[92vh] overflow-y-auto p-5">
        <div className="flex justify-between items-center border-b pb-3 mb-4">
          <h2 className="text-xl font-bold text-amber-900">{initialData?.id ? '✏️ Cập Nhật Thành Viên' : '➕ Thêm Thành Viên Mới'}</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-black text-xl">✕</button>
        </div>

        <form onSubmit={(e) => { e.preventDefault(); onSave(formData); onClose(); }} className="space-y-4 text-sm">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 bg-amber-50/60 p-3 rounded-lg">
            <div>
              <label className="font-semibold block mb-1">Họ và Tên *</label>
              <input required type="text" className="w-full border rounded p-2" value={formData.fullName} onChange={(e) => setFormData({ ...formData, fullName: e.target.value })} />
            </div>
            <div>
              <label className="font-semibold block mb-1">Tên Tự / Hiệu</label>
              <input type="text" className="w-full border rounded p-2" value={formData.courtesyName} onChange={(e) => setFormData({ ...formData, courtesyName: e.target.value })} />
            </div>
            <div>
              <label className="font-semibold block mb-1">Giới tính</label>
              <select className="w-full border rounded p-2" value={formData.gender} onChange={(e) => setFormData({ ...formData, gender: e.target.value as any })}>
                <option value="MALE">Nam (Đinh)</option>
                <option value="FEMALE">Nữ</option>
              </select>
            </div>
            <div>
              <label className="font-semibold block mb-1">Đời thứ *</label>
              <input required type="number" min={1} className="w-full border rounded p-2" value={formData.generation} onChange={(e) => setFormData({ ...formData, generation: Number(e.target.value) })} />
            </div>
            <div>
              <label className="font-semibold block mb-1">Thuộc Chi / Nhánh</label>
              <select className="w-full border rounded p-2" value={formData.branchId} onChange={(e) => setFormData({ ...formData, branchId: e.target.value })}>
                {branches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
              </select>
            </div>
            <div>
              <label className="font-semibold block mb-1">Quan hệ huyết thống</label>
              <select className="w-full border rounded p-2" value={formData.childType} onChange={(e) => setFormData({ ...formData, childType: e.target.value as any })}>
                <option value="BIOLOGICAL">Con ruột</option>
                <option value="ADOPTED">Con nuôi</option>
                <option value="STEP">Con riêng</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 border p-3 rounded-lg">
            <div>
              <label className="font-semibold block mb-1">Cha (Thân phụ)</label>
              <select className="w-full border rounded p-2" value={formData.fatherId} onChange={(e) => setFormData({ ...formData, fatherId: e.target.value })}>
                <option value="">-- Chọn Cha --</option>
                {allMembers.filter((m) => m.gender === 'MALE').map((m) => <option key={m.id} value={m.id}>Đời {m.generation} - {m.fullName}</option>)}
              </select>
            </div>
            <div>
              <label className="font-semibold block mb-1">Mẹ (Thân mẫu)</label>
              <select className="w-full border rounded p-2" value={formData.motherId} onChange={(e) => setFormData({ ...formData, motherId: e.target.value })}>
                <option value="">-- Chọn Mẹ --</option>
                {allMembers.filter((m) => m.gender === 'FEMALE').map((m) => <option key={m.id} value={m.id}>Đời {m.generation} - {m.fullName}</option>)}
              </select>
            </div>
            <div className="md:col-span-2">
              <div className="flex justify-between items-center mb-1">
                <label className="font-semibold">Vợ / Chồng</label>
                <button type="button" onClick={addSpouseRow} className="text-xs bg-amber-700 text-white px-2 py-1 rounded">+ Thêm Vợ/Chồng</button>
              </div>
              {formData.spouses.map((sp, idx) => (
                <div key={idx} className="flex gap-2 mb-2">
                  <input type="number" min={1} className="w-16 border rounded p-1.5 text-center" value={sp.order} onChange={(e) => { const u = [...formData.spouses]; u[idx].order = Number(e.target.value); setFormData({ ...formData, spouses: u }); }} />
                  <select className="flex-1 border rounded p-1.5" value={sp.spouseId} onChange={(e) => { const u = [...formData.spouses]; u[idx].spouseId = e.target.value; setFormData({ ...formData, spouses: u }); }}>
                    <option value="">-- Chọn người phối ngẫu --</option>
                    {allMembers.map((m) => <option key={m.id} value={m.id}>{m.fullName}</option>)}
                  </select>
                  <input type="text" placeholder="Ghi chú" className="w-1/3 border rounded p-1.5" value={sp.note} onChange={(e) => { const u = [...formData.spouses]; u[idx].note = e.target.value; setFormData({ ...formData, spouses: u }); }} />
                </div>
              ))}
            </div>
          </div>

          <div className="border p-3 rounded-lg space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div><label className="font-semibold block mb-1">Ngày sinh Dương lịch</label><input type="date" className="w-full border rounded p-2" value={formData.birthSolar} onChange={(e) => handleBirthSolarChange(e.target.value)} /></div>
              <div><label className="font-semibold block mb-1">Ngày sinh Âm lịch</label><input type="text" className="w-full border rounded p-2 bg-gray-50" value={formData.birthLunar} onChange={(e) => setFormData({ ...formData, birthLunar: e.target.value })} /></div>
            </div>
            <label className="flex items-center gap-2 font-semibold text-red-800 cursor-pointer">
              <input type="checkbox" checked={!formData.isAlive} onChange={(e) => setFormData({ ...formData, isAlive: !e.target.checked })} /> Đã quy tiên (Mất)
            </label>
            {!formData.isAlive && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 bg-red-50/50 p-3 rounded">
                <div><label className="font-semibold block mb-1">Ngày mất Dương lịch</label><input type="date" className="w-full border rounded p-2" value={formData.deathSolar} onChange={(e) => handleDeathSolarChange(e.target.value)} /></div>
                <div><label className="font-semibold block mb-1">Ngày Giỗ Âm lịch</label><input type="text" className="w-full border rounded p-2 font-bold text-red-700" value={formData.deathLunar} onChange={(e) => setFormData({ ...formData, deathLunar: e.target.value })} /></div>
                <div><label className="font-semibold block mb-1">Nơi an táng</label><input type="text" className="w-full border rounded p-2" value={formData.burialPlace} onChange={(e) => setFormData({ ...formData, burialPlace: e.target.value })} /></div>
                <div>
                  <label className="font-semibold block mb-1">Tọa độ GPS Mộ phần</label>
                  <div className="flex gap-1">
                    <input type="text" className="flex-1 border rounded p-2" value={formData.burialGps} onChange={(e) => setFormData({ ...formData, burialGps: e.target.value })} />
                    <button type="button" onClick={handleGetCurrentGPS} className="bg-blue-600 text-white px-2 rounded text-xs">📍 GPS</button>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div><label className="font-semibold block mb-1">Tiểu sử</label><textarea rows={3} className="w-full border rounded p-2" value={formData.biography} onChange={(e) => setFormData({ ...formData, biography: e.target.value })} /></div>
            <div><label className="font-semibold block mb-1">Công đức</label><textarea rows={3} className="w-full border rounded p-2" value={formData.meritNotes} onChange={(e) => setFormData({ ...formData, meritNotes: e.target.value })} /></div>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t">
            <button type="button" onClick={onClose} className="px-4 py-2 border rounded">Hủy bỏ</button>
            <button type="submit" className="px-5 py-2 bg-amber-800 text-white font-bold rounded">💾 Lưu Vào Phả Hệ</button>
          </div>
        </form>
      </div>
    </div>
  );
};
