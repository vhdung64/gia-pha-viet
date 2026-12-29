import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { toPng } from 'html-to-image';

export interface MemberBookItem {
  id: string;
  fullName: string;
  courtesyName?: string;
  generation: number;
  branchName: string;
  gender: 'MALE' | 'FEMALE';
  birthLunar?: string;
  deathLunar?: string;
  burialPlace?: string;
  spouseNames?: string;
  biography?: string;
}

export interface ClanBookData {
  clanName: string;
  originPlace: string;
  ancestralHallAddress: string;
  clanRules: string;
  members: MemberBookItem[];
  chronicles: { title: string; dateLunar: string; content: string }[];
}

export async function exportGiaPhaBookletA4(
  clanData: ClanBookData,
  treeElement: HTMLElement | null
) {
  const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const margin = { top: 20, right: 15, bottom: 20, left: 20 };
  const pageWidth = 210;
  const pageHeight = 297;
  const contentWidth = pageWidth - margin.left - margin.right;
  const contentHeight = pageHeight - margin.top - margin.bottom;

  const drawPageFrame = (pageNum: number, sectionTitle: string) => {
    pdf.setDrawColor(139, 69, 19);
    pdf.setLineWidth(0.5);
    pdf.rect(margin.left - 3, margin.top - 5, contentWidth + 6, contentHeight + 8);
    pdf.setFontSize(9);
    pdf.setTextColor(120, 113, 108);
    pdf.text(`${clanData.clanName.toUpperCase()} - ${sectionTitle}`, margin.left, 12);
    pdf.text(`- Trang ${pageNum} -`, pageWidth / 2, pageHeight - 10, { align: 'center' });
  };

  pdf.setDrawColor(153, 27, 27);
  pdf.setLineWidth(1.5);
  pdf.rect(18, 15, 177, 267);
  pdf.setLineWidth(0.5);
  pdf.rect(20, 17, 173, 263);

  pdf.setTextColor(153, 27, 27);
  pdf.setFontSize(26);
  pdf.text('GIA PHA DONG TOC', pageWidth / 2 + 2.5, 75, { align: 'center' });
  pdf.setFontSize(22);
  pdf.setTextColor(30, 58, 138);
  pdf.text(clanData.clanName.toUpperCase(), pageWidth / 2 + 2.5, 95, { align: 'center' });

  pdf.setFontSize(12);
  pdf.setTextColor(68, 64, 60);
  pdf.text(`Nguyen quan: ${clanData.originPlace}`, pageWidth / 2 + 2.5, 130, { align: 'center' });
  pdf.text(`Tu duong: ${clanData.ancestralHallAddress}`, pageWidth / 2 + 2.5, 140, { align: 'center' });
  pdf.setFontSize(11);
  pdf.text(`Luu hanh noi bo - Xuat ban nam ${new Date().getFullYear()}`, pageWidth / 2 + 2.5, 255, { align: 'center' });

  pdf.addPage();
  drawPageFrame(2, 'Ho So Dong Toc');
  pdf.setFontSize(16);
  pdf.setTextColor(153, 27, 27);
  pdf.text('PHAN I: LUOC SU & TOC UOC', margin.left, 28);
  pdf.setFontSize(11);
  pdf.setTextColor(28, 25, 23);
  const splitRules = pdf.splitTextToSize(clanData.clanRules, contentWidth);
  pdf.text(splitRules, margin.left, 40);

  if (treeElement) {
    const imgData = await toPng(treeElement, { pixelRatio: 2, backgroundColor: '#ffffff' });
    const imgProps = pdf.getImageProperties(imgData);
    const scaledWidth = contentWidth;
    const scaledHeight = (imgProps.height * scaledWidth) / imgProps.width;
    const totalTreePages = Math.ceil(scaledHeight / (contentHeight - 15));

    for (let i = 0; i < totalTreePages; i++) {
      pdf.addPage();
      const currentPage = pdf.getNumberOfPages();
      drawPageFrame(currentPage, `So Do Pha He (Phan ${i + 1}/${totalTreePages})`);
      if (i === 0) {
        pdf.setFontSize(16);
        pdf.setTextColor(153, 27, 27);
        pdf.text('PHAN II: DO HINH PHA HE', margin.left, 28);
      }
      const yOffset = margin.top + (i === 0 ? 12 : 2) - i * (contentHeight - 15);
      pdf.addImage(imgData, 'PNG', margin.left, yOffset, scaledWidth, scaledHeight);
      pdf.setFillColor(255, 255, 255);
      pdf.rect(0, 0, pageWidth, margin.top - 5, 'F');
      pdf.rect(0, pageHeight - margin.bottom + 3, pageWidth, margin.bottom, 'F');
      drawPageFrame(currentPage, `So Do Pha He (Phan ${i + 1}/${totalTreePages})`);
    }
  }

  pdf.addPage();
  drawPageFrame(pdf.getNumberOfPages(), 'Pha He Chi Tiet');
  pdf.setFontSize(16);
  pdf.setTextColor(153, 27, 27);
  pdf.text('PHAN III: DANH LUC PHA HE CAC DOI', margin.left, 28);

  const tableRows = clanData.members.map((m) => [
    `Doi ${m.generation}\n(${m.branchName})`,
    `${m.fullName}${m.courtesyName ? `\nTu: ${m.courtesyName}` : ''}`,
    m.spouseNames || '-',
    `Sinh: ${m.birthLunar || '?'}\nGio: ${m.deathLunar || 'Con song'}`,
    `${m.burialPlace || ''}\n${m.biography || ''}`,
  ]);

  autoTable(pdf, {
    startY: 34,
    margin: { left: margin.left, right: margin.right, top: margin.top, bottom: margin.bottom },
    head: [['Doi / Chi', 'Ho Ten & Ten Tu', 'Vo / Chong', 'Ngay Sinh / Gio AL', 'Mo Phan & Tieu Su']],
    body: tableRows,
    styles: { fontSize: 9, cellPadding: 2.5, overflow: 'linebreak' },
    headStyles: { fillColor: [153, 27, 27], textColor: 255 },
    alternateRowStyles: { fillColor: [254, 243, 199] },
    didDrawPage: () => drawPageFrame(pdf.getNumberOfPages(), 'Pha He Chi Tiet'),
  });

  pdf.addPage();
  let cursorY = 36;
  drawPageFrame(pdf.getNumberOfPages(), 'Pha Ky Dong Toc');
  pdf.setFontSize(16);
  pdf.setTextColor(153, 27, 27);
  pdf.text('PHAN IV: PHA KY & SU KIEN TU DUONG', margin.left, 28);

  clanData.chronicles.forEach((post) => {
    if (cursorY > pageHeight - 40) {
      pdf.addPage();
      drawPageFrame(pdf.getNumberOfPages(), 'Pha Ky Dong Toc');
      cursorY = 28;
    }
    pdf.setFontSize(12);
    pdf.setTextColor(30, 58, 138);
    pdf.text(`• ${post.title} (${post.dateLunar})`, margin.left, cursorY);
    cursorY += 6;
    pdf.setFontSize(10);
    pdf.setTextColor(28, 25, 23);
    const lines = pdf.splitTextToSize(post.content, contentWidth);
    pdf.text(lines, margin.left, cursorY);
    cursorY += lines.length * 5 + 6;
  });

  pdf.save(`Sach_Gia_Pha_${clanData.clanName.replace(/\s+/g, '_')}_A4.pdf`);
}
