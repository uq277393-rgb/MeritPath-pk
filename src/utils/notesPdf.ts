import { jsPDF } from 'jspdf';
import {
  GeneratedNotesPayload,
  PdfColorTheme,
  PdfDesignTemplate,
} from '../types/exam';

export interface PdfThemePalette {
  id: PdfColorTheme;
  name: string;
  primary: string;
  accent: string;
  tintBg: string;
  border: string;
  textDark: string;
}

export const PDF_COLOR_THEMES: Record<PdfColorTheme, PdfThemePalette> = {
  emerald: {
    id: 'emerald',
    name: 'Emerald & Navy',
    primary: '#08182e',
    accent: '#047857',
    tintBg: '#ecfdf5',
    border: '#a7f3d0',
    textDark: '#0f172a',
  },
  royal: {
    id: 'royal',
    name: 'Royal Blue',
    primary: '#1e3a8a',
    accent: '#2563eb',
    tintBg: '#eff6ff',
    border: '#bfdbfe',
    textDark: '#0f172a',
  },
  maroon: {
    id: 'maroon',
    name: 'Deep Maroon',
    primary: '#7f1d1d',
    accent: '#b91c1c',
    tintBg: '#fef2f2',
    border: '#fecaca',
    textDark: '#1c1917',
  },
  teal: {
    id: 'teal',
    name: 'Teal Slate',
    primary: '#134e4a',
    accent: '#0d9488',
    tintBg: '#f0fdfa',
    border: '#99f6e4',
    textDark: '#0f172a',
  },
  amber: {
    id: 'amber',
    name: 'Warm Amber',
    primary: '#78350f',
    accent: '#d97706',
    tintBg: '#fffbeb',
    border: '#fde68a',
    textDark: '#1c1917',
  },
};

export const PDF_DESIGN_TEMPLATES: {
  id: PdfDesignTemplate;
  name: string;
  description: string;
}[] = [
  {
    id: 'classic',
    name: 'Classic Academic',
    description: 'Formal board-book header, framed sections, and clean numbered layout',
  },
  {
    id: 'modern',
    name: 'Modern Board Cards',
    description: 'Rounded tinted concept cards with color-accent left bars',
  },
  {
    id: 'cheatsheet',
    name: 'Exam Cheat-Sheet',
    description: 'Compact high-density revision layout with bold formula boxes',
  },
  {
    id: 'cornell',
    name: 'Cornell Notebook',
    description: 'Left key-cues strip paired with structured explanation column',
  },
];

function containsArabicOrUrdu(text: string): boolean {
  return /[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF]/.test(text);
}

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const rawParagraphs = String(text || '').split(/\n+/);
  const lines: string[] = [];

  for (const para of rawParagraphs) {
    const trimmed = para.trim();
    if (!trimmed) {
      lines.push('');
      continue;
    }
    const words = trimmed.split(/\s+/);
    let current = '';
    for (const word of words) {
      const candidate = current ? `${current} ${word}` : word;
      if (ctx.measureText(candidate).width <= maxWidth) {
        current = candidate;
      } else {
        if (current) lines.push(current);
        current = word;
      }
    }
    if (current) lines.push(current);
  }
  return lines;
}

/**
 * Generates and directly downloads a crisp, designed A4 PDF using jsPDF + high-DPI Canvas.
 * Supports Unicode Urdu script (RTL), English (LTR), math symbols, selected layout template,
 * and chosen color theme — with ZERO window.open('about:blank') popups.
 */
