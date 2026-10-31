import { jsPDF } from 'jspdf';
import { UniversityPYQPaper } from '../data/pyqPapersData';

export function downloadPYQPaperPDF(paper: UniversityPYQPaper, includeSolutions = false): void {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 14;
  const contentWidth = pageWidth - (margin * 2);
  let y = margin;

  const checkPageBreak = (neededHeight: number) => {
    if (y + neededHeight > pageHeight - margin) {
      doc.addPage();
      y = margin;
      drawHeaderSmall();
    }
  };

  const drawHeaderSmall = () => {
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(8);
    doc.setTextColor(100, 100, 100);
    doc.text(`${paper.paperCode} · ${paper.title} (Max Marks: ${paper.totalMarks})`, margin, y);
    y += 5;
    doc.setDrawColor(200, 200, 200);
    doc.setLineWidth(0.3);
    doc.line(margin, y, pageWidth - margin, y);
    y += 5;
  };

  // 1. Institution Banner
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.setTextColor(15, 23, 42); // slate-900
  doc.text(paper.institution.toUpperCase(), pageWidth / 2, y, { align: 'center' });
  y += 5.5;

  doc.setFontSize(11);
  doc.setTextColor(30, 58, 138); // blue-900
  doc.text(paper.title.toUpperCase(), pageWidth / 2, y, { align: 'center' });
  y += 5;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(71, 85, 105);
  doc.text(`${paper.semester} · ${paper.academicYear}`, pageWidth / 2, y, { align: 'center' });
  y += 5;

  // Metadata Bar: Time & Max Marks
  doc.setDrawColor(148, 163, 184);
  doc.setLineWidth(0.4);
  doc.line(margin, y, pageWidth - margin, y);
  y += 4;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(15, 23, 42);
  doc.text(`TIME ALLOWED: ${paper.durationMinutes} MINUTES (1 HOUR)`, margin, y);
  doc.text(`MAXIMUM MARKS: ${paper.totalMarks} MARKS`, pageWidth - margin, y, { align: 'right' });
  y += 4.5;
  doc.line(margin, y, pageWidth - margin, y);
  y += 5;

  // Candidate particulars box
  doc.setFillColor(248, 250, 252);
  doc.roundedRect(margin, y, contentWidth, 10, 1.5, 1.5, 'FD');
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(51, 65, 85);
  doc.text('Candidate Name: _________________________________', margin + 4, y + 6.5);
  doc.text('Roll No: __________________   Date: ____________', pageWidth - margin - 4, y + 6.5, { align: 'right' });
  y += 14;

  // Instructions Box
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(71, 85, 105);
  doc.text('GENERAL INSTRUCTIONS:', margin, y);
  y += 4;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.8);
  doc.setTextColor(100, 116, 139);
  paper.instructions.slice(0, 4).forEach((inst) => {
    const wrapped = doc.splitTextToSize(`• ${inst}`, contentWidth);
    doc.text(wrapped, margin, y);
    y += (wrapped.length * 3.5);
  });
  y += 3;

  doc.setDrawColor(226, 232, 240);
  doc.line(margin, y, pageWidth - margin, y);
  y += 5;

  // Sections
  paper.sections.forEach((sec) => {
    checkPageBreak(25);

    // Section Header Banner
    doc.setFillColor(241, 245, 249);
    doc.roundedRect(margin, y, contentWidth, 7, 1, 1, 'FD');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(30, 41, 59);
    doc.text(sec.sectionTitle, margin + 3, y + 4.8);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(79, 70, 229); // indigo-600
    doc.text(`[${sec.maxMarks} MARKS]`, pageWidth - margin - 3, y + 4.8, { align: 'right' });
    y += 9.5;

    // Section Instruction
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);
    doc.text(sec.sectionInstruction, margin + 2, y);
    y += 5;

    // Questions
    sec.questions.forEach((q) => {
      checkPageBreak(30);

      // Question Number & Marks Badge
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9);
      doc.setTextColor(15, 23, 42);
      doc.text(`${q.questionNumber}:`, margin, y);

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      doc.setTextColor(79, 70, 229);
      doc.text(`[${q.marks} Marks]`, pageWidth - margin, y, { align: 'right' });

      // Question Prompt
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.5);
      doc.setTextColor(30, 41, 59);
      const promptLines = doc.splitTextToSize(q.prompt, contentWidth - 24);
      doc.text(promptLines, margin + 14, y);
      y += (promptLines.length * 4.2) + 2;

      // Optional code snippet
      if (q.codeSnippet) {
        checkPageBreak(20);
        const snippetLines = doc.splitTextToSize(q.codeSnippet, contentWidth - 20);
        const boxHeight = (snippetLines.length * 3.6) + 4;
        doc.setFillColor(248, 250, 252);
        doc.setDrawColor(226, 232, 240);
        doc.roundedRect(margin + 10, y, contentWidth - 10, boxHeight, 1, 1, 'FD');
        doc.setFont('courier', 'normal');
        doc.setFontSize(7.5);
        doc.setTextColor(30, 41, 59);
        doc.text(snippetLines, margin + 14, y + 4);
        y += boxHeight + 3;
      }

      // If solution is requested
      if (includeSolutions) {
        checkPageBreak(30);
        doc.setFillColor(240, 253, 244); // light emerald
        doc.setDrawColor(187, 247, 208);
        const solText = `[MODEL ANSWER]: ${q.modelSolution.summary}\n${q.modelSolution.detailedExplanation}`;
        const solLines = doc.splitTextToSize(solText, contentWidth - 16);
        const solHeight = (solLines.length * 3.4) + 5;
        doc.roundedRect(margin + 8, y, contentWidth - 8, solHeight, 1, 1, 'FD');
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(7.5);
        doc.setTextColor(22, 101, 52);
        doc.text(solLines, margin + 12, y + 4);
        y += solHeight + 4;
      }

      y += 2.5;
    });

    y += 3;
  });

  // Footer on all pages
  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(148, 163, 184);
    doc.text(`Page ${i} of ${totalPages} · SynapseEdu Examination Bureau`, pageWidth / 2, pageHeight - 7, { align: 'center' });
    doc.text(paper.paperCode, margin, pageHeight - 7);
    doc.text(includeSolutions ? 'CONFIDENTIAL WITH MODEL SOLUTIONS' : 'QUESTION PAPER COPY', pageWidth - margin, pageHeight - 7, { align: 'right' });
  }

  doc.save(includeSolutions ? paper.pdfDownloadFilename.replace('.pdf', '_With_Solutions.pdf') : paper.pdfDownloadFilename);
}
