import React, { useState } from 'react';
import * as XLSX from 'xlsx';

export const ShareAndImportPanel: React.FC<{ onImportMembers: (rows: any[]) => void }> = ({ onImportMembers }) => {
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<'VIEWER' | 'EDITOR'>('VIEWER');
  const [permissions, setPermissions] = useState([
    { email: 'nguyenvanb@gmail.com', role: 'EDITOR', branch: 'Chi Nhất' },
    { email: 'tranthic@gmail.com', role: 'VIEWER', branch: 'Toàn tộc' },
  ]);

  const handleExcelUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      const workbook = XLSX.read(evt.target?.result, { type: 'binary' });
      const jsonRows = XLSX.utils.sheet_to_json(workbook.Sheets[workbook.SheetNames[0]]);
      onImportMembers(jsonRows);
      alert(`Đã nhập thành công ${jsonRows.length} thành viên từ file Excel!`);
    };
    reader.readAsBinaryString(file);
  };

  const handleAddPermission = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setPermissions([...permissions, { email, role, branch: 'Toàn tộc' }]);
    setEmail('');
  };

  return (
    <div className="p-4 max-w-4xl mx-auto space-y-6 text-sm">
      <div className="bg-white p-5 rounded-xl shadow border">
        <h2 className="text-lg font-bold text-amber-900 mb-3">🔐 Chia Sẻ & Cấp Quyền Dòng Họ</h2>
        <form onSubmit={handleAddPermission} className="flex flex-wrap gap-2 mb-4">
          <input type="email" required placeholder="Nhập Email người thân..." className="flex-1 border rounded p-2" value={email} onChange={(e) => setEmail(e.target.value)} />
          <select className="border rounded p-2" value={role} onChange={(e) => setRole(e.target.value as any)}>
            <option value="VIEWER">👁️ Chỉ được xem</option>
            <option value="EDITOR">✏️ Được phép chỉnh sửa</option>
          </select>
          <button type="submit" className="bg-blue-700 text-white px-4 py-2 rounded font-semibold">Cấp quyền</button>
        </form>
        <table className="w-full text-left border-collapse">
          <thead><tr className="border-b bg-gray-50"><th className="p-2">Email</th><th className="p-2">Quyền hạn</th><th className="p-2">Phạm vi</th></tr></thead>
          <tbody>
            {permissions.map((p, idx) => (
              <tr key={idx} className="border-b">
                <td className="p-2">{p.email}</td>
                <td className="p-2 font-semibold">{p.role === 'EDITOR' ? '✏️ Được chỉnh sửa' : '👁️ Chỉ xem'}</td>
                <td className="p-2">{p.branch}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="bg-white p-5 rounded-xl shadow border">
        <h2 className="text-lg font-bold text-amber-900 mb-2">📥 Nhập Dữ Liệu Nhanh Từ Excel (.xlsx)</h2>
        <input type="file" accept=".xlsx, .xls" onChange={handleExcelUpload} className="border p-2 rounded w-full bg-amber-50" />
      </div>
    </div>
  );
};