export function downloadNotesAsCustomPdf(
  notes: GeneratedNotesPayload,
  template: PdfDesignTemplate,
  colorTheme: PdfColorTheme
): string {
  const palette = PDF_COLOR_THEMES[colorTheme] || PDF_COLOR_THEMES.emerald;
  const pageW = 1240;
  const pageH = 1754;
  const marginX = template === 'cornell' ? 74 : 68;
  const contentW = pageW - marginX * 2;
  const bottomLimit = pageH - 86;

  const pages: HTMLCanvasElement[] = [];

  const createNewPage = (isFirst: boolean): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D; y: number } => {
    const canvas = document.createElement('canvas');
    canvas.width = pageW;
    canvas.height = pageH;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D context unavailable for PDF export.');

    // Page Background
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, pageW, pageH);

    // Subtle Classic Border or Modern Accent Strip
    if (template === 'classic') {
      ctx.strokeStyle = palette.primary;
      ctx.lineWidth = 3;
      ctx.strokeRect(28, 28, pageW - 56, pageH - 56);
    } else if (template === 'modern') {
      ctx.fillStyle = palette.primary;
      ctx.fillRect(0, 0, pageW, 14);
    } else if (template === 'cornell') {
      ctx.strokeStyle = palette.border;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(310, isFirst ? 265 : 80);
      ctx.lineTo(310, pageH - 72);
      ctx.stroke();
    }

    let y = 64;
    if (isFirst) {
      // Header Banner
      ctx.fillStyle = palette.primary;
      ctx.beginPath();
      ctx.roundRect(marginX, 46, contentW, 182, template === 'modern' ? 18 : 8);
      ctx.fill();

      ctx.fillStyle = palette.tintBg;
      ctx.font = 'bold 20px "Plus Jakarta Sans", Arial, sans-serif';
      ctx.direction = 'ltr';
      ctx.textAlign = 'left';
      ctx.fillText(
        `MERITPATH PK  |  ${notes.board.toUpperCase()}  |  ${notes.studentClass.toUpperCase()}`,
        marginX + 28,
        88
      );

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 38px "Plus Jakarta Sans", Arial, sans-serif';
      const titleLines = wrapTextLines(ctx, `${notes.subject}: ${notes.topic}`, contentW - 56).slice(0, 2);
      titleLines.forEach((line, i) => {
        ctx.fillText(line, marginX + 28, 138 + i * 44);
      });

      ctx.fillStyle = '#cbd5e1';
      ctx.font = '500 18px "DM Sans", Arial, sans-serif';
      ctx.fillText(notes.boardAlignmentNote.slice(0, 95), marginX + 28, 208);

      y = 264;
    } else {
      ctx.fillStyle = palette.accent;
      ctx.font = 'bold 18px "Plus Jakarta Sans", Arial, sans-serif';
      ctx.direction = 'ltr';
      ctx.textAlign = 'left';
      ctx.fillText(`${notes.subject} — ${notes.topic} (${notes.board})`, marginX, 62);
      ctx.strokeStyle = palette.border;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(marginX, 74);
      ctx.lineTo(pageW - marginX, 74);
      ctx.stroke();
      y = 104;
    }

    pages.push(canvas);
    return { canvas, ctx, y };
  };

  let page = createNewPage(true);

  const ensureSpace = (neededHeight: number) => {
    if (page.y + neededHeight > bottomLimit) {
      page = createNewPage(false);
    }
  };

  const drawTextBlock = (
    text: string,
    x: number,
    maxW: number,
    font: string,
    color: string,
    lineHeight: number
  ) => {
    if (!text.trim()) return;
    page.ctx.font = font;
    page.ctx.fillStyle = color;
    const isRtl = containsArabicOrUrdu(text);
    page.ctx.direction = isRtl ? 'rtl' : 'ltr';
    page.ctx.textAlign = isRtl ? 'right' : 'left';
    const lines = wrapTextLines(page.ctx, text, maxW);
    for (const line of lines) {
      ensureSpace(lineHeight + 4);
      page.ctx.font = font;
      page.ctx.fillStyle = color;
      page.ctx.direction = isRtl ? 'rtl' : 'ltr';
      page.ctx.textAlign = isRtl ? 'right' : 'left';
      const drawX = isRtl ? x + maxW : x;
      page.ctx.fillText(line, drawX, page.y);
      page.y += lineHeight;
    }
    page.ctx.direction = 'ltr';
    page.ctx.textAlign = 'left';
  };

  const drawSectionHeading = (title: string, cueLabel = '') => {
    ensureSpace(56);
    const bodyX = template === 'cornell' ? 336 : marginX;
    const bodyW = template === 'cornell' ? pageW - marginX - 336 : contentW;

    if (template === 'cornell' && cueLabel) {
      page.ctx.fillStyle = palette.accent;
      page.ctx.font = 'bold 18px "Plus Jakarta Sans", Arial, sans-serif';
      const cueLines = wrapTextLines(page.ctx, cueLabel, 210);
      cueLines.forEach((l, i) => {
        page.ctx.fillText(l, marginX, page.y + 24 + i * 24);
      });
    }

    page.ctx.fillStyle = template === 'modern' ? palette.tintBg : palette.primary;
    if (template === 'modern') {
      page.ctx.beginPath();
      page.ctx.roundRect(bodyX, page.y, bodyW, 40, 8);
      page.ctx.fill();
      page.ctx.fillStyle = palette.accent;
      page.ctx.fillRect(bodyX, page.y, 7, 40);
      page.ctx.fillStyle = palette.primary;
    } else {
      page.ctx.fillStyle = palette.tintBg;
      page.ctx.fillRect(bodyX, page.y, bodyW, 38);
      page.ctx.strokeStyle = palette.accent;
      page.ctx.lineWidth = 2;
      page.ctx.beginPath();
      page.ctx.moveTo(bodyX, page.y + 38);
      page.ctx.lineTo(bodyX + bodyW, page.y + 38);
      page.ctx.stroke();
      page.ctx.fillStyle = palette.primary;
    }

    page.ctx.font = 'bold 22px "Plus Jakarta Sans", Arial, sans-serif';
    page.ctx.fillText(title, bodyX + 16, page.y + 27);
    page.y += 56;
  };

  const textStartX = template === 'cornell' ? 336 : marginX + 10;
  const textMaxW = template === 'cornell' ? pageW - marginX - 336 : contentW - 20;

  // 1. Definition
  drawSectionHeading('1. Definition', 'Core Concept');
  drawTextBlock(
    notes.definition.english,
    textStartX,
    textMaxW,
    '500 21px "DM Sans", Arial, sans-serif',
    palette.textDark,
    30
  );
  if (notes.definition.urdu) {
    page.y += 6;
    drawTextBlock(
      notes.definition.urdu,
      textStartX,
      textMaxW,
      '500 22px "DM Sans", "Noto Nastaliq Urdu", Arial, sans-serif',
      palette.accent,
      34
    );
  }
  page.y += 18;

  // 2. Detailed Explanation
  drawSectionHeading('2. Detailed Board Explanation', 'Detailed Study');
  for (const sec of notes.explanation) {
    ensureSpace(80);
    drawTextBlock(
      sec.heading,
      textStartX,
      textMaxW,
      'bold 22px "Plus Jakarta Sans", Arial, sans-serif',
      palette.primary,
      30
    );
    drawTextBlock(
      sec.englishOrMix,
      textStartX,
      textMaxW,
      '400 20px "DM Sans", Arial, sans-serif',
      palette.textDark,
      29
    );
    if (sec.urduSummary) {
      page.y += 4;
      drawTextBlock(
        sec.urduSummary,
        textStartX,
        textMaxW,
        '500 21px "DM Sans", Arial, sans-serif',
        '#334155',
        32
      );
    }
    if (sec.realLifeExample) {
      page.y += 4;
      drawTextBlock(
        `Example: ${sec.realLifeExample}`,
        textStartX,
        textMaxW,
        'italic 19px "DM Sans", Arial, sans-serif',
        palette.accent,
        28
      );
    }
    page.y += 14;
  }

  // 3. Key Points
  drawSectionHeading('3. Key Exam Revision Points', 'Key Points');
  for (let i = 0; i < notes.keyPoints.length; i += 1) {
    const kp = notes.keyPoints[i];
    ensureSpace(50);
    drawTextBlock(
      `• ${kp.point}`,
      textStartX,
      textMaxW,
      '600 20px "DM Sans", Arial, sans-serif',
      palette.textDark,
      28
    );
    if (kp.urduHint) {
      drawTextBlock(
        kp.urduHint,
        textStartX + 16,
        textMaxW - 16,
        '400 20px "DM Sans", Arial, sans-serif',
        '#475569',
        30
      );
    }
    page.y += 6;
  }
  page.y += 14;

  // 4. Maths / Numerical Question Solution
  if (notes.mathsQuestion) {
    drawSectionHeading('4. Solved Maths / Numerical Problem', 'Formula & Steps');
    const mq = notes.mathsQuestion;
    drawTextBlock(
      `${mq.questionTitle}: ${mq.questionText}`,
      textStartX,
      textMaxW,
      'bold 20px "DM Sans", Arial, sans-serif',
      palette.primary,
      29
    );
    if (mq.givenData.length > 0) {
      page.y += 6;
      drawTextBlock(
        `Given Data: ${mq.givenData.join('  |  ')}`,
        textStartX,
        textMaxW,
        '500 19px "JetBrains Mono", monospace',
        '#334155',
        27
      );
    }
    if (mq.formula) {
      page.y += 6;
      drawTextBlock(
        `Formula: ${mq.formula}`,
        textStartX,
        textMaxW,
        'bold 20px "JetBrains Mono", monospace',
        palette.accent,
        28
      );
    }
    page.y += 6;
    mq.steps.forEach((step, idx) => {
      drawTextBlock(
        `Step ${idx + 1}: ${step}`,
        textStartX,
        textMaxW,
        '400 19px "DM Sans", Arial, sans-serif',
        palette.textDark,
        27
      );
    });
    page.y += 6;
    drawTextBlock(
      `Final Answer: ${mq.finalAnswer}`,
      textStartX,
      textMaxW,
      'bold 21px "Plus Jakarta Sans", Arial, sans-serif',
      palette.accent,
      30
    );
    page.y += 14;
  }

  // 5. Short Board Questions
  if (notes.shortQuestions.length > 0) {
    drawSectionHeading('5. Board Exam Short Questions & Answers', 'Self Check');
    notes.shortQuestions.forEach((sq, idx) => {
      ensureSpace(64);
      drawTextBlock(
        `Q${idx + 1}. ${sq.question}`,
        textStartX,
        textMaxW,
        'bold 20px "DM Sans", Arial, sans-serif',
        palette.primary,
        28
      );
      drawTextBlock(
        `Ans: ${sq.answer}`,
        textStartX + 12,
        textMaxW - 12,
        '400 19px "DM Sans", Arial, sans-serif',
        palette.textDark,
        27
      );
      page.y += 8;
    });
  }

  // Draw Footers on all pages
  pages.forEach((canvas, idx) => {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.direction = 'ltr';
    ctx.textAlign = 'left';
    ctx.fillStyle = '#64748b';
    ctx.font = '500 16px "DM Sans", Arial, sans-serif';
    ctx.fillText(
      `Generated by MeritPath PK · ${notes.board} · ${notes.studentClass}`,
      marginX,
      pageH - 42
    );
    ctx.textAlign = 'right';
    ctx.fillText(`Page ${idx + 1} of ${pages.length}`, pageW - marginX, pageH - 42);
  });

  // Compile Canvas pages into crisp A4 PDF and save immediately
  const pdf = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'a4' });
  const a4W = pdf.internal.pageSize.getWidth();
  const a4H = pdf.internal.pageSize.getHeight();

  pages.forEach((canvas, idx) => {
    if (idx > 0) pdf.addPage();
    const imgData = canvas.toDataURL('image/png', 0.95);
    pdf.addImage(imgData, 'PNG', 0, 0, a4W, a4H);
  });

  const slug = `${notes.studentClass}_${notes.subject}_${notes.topic}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 60);
  const fileName = `MeritPath_Notes_${slug || 'study'}.pdf`;
  pdf.save(fileName);
  return fileName;
}
