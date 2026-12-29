import React, { useState } from 'react';

export const ChronicleAndNewsEditor: React.FC = () => {
  const [postType, setPostType] = useState<'PHA_KY' | 'TIN_TUC' | 'SU_KIEN'>('SU_KIEN');
  const [title, setTitle] = useState('');
  const [eventLunarDate, setEventLunarDate] = useState('');
  const [content, setContent] = useState('');
  const [posts, setPosts] = useState([
    { id: 1, type: 'SU_KIEN', title: 'Lễ Tế Xuân & Chạp Mả Dòng Họ', date: '15/01 Âm lịch', content: 'Kính mời toàn thể con cháu nội ngoại tập trung tại Từ đường...' },
  ]);

  const handlePublish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !content) return;
    setPosts([{ id: Date.now(), type: postType, title, date: eventLunarDate, content }, ...posts]);
    setTitle(''); setEventLunarDate(''); setContent('');
  };

  return (
    <div className="p-4 max-w-4xl mx-auto space-y-6">
      <form onSubmit={handlePublish} className="bg-white p-5 rounded-xl shadow border space-y-3 text-sm">
        <h2 className="text-lg font-bold text-amber-900">📜 Soạn Phả Ký / Đăng Bản Tin Sự Kiện Từ Đường</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div>
            <label className="font-semibold block mb-1">Chuyên mục</label>
            <select className="w-full border rounded p-2" value={postType} onChange={(e) => setPostType(e.target.value as any)}>
              <option value="PHA_KY">📖 Phả ký / Văn bia</option>
              <option value="SU_KIEN">📅 Sự kiện Từ đường</option>
              <option value="TIN_TUC">📰 Bản tin dòng họ</option>
            </select>
          </div>
          <div className="md:col-span-2">
            <label className="font-semibold block mb-1">Tiêu đề *</label>
            <input required className="w-full border rounded p-2" value={title} onChange={(e) => setTitle(e.target.value)} />
          </div>
        </div>
        <div><label className="font-semibold block mb-1">Thời gian diễn ra (Âm lịch)</label><input className="w-full border rounded p-2" value={eventLunarDate} onChange={(e) => setEventLunarDate(e.target.value)} /></div>
        <div><label className="font-semibold block mb-1">Nội dung chi tiết *</label><textarea required rows={4} className="w-full border rounded p-2" value={content} onChange={(e) => setContent(e.target.value)} /></div>
        <button type="submit" className="bg-red-800 text-white px-5 py-2 rounded font-semibold">📤 Đăng Lên Sổ Gia Phả</button>
      </form>
      <div className="space-y-3">
        {posts.map((p) => (
          <div key={p.id} className="bg-amber-50 p-4 rounded-lg border border-amber-200">
            <div className="flex justify-between items-center"><span className="font-bold text-amber-950">{p.title}</span><span className="text-xs bg-red-800 text-white px-2 py-0.5 rounded">{p.date}</span></div>
            <p className="text-sm text-gray-700 mt-2 whitespace-pre-line">{p.content}</p>
          </div>
        ))}
      </div>
    </div>
  );
};
