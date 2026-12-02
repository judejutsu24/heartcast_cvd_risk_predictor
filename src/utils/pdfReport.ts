import { jsPDF } from 'jspdf';
import type { PredictionResult } from '../ml/types.ts';

export function buildCvdReportPdf(
  result: PredictionResult,
  generatedAt: Date = new Date()
): jsPDF {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'pt',
    format: 'letter',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const marginX = 48;
  const contentWidth = pageWidth - marginX * 2;
  let y = 52;

  // Header bar in clinical navy matching HeartCast brand
  doc.setFillColor(31, 43, 91);
  doc.rect(0, 0, pageWidth, 64, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(17);
  doc.text('HeartCast - CVD Risk Assessment Report', marginX, 39);

  y = 92;
  doc.setTextColor(71, 85, 105);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  const timestamp = generatedAt.toISOString().replace('T', ' ').slice(0, 19);
  doc.text(`Date Generated: ${timestamp} UTC`, marginX, y);

  // Prediction Result Summary Box
  y += 20;
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(marginX, y, contentWidth, 74, 4, 4, 'FD');

  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text('Prediction Result', marginX + 14, y + 22);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11);
  doc.text(`Risk Level: ${result.risk.label}`, marginX + 14, y + 42);
  doc.text(
    `10-Year Probability of Developing CVD: ${result.percentageFormatted}`,
    marginX + 14,
    y + 60
  );

  // Patient Information Table (2 columns)
  y += 102;
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text('Patient Information', marginX, y);
  y += 14;
  doc.setDrawColor(226, 232, 240);
  doc.line(marginX, y, marginX + contentWidth, y);
  y += 16;

  const entries = Object.entries(result.patientDisplayRecord);
  const colWidth = contentWidth / 2;
  doc.setFontSize(9.5);

  for (let i = 0; i < entries.length; i += 2) {
    const [k1, v1] = entries[i];
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(71, 85, 105);
    doc.text(`${k1}:`, marginX, y);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(15, 23, 42);
    doc.text(String(v1), marginX + 155, y);

    if (i + 1 < entries.length) {
      const [k2, v2] = entries[i + 1];
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(71, 85, 105);
      doc.text(`${k2}:`, marginX + colWidth, y);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(15, 23, 42);
      doc.text(String(v2), marginX + colWidth + 155, y);
    }
    y += 18;
  }

  // Top Clinical Risk Drivers
  y += 14;
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text('Key Contributing Factors (Log-Odds Impact)', marginX, y);
  y += 16;
  doc.setFontSize(9.5);

  const topDrivers = result.contributions.slice(0, 5);
  for (const item of topDrivers) {
    const sign = item.logOddsImpact >= 0 ? '+' : '';
    const line = `${item.label} (${item.patientValueDisplay}): ${sign}${item.logOddsImpact.toFixed(3)} vs. cohort avg ${item.cohortAverageDisplay}`;
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(30, 41, 59);
    doc.text(`• ${line}`, marginX + 6, y);
    y += 16;
  }

  // Health Recommendations
  y += 14;
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text(`Health Recommendations — ${result.recommendations.heading}`, marginX, y);
  y += 18;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(30, 41, 59);

  for (const rec of result.recommendations.items) {
    const wrapped = doc.splitTextToSize(`• ${rec}`, contentWidth - 8) as string[];
    doc.text(wrapped, marginX + 6, y);
    y += wrapped.length * 14 + 4;
  }

  // Disclaimer Footer
  y += 16;
  doc.setDrawColor(226, 232, 240);
  doc.line(marginX, y, marginX + contentWidth, y);
  y += 16;
  doc.setFont('helvetica', 'italic');
  doc.setFontSize(9);
  doc.setTextColor(100, 116, 139);
  const disclaimer =
    'This prediction is for educational purposes only and should not be used as a substitute for professional medical advice, diagnosis, or treatment. Always consult a qualified healthcare professional for medical concerns.';
  const wrappedDisclaimer = doc.splitTextToSize(disclaimer, contentWidth) as string[];
  doc.text(wrappedDisclaimer, marginX, y);

  return doc;
}

export function downloadCvdReportPdf(result: PredictionResult): void {
  const doc = buildCvdReportPdf(result);
  doc.save('cvd_risk_report.pdf');
}
