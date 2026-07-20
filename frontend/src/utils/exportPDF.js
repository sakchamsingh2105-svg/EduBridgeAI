import jsPDF from "jspdf";

export function exportPDF(title, content) {
  const pdf = new jsPDF();

  // Remove markdown
  let cleanText = content
    .replace(/#{1,6}\s?/g, "")      // headings
    .replace(/\*\*/g, "")           // bold
    .replace(/\*/g, "• ")           // bullets
    .replace(/`/g, "")
    .replace(/[^\x00-\x7F]/g, "");  // remove emojis

  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(20);
  pdf.text(title, 15, 20);

  pdf.setDrawColor(30, 100, 255);
  pdf.line(15, 25, 195, 25);

  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(11);

  const date = new Date().toLocaleString();

  pdf.text(`Generated: ${date}`, 15, 32);

  const lines = pdf.splitTextToSize(cleanText, 180);

  let y = 42;

  lines.forEach((line) => {
    if (y > 280) {
      pdf.addPage();
      y = 20;
    }

    pdf.text(line, 15, y);
    y += 7;
  });

  pdf.save(`${title}.pdf`);
}