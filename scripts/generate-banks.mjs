import fs from "node:fs";

const roundNumber = (n) => {
  const rounded = Math.round((Number(n) + Number.EPSILON) * 100) / 100;
  return Object.is(rounded, -0) ? 0 : rounded;
};

const ar = (n) => String(roundNumber(n)).replace(/\d/g, (d) => "٠١٢٣٤٥٦٧٨٩"[Number(d)]);

function realDistractors(correct) {
  const generic = ["لا شيء من ذلك", "كل الخيارات صحيحة", "لا يمكن تحديدها"];
  const plain = String(correct)
    .replace(/٫/g, ".")
    .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)));
  if (plain.includes("/")) return generic;
  const match = plain.match(/-?\d+(?:\.\d+)?/);
  if (!match) return generic;
  const value = Number(match[0]);
  if (!Number.isFinite(value)) return generic;
  return [value + 1, value - 1, value + 2, value * 2, value / 2, value + 10].map((n) => ar(n));
}

function arrange(correct, wrongs, seed) {
  const unique = [...new Set([correct, ...wrongs, ...realDistractors(correct)])];
  const items = unique.slice(0, 4);
  const shifted = [0, 1, 2, 3].map((i) => items[(i + (seed % 4)) % 4]);
  return { options: shifted, correctIndex: (4 - (seed % 4)) % 4 };
}

function chapter(id, title, skillId, templates) {
  const questions = [];
  templates.forEach((template, templateIndex) => {
    for (let variant = 0; variant < 2; variant += 1) {
      const item = template(variant);
      const arranged = arrange(item.correct, item.wrongs, templateIndex * 2 + variant + 1);
      questions.push({
        id: `${id}-q${questions.length + 1}`,
        bank: "tahsili-math",
        topic: title,
        skillId,
        questionText: item.text,
        options: arranged.options,
        correctIndex: arranged.correctIndex,
        explanation: item.explanation,
        difficulty: item.difficulty ?? "متوسط",
      });
    }
  });
  return questions;
}

const chapters = [
  {
    id: "math-logic",
    title: "المنطق الرياضي والهندسة",
    skillId: "tahsili-math-logic",
    templates: [
      (v) => {
        const a = [30, 45][v];
        return {
          text: `زاويتان متتامتان، قياس إحداهما ${ar(a)}°. ما قياس الزاوية الأخرى؟`,
          correct: `${ar(90 - a)}°`,
          wrongs: [`${ar(180 - a)}°`, `${ar(a)}°`, `${ar(90 - a + 10)}°`],
          explanation: `الزاويتان المتتامتان مجموعهما ٩٠°. نطرح المعطى: ٩٠ − ${ar(a)} = ${ar(90 - a)}.`,
          difficulty: "أساسي",
        };
      },
      (v) => {
        const a = [110, 125][v];
        return {
          text: `زاويتان متكاملتان بالتجاور، قياس إحداهما ${ar(a)}°. ما قياس الأخرى؟`,
          correct: `${ar(180 - a)}°`,
          wrongs: [`${ar(90 - a)}°`, `${ar(a)}°`, `${ar(180 - a - 10)}°`],
          explanation: `المتكاملتان بالتجاور مجموعهما ١٨٠°. ١٨٠ − ${ar(a)} = ${ar(180 - a)}.`,
        };
      },
      (v) =>
        v === 0
          ? {
              text: "ما نقيض العبارة: «س صحيح وص خاطئ»؟",
              correct: "س خاطئ أو ص صحيح",
              wrongs: ["س خاطئ وص صحيح", "س صحيح أو ص خاطئ", "س صحيح وص صحيح"],
              explanation: "نقيض (س وص) = (لا س) أو (لا ص). نقيض «ص خاطئ» هو «ص صحيح»، فالنتيجة: س خاطئ أو ص صحيح.",
            }
          : {
              text: "ما نقيض العبارة: «س صحيح أو ص خاطئ»؟",
              correct: "س خاطئ وص صحيح",
              wrongs: ["س خاطئ أو ص صحيح", "س صحيح وص خاطئ", "س صحيح أو ص صحيح"],
              explanation: "نقيض (س أو ص) = (لا س) و(لا ص). إذن يصبح كل طرف معكوسًا مع تحويل «أو» إلى «و».",
            },
      (v) =>
        v === 0
          ? {
              text: "ما العكس النقيض للعبارة: «إذا كان س صحيحًا فإن ص صحيحة»؟",
              correct: "إذا كانت ص خاطئة فإن س خاطئة",
              wrongs: ["إذا كانت ص صحيحة فإن س صحيحة", "إذا كان س خاطئًا فإن ص خاطئة", "إذا كانت ص خاطئة فإن س صحيحة"],
              explanation: "العكس النقيض للقضية «س ⇒ ص» هو «لا ص ⇒ لا س»، وهو يكافئ القضية الأصلية دائمًا.",
            }
          : {
              text: "أي عبارة تكافئ «لا (س وص)»؟",
              correct: "س خاطئ أو ص خاطئ",
              wrongs: ["س صحيح وص صحيح", "س خاطئ وص خاطئ", "س صحيح أو ص صحيح"],
              explanation: "قاعدة دي مورجان: نفي الاجتماع يساوي اجتماع النفي مع تحويل «و» إلى «أو».",
            },
      (v) => {
        const a = [65, 40][v];
        return {
          text: `تقاطع خطان فكان قياس إحدى زوايا التقاطع ${ar(a)}°. ما قياس الزاوية المقابلة لها بالرأس؟`,
          correct: `${ar(a)}°`,
          wrongs: [`${ar(180 - a)}°`, `${ar(90 - a)}°`, `${ar(2 * a)}°`],
          explanation: "الزوايا المتقابلة بالرأس متساوية، إذن قياسها نفس المعطى.",
          difficulty: "أساسي",
        };
      },
      (v) => {
        const a = [70, 55][v];
        const b = [45, 65][v];
        return {
          text: ` حول نقطة ثلاث زوايا متجاورة، قياس اثنتين منها ${ar(a)}° و${ar(b)}°. ما قياس الثالثة؟`,
          correct: `${ar(360 - a - b)}°`,
          wrongs: [`${ar(180 - a - b)}°`, `${ar(360 - a + b)}°`, `${ar(a + b)}°`],
          explanation: `مجموع الزوايا حول نقطة ٣٦٠°. نطرح الزاويتين المعطاتين: ٣٦٠ − ${ar(a)} − ${ar(b)}.`,
          difficulty: "متقدم",
        };
      },
    ],
  },
  {
    id: "math-triangles",
    title: "المثلثات والمضلعات",
    skillId: "tahsili-math-triangles",
    templates: [
      (v) => {
        const [a, b] = [[50, 60], [75, 40]][v];
        return {
          text: `في مثلث قياس زاويتين ${ar(a)}° و${ar(b)}°. ما قياس الزاوية الثالثة؟`,
          correct: `${ar(180 - a - b)}°`,
          wrongs: [`${ar(a + b)}°`, `${ar(180 - a)}°`, `${ar(90 - b)}°`],
          explanation: `مجموع زوايا المثلث ١٨٠°. الزاوية الثالثة = ١٨٠ − ${ar(a)} − ${ar(b)} = ${ar(180 - a - b)}.`,
          difficulty: "أساسي",
        };
      },
      (v) => {
        const a = [80, 100][v];
        return {
          text: `مثلث متساوي الساقين قياس زاوية رأسه ${ar(a)}°. ما قياس كل زاوية من زاويتي القاعدة؟`,
          correct: `${ar((180 - a) / 2)}°`,
          wrongs: [`${ar(180 - a)}°`, `${ar(a)}°`, `${ar((180 - a) / 3)}°`],
          explanation: "زاويتا القاعدة متساويتان. نطرح زاوية الرأس من ١٨٠ ثم نقسم على ٢.",
        };
      },
      (v) => {
        const [a, b] = [[45, 55], [60, 50]][v];
        return {
          text: `قياس الزاوية الخارجية لمثلث يساوي ${ar(a + b)}°. إذا كانت إحدى الزوايا الداخلية البعيدة ${ar(a)}°، فما الأخرى؟`,
          correct: `${ar(b)}°`,
          wrongs: [`${ar(a)}°`, `${ar(180 - a - b)}°`, `${ar(a + b)}°`],
          explanation: `الزاوية الخارجية تساوي مجموع الزوايا الداخلية البعيدة عنها: ${ar(a)} + س = ${ar(a + b)}.`,
        };
      },
      (v) => {
        const n = [5, 7][v];
        return {
          text: `ما مجموع زوايا مضلع منتظم له ${ar(n)} أضلاع؟`,
          correct: `${ar((n - 2) * 180)}°`,
          wrongs: [`${ar(n * 180)}°`, `${ar((n - 1) * 180)}°`, `${ar(360 / n)}°`],
          explanation: `مجموع زوايا مضلع من عدد أضلاعه ن هو (ن − ٢) × ١٨٠ = (${ar(n)} − ٢) × ١٨٠ = ${ar((n - 2) * 180)}°.`,
        };
      },
      (v) => {
        const n = [5, 6][v];
        const each = (n - 2) * 180 / n;
        return {
          text: `ما قياس الزاوية الداخلية في مضلع منتظم له ${ar(n)} أضلاع؟`,
          correct: `${ar(each)}°`,
          wrongs: [`${ar(360 / n)}°`, `${ar((n - 2) * 180)}°`, `${ar(each + 10)}°`],
          explanation: `نحسب المجموع (ن − ٢) × ١٨٠ ثم نقسم على عدد الأضلاع: ${ar((n - 2) * 180)} ÷ ${ar(n)} = ${ar(each)}°.`,
        };
      },
      (v) => {
        const n = [5, 8][v];
        return {
          text: `ما قياس الزاوية الخارجية لمضلع منتظم له ${ar(n)} أضلاع؟`,
          correct: `${ar(360 / n)}°`,
          wrongs: [`${ar((n - 2) * 180 / n)}°`, `${ar(360)}°`, `${ar(180 / n)}°`],
          explanation: "مجموع الزوايا الخارجية لمضلع منتظم ٣٦٠°، والزاوية الواحدة = ٣٦٠ ÷ عدد الأضلاع.",
          difficulty: "أساسي",
        };
      },
      (v) => {
        const a = [35, 20][v];
        return {
          text: `في مثلث قائم الزاوية قياس إحدى الزوايا الحادة ${ar(a)}°. ما قياس الأخرى؟`,
          correct: `${ar(90 - a)}°`,
          wrongs: [`${ar(180 - a)}°`, `${ar(a)}°`, `${ar(90 + a)}°`],
          explanation: `الزاوية القائمة ٩٠°، لذا مجموع الزاويتين الحادتين ٩٠°. ٩٠ − ${ar(a)}.`,
          difficulty: "أساسي",
        };
      },
    ],
  },
  {
    id: "math-quadrilaterals",
    title: "الأشكال الرباعية والتشابه والتحويلات",
    skillId: "tahsili-math-quadrilaterals",
    templates: [
      (v) => {
        const a = [70, 110][v];
        return {
          text: `في متوازي الأضلاع قياس إحدى الزوايا ${ar(a)}°. ما قياس الزاوية المجاورة لها؟`,
          correct: `${ar(180 - a)}°`,
          wrongs: [`${ar(a)}°`, `${ar(90 - a)}°`, `${ar(2 * a)}°`],
          explanation: "الزوايا المتجاورة في متوازي الأضلاع متكاملتان بالتجاور، مجموعهما ١٨٠°.",
        };
      },
      (v) => {
        const a = [65, 120][v];
        return {
          text: `في متوازي الأضلاع قياس إحدى الزوايا ${ar(a)}°. ما قياس الزاوية المقابلة لها؟`,
          correct: `${ar(a)}°`,
          wrongs: [`${ar(180 - a)}°`, `${ar(90 - a)}°`, `${ar(a / 2)}°`],
          explanation: "الزوايا المتقابلة في متوازي الأضلاع متساوية.",
          difficulty: "أساسي",
        };
      },
      (v) => {
        const [k, a] = [[2, 7], [3, 5]][v];
        return {
          text: `مثلثان متشابهان نسبة التشابه بينهما ${ar(k)}. إذا كان طول ضلع في الصغير ${ar(a)} سم، فما طول الضلع المناظر في الكبير؟`,
          correct: `${ar(k * a)} سم`,
          wrongs: [`${ar(a / k)} سم`, `${ar(a + k)} سم`, `${ar(k * k * a)} سم`],
          explanation: `نضرب طول الضلع في نسبة التشابه: ${ar(a)} × ${ar(k)} = ${ar(k * a)} سم.`,
        };
      },
      (v) => {
        const k = [2, 3][v];
        return {
          text: `نسبة أطوال مثلثين متشابهين ${ar(k)}:١. ما نسبة مساحتيهما؟`,
          correct: `${ar(k * k)}:١`,
          wrongs: [`${ar(k)}:١`, `${ar(2 * k)}:١`, `${ar(k + 2)}:١`],
          explanation: "نسبة المساحات للمجسمات المتشابهة تساوي مربع نسبة الأطوال.",
        };
      },
      (v) => {
        const [a, b] = [[3, -4], [5, 2]][v];
        return {
          text: `انعكست النقطة (${ar(a)}، ${ar(b)}) حول محور السينات. ما إحداثيات صورتها؟`,
          correct: `(${ar(a)}، ${ar(-b)})`,
          wrongs: [`(${ar(-a)}، ${ar(b)})`, `(${ar(-a)}، ${ar(-b)})`, `(${ar(b)}، ${ar(a)})`],
          explanation: "الانعكاس حول محور السينات يبقي الإحداثي س ويغير إشارة الإحداثي ص.",
        };
      },
      (v) => {
        const [a, b] = [[2, 3], [1, 4]][v];
        return {
          text: `أُديرت النقطة (${ar(a)}، ${ar(b)}) دورانًا بزاوية ٩٠° عكس عقارب الساعة حول نقطة الأصل. ما صورتها؟`,
          correct: `(${ar(-b)}، ${ar(a)})`,
          wrongs: [`(${ar(b)}، ${ar(-a)})`, `(${ar(-a)}، ${ar(-b)})`, `(${ar(a)}، ${ar(-b)})`],
          explanation: "قاعدة الدوران ٩٠° عكس عقارب الساعة: (س، ص) ← (−ص، س).",
          difficulty: "متقدم",
        };
      },
      (v) => {
        const [a, b] = [[6, 10], [8, 14]][v];
        return {
          text: `قاعدتا شبه منحرف طولهما ${ar(a)} سم و${ar(b)} سم. ما طول الخط الموصل لمنتصفي ضلعيه غير المتوازيين؟`,
          correct: `${ar((a + b) / 2)} سم`,
          wrongs: [`${ar(a + b)} سم`, `${ar((b - a) / 2)} سم`, `${ar(b)} سم`],
          explanation: "الخط الموصل لمنتصفي الضلعين غير المتوازيين يساوي نصف مجموع القاعدتين.",
        };
      },
    ],
  },
  {
    id: "math-circles",
    title: "الدائرة",
    skillId: "tahsili-math-circles",
    templates: [
      (v) => {
        const r = [7, 14][v];
        return {
          text: `نصف قطر دائرة ${ar(r)} سم. ما محيطها بدلالة π؟`,
          correct: `${ar(2 * r)}π سم`,
          wrongs: [`${ar(r)}π سم`, `${ar(r * r)}π سم`, `${ar(4 * r)}π سم`],
          explanation: `محيط الدائرة = ٢πن، أي ٢ × π × ${ar(r)} = ${ar(2 * r)}π.`,
          difficulty: "أساسي",
        };
      },
      (v) => {
        const r = [3, 5][v];
        return {
          text: `نصف قطر دائرة ${ar(r)} سم. ما مساحتها بدلالة π؟`,
          correct: `${ar(r * r)}π سم²`,
          wrongs: [`${ar(2 * r)}π سم²`, `${ar(r)}π سم²`, `${ar(r + 2)}π سم²`],
          explanation: `المساحة = πن² = π × ${ar(r)}² = ${ar(r * r)}π.`,
          difficulty: "أساسي",
        };
      },
      (v) => {
        const r = [9, 12][v];
        return {
          text: `محيط دائرة ${ar(2 * r)}π سم. ما نصف قطرها؟`,
          correct: `${ar(r)} سم`,
          wrongs: [`${ar(2 * r)} سم`, `${ar(r / 2)} سم`, `${ar(r * r)} سم`],
          explanation: `من قانون المحيط ٢πن نحصل على ن = المحيط ÷ ٢π = ${ar(2 * r)} ÷ ٢ = ${ar(r)}.`,
        };
      },
      (v) => {
        const [r, deg] = [[18, 60], [12, 90]][v];
        const arc = (deg / 360) * 2 * r;
        return {
          text: `في دائرة نصف قطرها ${ar(r)} سم، قياس زاوية مركزية ${ar(deg)}°. ما طول القوس المقابل؟`,
          correct: `${ar(arc)}π سم`,
          wrongs: [`${ar(2 * r)}π سم`, `${ar(r * deg / 180)}π سم`, `${ar(r)}π سم`],
          explanation: `طول القوس = (زاوية ÷ ٣٦٠) × محيط الدائرة = (${ar(deg)} ÷ ٣٦٠) × ${ar(2 * r)}π = ${ar(arc)}π.`,
          difficulty: "متقدم",
        };
      },
      (v) => {
        const [r, deg] = [[6, 60], [12, 30]][v];
        const area = (deg / 360) * r * r;
        return {
          text: `زاوية مركزية قدرها ${ar(deg)}° في دائرة نصف قطرها ${ar(r)} سم. ما مساحة القطاع؟`,
          correct: `${ar(area)}π سم²`,
          wrongs: [`${ar(r * r)}π سم²`, `${ar(r * deg / 180)}π سم²`, `${ar(2 * area)}π سم²`],
          explanation: `مساحة القطاع = (زاوية ÷ ٣٦٠) × πن² = ${ar(area)}π سم².`,
          difficulty: "متقدم",
        };
      },
      (v) => {
        const a = [50, 80][v];
        return {
          text: `قياس زاوية مركزية ${ar(a * 2)}°. ما قياس الزاوية المحاطة التي تشاهد نفس القوس؟`,
          correct: `${ar(a)}°`,
          wrongs: [`${ar(2 * a)}°`, `${ar(180 - a)}°`, `${ar(a / 2)}°`],
          explanation: "الزاوية المحاطة تساوي نصف الزاوية المركزية التي تشاهد نفس القوس.",
        };
      },
      (v) => {
        const r = [5, 8][v];
        return {
          text: `مماس يلمس دائرة نصف قطرها ${ar(r)} سم عند نقطة التماس. ما الزاوية بين المماس ونصف القطر عند تلك النقطة؟`,
          correct: "٩٠°",
          wrongs: ["٤٥°", "١٨٠°", "٦٠°"],
          explanation: "المماس عمودي على نصف القطر عند نقطة التماس دائمًا.",
          difficulty: "أساسي",
        };
      },
    ],
  },
  {
    id: "math-functions",
    title: "الدوال والمتباينات والمصفوفات",
    skillId: "tahsili-math-functions",
    templates: [
      (v) => {
        const [a, b, x] = [[2, 3, 4], [3, -2, 5]][v];
        const val = a * x + b;
        return {
          text: `إذا كانت د(س) = ${ar(a)}س ${b < 0 ? "−" : `+`} ${ar(Math.abs(b))}، فما قيمة د(${ar(x)})؟`,
          correct: ar(val),
          wrongs: [ar(a * x), ar(val + 1), ar(val - 2)],
          explanation: `نعوّض: د(${ar(x)}) = ${ar(a)} × ${ar(x)} ${b < 0 ? "−" : `+`} ${ar(Math.abs(b))} = ${ar(val)}.`,
          difficulty: "أساسي",
        };
      },
      (v) => {
        const [a, b, c] = [[2, 4, 10], [3, 1, 13]][v];
        const bound = (c - b) / a;
        return {
          text: `حلّ المتباينة: ${ar(a)}س ${b < 0 ? "−" : `+`} ${ar(Math.abs(b))} > ${ar(c)}`,
          correct: `س > ${ar(bound)}`,
          wrongs: [`س < ${ar(bound)}`, `س > ${ar(c - b)}`, `س > ${ar(bound + 1)}`],
          explanation: `نطرح ${ar(b)} ثم نقسم على ${ar(a)} الموجب فلا يتغير اتجاه المتباينة: س > ${ar(bound)}.`,
        };
      },
      (v) => {
        const a = [3, -2][v];
        return {
          text: `ما القيمة المستبعدة من مجال الدالة د(س) = ١ / (س ${a < 0 ? "+" : `−`} ${ar(Math.abs(a))})؟`,
          correct: ar(a),
          wrongs: [ar(-a), "٠", ar(a + 1)],
          explanation: `المقام لا يساوي صفرًا: س ${a < 0 ? "+" : `−`} ${ar(Math.abs(a))} ≠ ٠، إذن س ≠ ${ar(a)}.`,
        };
      },
      (v) => {
        const [a, b, c, d] = [[3, 2, 5, 4], [2, 5, 3, 1]][v];
        return {
          text: `مصفوفة بصفين: (${ar(a)}، ${ar(b)}) في الصف الأول و(${ar(c)}، ${ar(d)}) في الصف الثاني. ما محددها؟`,
          correct: ar(a * d - b * c),
          wrongs: [ar(a * d + b * c), ar(a * c - b * d), ar(a + b + c + d)],
          explanation: `محدد مصفوفة ٢×٢ = أ×د − ب×ج = ${ar(a * d)} − ${ar(b * c)} = ${ar(a * d - b * c)}.`,
        };
      },
      (v) => {
        const [x1, y1, x2, y2] = [[1, 2, 4, 8], [2, 1, 6, 9]][v];
        const slope = (y2 - y1) / (x2 - x1);
        return {
          text: `ما ميل الخط المار بالنقطتين (${ar(x1)}، ${ar(y1)}) و(${ar(x2)}، ${ar(y2)})؟`,
          correct: ar(slope),
          wrongs: [ar(1 / slope), ar(y2 - y1), ar(x2 - x1)],
          explanation: `الميل = (ص₂ − ص₁) ÷ (س₂ − س₁) = ${ar(y2 - y1)} ÷ ${ar(x2 - x1)} = ${ar(slope)}.`,
        };
      },
      (v) => {
        const [a, b] = [[3, 5], [4, 2]][v];
        return {
          text: `إذا كانت أ = [${ar(a)}، ${ar(b)}] و ب = [١، ٢]، فما العنصر الثاني في أ + ب؟`,
          correct: ar(b + 2),
          wrongs: [ar(a + 1), ar(b - 2), ar(a + b)],
          explanation: `جمع المصفوفات يتم عنصرًا بعنصر: العنصر الثاني = ${ar(b)} + ٢ = ${ar(b + 2)}.`,
        };
      },
      (v) => {
        const b = [5, -3][v];
        return {
          text: `تقطع الدالة د(س) = ٢س ${b < 0 ? "−" : `+`} ${ar(Math.abs(b))} محور الصادات عند أي نقطة؟`,
          correct: `(٠، ${ar(b)})`,
          wrongs: [`(${ar(b)}، ٠)`, `(٠، ${ar(-b)})`, "(٠، ٢)"],
          explanation: `عند التقاطع مع محور الصادات نضع س = ٠، فتكون ص = ${ar(b)}.`,
        };
      },
    ],
  },
  {
    id: "math-polynomials",
    title: "كثيرات الحدود ودوالها",
    skillId: "tahsili-math-polynomials",
    templates: [
      (v) => {
        const [d1, d2] = [[2, 3], [4, 1]][v];
        return {
          text: `درجة كثير حدود مضروب في آخر من الدرجة ${ar(d1)} والدرجة ${ar(d2)} تساوي…`,
          correct: ar(d1 + d2),
          wrongs: [ar(Math.max(d1, d2)), ar(d1 * d2), ar(d1 - d2)],
          explanation: `درجة حاصل الضرب تساوي مجموع درجتي العاملين: ${ar(d1)} + ${ar(d2)}.`,
          difficulty: "أساسي",
        };
      },
      (v) => {
        const [a, b] = [[3, 5], [2, 7]][v];
        return {
          text: `عند فتح (س + ${ar(a)})(س + ${ar(b)})، ما معامل س؟`,
          correct: ar(a + b),
          wrongs: [ar(a * b), ar(a), ar(b)],
          explanation: `معامل س في (س + أ)(س + ب) هو أ + ب = ${ar(a + b)}.`,
        };
      },
      (v) => {
        const [p, q, a] = [[2, 3, 4], [5, 1, 2]][v];
        const remainder = a * a + p * a + q;
        return {
          text: `ما باقي قسمة د(س) = س² + ${ar(p)}س + ${ar(q)} على (س − ${ar(a)})؟`,
          correct: ar(remainder),
          wrongs: [ar(a * a - p * a + q), ar(p * a + q), ar(-remainder)],
          explanation: `نظرية الباقي: الباقي = د(${ar(a)}) = ${ar(a)}² + ${ar(p)}×${ar(a)} + ${ar(q)} = ${ar(remainder)}.`,
          difficulty: "متقدم",
        };
      },
      (v) => {
        const [a, b] = [[3, 4], [2, -5]][v];
        return {
          text: `كثير حدود جذوره ${ar(a)} و${ar(b)} ومعامل السينات فيه ١. ما حدّه الثابت؟`,
          correct: ar(a * b),
          wrongs: [ar(a + b), ar(-a * b), ar(b - a)],
          explanation: `الحد الثابت يساوي حاصل ضرب الجذور: ${ar(a)} × ${ar(b)} = ${ar(a * b)}. (معامل س = −(مجموع الجذور)).`,
        };
      },
      (v) => {
        const a = [2, -3][v];
        return {
          text: `إذا كان د(${ar(a)}) = ٠، فأي عامل من التالي يُقسم د(س)؟`,
          correct: `(س ${a < 0 ? "+" : `−`} ${ar(Math.abs(a))})`,
          wrongs: [`(س ${a < 0 ? "−" : "+"} ${ar(Math.abs(a))})`, "(س − ١)", "(س + ١)"],
          explanation: `نظرية العامل: إذا د(أ) = ٠ فإن (س − أ) عامل في د(س). هنا أ = ${ar(a)}.`,
        };
      },
      (v) => {
        const [a, b] = [[4, 2], [5, 3]][v];
        return {
          text: `حدّ (س + ${ar(a)})(س ${b < 0 ? "+" : `−`} ${ar(Math.abs(b))}) الثابت يساوي…`,
          correct: ar(a * (b < 0 ? Math.abs(b) * -1 : b)),
          wrongs: [ar(a + b), ar(a - b), ar(Math.abs(b))],
          explanation: "الحد الثابت = حاصل ضرب الحدين الثابتين في العاملين.",
        };
      },
      (v) => {
        const [a, b] = [[3, 2], [4, 5]][v];
        return {
          text: `ما معامل أعلى درجة في (${ar(a)}س² + ١)(س + ${ar(b)})؟`,
          correct: ar(a),
          wrongs: [ar(b), ar(a * b), ar(a + b)],
          explanation: `أعلى درجة ناتجة من ضرب س² بس هي س³، ومعاملها ${ar(a)}.`,
        };
      },
    ],
  },
  {
    id: "math-inverse",
    title: "الدوال العكسية والجذرية والنسبية",
    skillId: "tahsili-math-inverse",
    templates: [
      (v) => {
        const [a, b] = [[2, 3], [4, 1]][v];
        return {
          text: `إذا كانت د(س) = ${ar(a)}س + ${ar(b)}، فما د⁻¹(س)؟`,
          correct: `(س − ${ar(b)}) / ${ar(a)}`,
          wrongs: [`(س + ${ar(b)}) / ${ar(a)}`, `${ar(a)}س − ${ar(b)}`, `(س − ${ar(a)}) / ${ar(b)}`],
          explanation: `نضع ص = ${ar(a)}س + ${ar(b)}، نبدّل س وص ثم نحل لصالح ص: ص = (س − ${ar(b)}) / ${ar(a)}.`,
          difficulty: "متقدم",
        };
      },
      (v) => {
        const a = [3, -2][v];
        return {
          text: `مجال الدالة د(س) = √(س ${a < 0 ? "+" : `−`} ${ar(Math.abs(a))}) هو…`,
          correct: `س ≥ ${ar(a)}`,
          wrongs: [`س ≤ ${ar(a)}`, `س ≠ ${ar(a)}`, "كل الأعداد الحقيقية"],
          explanation: `ما تحت الجذر يجب أن يكون غير سالب: س ${a < 0 ? '+' : '−'} ${ar(Math.abs(a))} ≥ ٠.`,
        };
      },
      (v) => {
        const a = [5, 9][v];
        return {
          text: `إذا كان √(س − ١) = ${ar(a)}، فما قيمة س؟`,
          correct: ar(a * a + 1),
          wrongs: [ar(a * a), ar(a + 1), ar(2 * a)],
          explanation: `نربّع الطرفين: س − ١ = ${ar(a * a)}، إذن س = ${ar(a * a + 1)}.`,
          difficulty: "أساسي",
        };
      },
      (v) => {
        const a = [2, -3][v];
        return {
          text: `ما القيمة المستبعدة من مجال د(س) = ١ / (س² − ${ar(a)}س)؟`,
          correct: `٠ و${ar(a)}`,
          wrongs: [`${ar(a)} فقط`, "٠ فقط", `−${ar(a)} فقط`],
          explanation: `نحلل المقام: س(س − ${ar(a)}) = ٠، إذن س = ٠ أو س = ${ar(a)} كلتاهما مستبعدتان.`,
          difficulty: "متقدم",
        };
      },
      (v) => {
        const a = [3, 5][v];
        return {
          text: `بتبسيط (س² − ${ar(a * a)}) / (س − ${ar(a)}) نحصل على…`,
          correct: `س + ${ar(a)}`,
          wrongs: [`س − ${ar(a)}`, `س + ${ar(a * a)}`, "١"],
          explanation: "س² − أ² = (س − أ)(س + أ)، فنلغي (س − أ) ويبقى س + أ.",
        };
      },
      (v) => {
        const x = [7, 11][v];
        return {
          text: `إذا كانت د(س) = ٣س − ٢، فما قيمة د⁻¹(د(${ar(x)}))؟`,
          correct: ar(x),
          wrongs: [ar(3 * x - 2), ar(x + 2), ar(x / 3)],
          explanation: "الدالة العكسية تُرجع أي قيمة إلى أصلها: د⁻¹(د(أ)) = أ.",
          difficulty: "أساسي",
        };
      },
      (v) => {
        const a = [4, 6][v];
        return {
          text: `ما خط التقارب الرأسي للدالة د(س) = ١ / (س − ${ar(a)})؟`,
          correct: `س = ${ar(a)}`,
          wrongs: [`س = −${ar(a)}`, "ص = ٠", `س = ${ar(a + 1)}`],
          explanation: `خط التقارب الرأسي عند قيمة س التي تُصفر المقام: س = ${ar(a)}.`,
        };
      },
    ],
  },
  {
    id: "math-sequences",
    title: "المتتابعات والمتسلسلات",
    skillId: "tahsili-math-sequences",
    templates: [
      (v) => {
        const [a, d, n] = [[3, 4, 10], [5, 2, 12]][v];
        return {
          text: `متتابعة حسابية حدها الأول ${ar(a)} وفرقها ${ar(d)}. ما حدها ${v ? "الثاني عشر" : "العاشر"}؟`,
          correct: ar(a + (n - 1) * d),
          wrongs: [ar(a + n * d), ar(a * d), ar(a + n)],
          explanation: `الحد النوني = أ + (ن − ١) × ف = ${ar(a)} + ${ar(n - 1)} × ${ar(d)} = ${ar(a + (n - 1) * d)}.`,
          difficulty: "أساسي",
        };
      },
      (v) => {
        const [a, d, n] = [[2, 3, 8], [4, 5, 6]][v];
        const last = a + (n - 1) * d;
        return {
          text: `ما مجموع ${ar(n)} حدود من متتابعة حسابية أولها ${ar(a)} وآخرها ${ar(last)}؟`,
          correct: ar(n * (a + last) / 2),
          wrongs: [ar(n * (a + last)), ar(a + last), ar(n * last)],
          explanation: `المجموع = ن/2 × (أ + ل) = ${ar(n)} ÷ ٢ × (${ar(a)} + ${ar(last)}) = ${ar(n * (a + last) / 2)}.`,
        };
      },
      (v) => {
        const [a, r, n] = [[2, 3, 5], [5, 2, 6]][v];
        return {
          text: `متتابعة هندسية حدها الأول ${ar(a)} ونسبتها ${ar(r)}. ما حدها ${v ? "السادس" : "الخامس"}؟`,
          correct: ar(a * Math.pow(r, n - 1)),
          wrongs: [ar(a * r * n), ar(Math.pow(r, n)), ar(a + (n - 1) * r)],
          explanation: `الحد النوني = أ × ر^(ن − ١) = ${ar(a)} × ${ar(r)}^${ar(n - 1)} = ${ar(a * Math.pow(r, n - 1))}.`,
        };
      },
      (v) => {
        const [a, r, n] = [[3, 2, 5], [2, 3, 4]][v];
        const sum = a * (Math.pow(r, n) - 1) / (r - 1);
        return {
          text: `ما مجموع ${ar(n)} حدود متتابعة هندسية أولها ${ar(a)} ونسبتها ${ar(r)}؟`,
          correct: ar(sum),
          wrongs: [ar(a * Math.pow(r, n)), ar(sum - a), ar(a * (n - 1))],
          explanation: `المجموع = أ(رⁿ − ١)/(ر − ١) = ${ar(sum)}.`,
          difficulty: "متقدم",
        };
      },
      (v) => {
        const [a1, a2, a3] = [[4, 7, 10], [3, 9, 15]][v];
        return {
          text: `متتابعة حسابية: ${ar(a1)}، ${ar(a2)}، ${ar(a3)}، … ما فرقها؟`,
          correct: ar(a2 - a1),
          wrongs: [ar(a3 - a1), ar(a2 + a1), ar(a2 / a1)],
          explanation: `الفرق = أي حد يليه ناقصه: ${ar(a2)} − ${ar(a1)} = ${ar(a2 - a1)}.`,
          difficulty: "أساسي",
        };
      },
      (v) => {
        const [a1, a2, a3] = [[2, 6, 18], [5, 10, 20]][v];
        return {
          text: `متتابعة هندسية: ${ar(a1)}، ${ar(a2)}، ${ar(a3)}، … ما نسبتها؟`,
          correct: ar(a2 / a1),
          wrongs: [ar(a2 - a1), ar(a3 / a1), ar(a1)],
          explanation: `النسبة = الحد الثاني ÷ الأول = ${ar(a2)} ÷ ${ar(a1)} = ${ar(a2 / a1)}.`,
          difficulty: "أساسي",
        };
      },
      (v) => {
        const [a, r] = [[8, 0.5], [12, 1 / 3]][v];
        const sum = a / (1 - r);
        return {
          text: `ما مجموع متتالية هندسية لا نهائية أولها ${ar(a)} ونسبتها ${ar(r)}؟`,
          correct: Number.isInteger(sum) ? ar(sum) : `${ar(a)} / ${ar(1 - r)}`,
          wrongs: [ar(a * 2), ar(a / r), ar(a + r)],
          explanation: `المجموع اللانهائي = أ/(١ − ر) = ${ar(a)} / (١ − ${ar(r)}) = ${Number.isInteger(sum) ? ar(sum) : `الصيغة المكتوبة`}.`,
          difficulty: "متقدم",
        };
      },
    ],
  },
  {
    id: "math-probability",
    title: "الاحتمالات والإحصاء",
    skillId: "tahsili-math-probability",
    templates: [
      (v) => {
        const [red, blue] = [[5, 3], [7, 5]][v];
        return {
          text: `كيس به ${ar(red)} كرات حمراء و${ar(blue)} زرقاء. ما احتمال سحب كرة حمراء عشوائيًا؟`,
          correct: `${ar(red)}/${ar(red + blue)}`,
          wrongs: [`${ar(blue)}/${ar(red + blue)}`, `${ar(red)}/${ar(blue)}`, `١/${ar(red + blue)}`],
          explanation: `الاحتمال = عدد الحالات المواتية ÷ عدد كل الحالات = ${ar(red)} / ${ar(red + blue)}.`,
          difficulty: "أساسي",
        };
      },
      (v) =>
        v === 0
          ? {
              text: "عند رمي عملة مرتين، ما احتمال ظهور الصورة مرتين؟",
              correct: "١/٤",
              wrongs: ["١/٢", "١/٣", "١"],
              explanation: "كل الحالات ٤، والحالة المواتية واحدة، فالاحتمال ١/٤.",
            }
          : {
              text: "عند رمي عملة ثلاث مرات، ما احتمال ظهور الكتابة في المرات الثلاث؟",
              correct: "١/٨",
              wrongs: ["١/٣", "١/٤", "١/٢"],
              explanation: "عدد الحالات ٢³ = ٨، والحالة المواتية واحدة، فالاحتمال ١/٨.",
            },
      (v) => {
        const vals = v === 0 ? [4, 6, 8, 10] : [3, 5, 7, 9];
        const mean = vals.reduce((s, x) => s + x, 0) / vals.length;
        return {
          text: `ما المتوسط الحسابي للقيم: ${vals.map(ar).join("، ")}؟`,
          correct: ar(mean),
          wrongs: [ar(mean + 1), ar(vals[2]), ar(vals[3] - vals[0])],
          explanation: `المجموع = ${ar(vals.reduce((s, x) => s + x, 0))}، نقسم على ${ar(vals.length)} فنحصل على ${ar(mean)}.`,
          difficulty: "أساسي",
        };
      },
      (v) => {
        const vals = v === 0 ? [12, 4, 9, 6, 15] : [20, 8, 14, 11, 17];
        const sorted = [...vals].sort((a, b) => a - b);
        return {
          text: `ما وسيط القيم: ${vals.map(ar).join("، ")}؟`,
          correct: ar(sorted[2]),
          wrongs: [ar(sorted[1]), ar(sorted[3]), ar(sorted[4])],
          explanation: `نرتّب البيانات: ${sorted.map(ar).join("، ")}، ثم نأخذ العنصر الأوسط وهو ${ar(sorted[2])}.`,
        };
      },
      (v) => {
        const vals = v === 0 ? [14, 8, 23, 11, 5] : [30, 18, 41, 25, 12];
        return {
          text: `ما مدى القيم: ${vals.map(ar).join("، ")}؟`,
          correct: ar(Math.max(...vals) - Math.min(...vals)),
          wrongs: [ar(Math.max(...vals)), ar(Math.min(...vals)), ar(Math.max(...vals) - 5)],
          explanation: `المدى = أكبر قيمة − أصغر قيمة = ${ar(Math.max(...vals))} − ${ar(Math.min(...vals))}.`,
          difficulty: "أساسي",
        };
      },
      (v) => {
        const [n, k] = [[5, 3], [6, 2]][v];
        const comb = (fact = n) => Array.from({ length: k }, (_, i) => fact - i).reduce((a, b) => a * b, 1) / Array.from({ length: k }, (_, i) => i + 1).reduce((a, b) => a * b, 1);
        return {
          text: `بكم طريقة نختار لجنة من ${ar(k)} أشخاص من أصل ${ar(n)}؟`,
          correct: ar(comb()),
          wrongs: [ar(n * (n - 1)), ar(n), ar(n + k)],
          explanation: `الترتيب غير مهم، لذا نستخدم التوافيق: اختيار ${ar(k)} من ${ar(n)}.`,
          difficulty: "متقدم",
        };
      },
      (v) => {
        const p = v === 0 ? 0.25 : 0.4;
        return {
          text: `إذا كان احتمال وقوع حدث ${ar(p)}، فما احتمال عدم وقوعه؟`,
          correct: ar(1 - p),
          wrongs: [ar(p), ar(1 + p), ar(p / 2)],
          explanation: `احتمال الحدث ونقيضه مجموعهما ١، إذن النقيض = ١ − ${ar(p)}.`,
          difficulty: "أساسي",
        };
      },
    ],
  },
];

const mathQuestions = chapters.flatMap((c) => chapter(c.id, c.title, c.skillId, c.templates));

const quantTemplates = [
  (i) => {
    const a = 3 + i, b = a + 2;
    return {
      text: `إذا كان س:ص = ${ar(a)}:${ar(b)} ومجموعهما ${ar((a + b) * 4)}، فما قيمة ص؟`,
      correct: ar(b * 4),
      wrongs: [ar(a * 4), ar((a + b) * 4), ar(b * 2)],
      explanation: `مجموع الأجزاء ${ar(a + b)}، قيمة الجزء ${ar(4)}، إذن ص = ${ar(b)} × ${ar(4)} = ${ar(b * 4)}.`,
    };
  },
  (i) => {
    const old = 80 + i * 10, inc = [20, 25, 10, 40][i];
    return {
      text: `ارتفع سعر من ${ar(old)} ريالًا بنسبة ${ar(inc)}٪. ما السعر الجديد؟`,
      correct: ar(old * (1 + inc / 100)),
      wrongs: [ar(old * inc / 100), ar(old + inc), ar(old * (1 - inc / 100))],
      explanation: `الجديد = الأصل × (١ + النسبة) = ${ar(old)} × ${ar(1 + inc / 100)}.`,
    };
  },
  (i) => {
    const mean = 10 + i, extra = 16 + i, count = 5;
    return {
      text: `متوسط ${ar(count)} أرقام ${ar(mean)}. إذا أضيف الرقم ${ar(extra)}، فما المتوسط الجديد؟`,
      correct: ar((mean * count + extra) / (count + 1)),
      wrongs: [ar(mean), ar(mean + 1), ar((mean + extra) / 2)],
      explanation: `المجموع الجديد = ${ar(mean)} × ${ar(count)} + ${ar(extra)}، ثم نقسم على ${ar(count + 1)}.`,
    };
  },
  (i) => {
    const workers = 4 + i, days = 12 - i;
    return {
      text: `${ar(workers)} عمال ينجزون عملًا في ${ar(days)} يومًا. كم يومًا يحتاج ${ar(workers + 2)} عامل؟`,
      correct: ar(workers * days / (workers + 2)),
      wrongs: [ar(days - 2), ar(workers + days), ar(workers * days)],
      explanation: `إجمالي الجهد ${ar(workers)} × ${ar(days)}، ثم نقسم على ${ar(workers + 2)}.`,
    };
  },
  (i) => {
    const cm = 4 + i, scale = 50000;
    return {
      text: `خريطة مقياسها ١:${ar(scale)}. مسافة على الخريطة ${ar(cm)} سم. ما المسافة الحقيقية بالكيلومتر؟`,
      correct: ar(cm * scale / 100000),
      wrongs: [ar(cm * scale / 10000), ar(cm), ar(cm * 5)],
      explanation: `المسافة الحقيقية = ${ar(cm)} × ${ar(scale)} سم = ${ar(cm * scale / 100000)} كم.`,
    };
  },
  (i) => {
    const red = 4 + i, blue = 6;
    return {
      text: `في كيس ${ar(red)} حمراء و${ar(blue)} زرقاء. ما احتمال سحب زرقاء؟`,
      correct: `${ar(blue)}/${ar(red + blue)}`,
      wrongs: [`${ar(red)}/${ar(red + blue)}`, `${ar(blue)}/${ar(red)}`, "١/٢"],
      explanation: "الاحتمال = عدد الزرقاء ÷ عدد الكرات كلها.",
    };
  },
  (i) => {
    const nums = [2, 3, 5, 7, 11];
    const picked = nums[i];
    return {
      text: `أي الأعداد التالية لا يقبل القسمة على ${ar(picked)}؟`,
      correct: ar(picked + 1),
      wrongs: [ar(picked * 2), ar(picked * 3), ar(picked * 4)],
      explanation: `مضاعفات ${ar(picked)} تقبل القسمة عليه، أما ${ar(picked + 1)} فلا.`,
    };
  },
  (i) => {
    const whole = 12 + i, part = 0.25 + i * 0.05;
    return {
      text: `ما قيمة ${ar(part)} من ${ar(whole)}؟`,
      correct: ar(whole * part),
      wrongs: [ar(whole / part), ar(whole + part), ar(whole - 2)],
      explanation: `نضرب: ${ar(whole)} × ${ar(part)} = ${ar(whole * part)}.`,
    };
  },
  (i) => {
    const sets = [
      [3, 6, 11, 18, 27],
      [2, 5, 10, 17, 26],
      [4, 7, 12, 19, 28],
      [5, 8, 13, 20, 29],
    ];
    const terms = sets[i];
    const next = terms[4] + 11;
    return {
      text: `في المتتابعة ${terms.map(ar).join("، ")}، … ما الحد السادس؟`,
      correct: ar(next),
      wrongs: [ar(terms[4] + 2), ar(terms[4] + 9), ar(terms[4])],
      explanation: `الفروق تتزايد بـ ٢: ${terms.slice(1).map((t, k) => ar(t - terms[k])).join("، ")}، إذن الفرق التالي ١١ والحد السادس ${ar(next)}.`,
    };
  },
  (i) => {
    const speed = 60 + i * 10, hours = 2 + i;
    return {
      text: `سيارة سرعتها ${ar(speed)} كم/س. كم مسافة تقطع في ${ar(hours)} ساعات؟`,
      correct: ar(speed * hours),
      wrongs: [ar(speed / hours), ar(speed + hours), ar(speed)],
      explanation: `المسافة = السرعة × الزمن = ${ar(speed)} × ${ar(hours)}.`,
    };
  },
];

const quantQuestions = quantTemplates.flatMap((template, templateIndex) =>
  [0, 1, 2, 3].map((variant) => {
    const item = template(variant);
    const arranged = arrange(item.correct, item.wrongs, templateIndex + variant + 1);
    return {
      id: `quant-q${templateIndex * 4 + variant + 1}`,
      bank: "quant",
      topic: "القدرات الكمي",
      questionText: item.text,
      options: arranged.options,
      correctIndex: arranged.correctIndex,
      explanation: item.explanation,
      difficulty: "متوسط",
    };
  }),
);

const verbalSets = [
  [
    ["السرعة", "العجلة", ["البطء", "الهدوء", "الثبات"]],
    ["الوفاء", "الإخلاص", ["الجحود", "النفاق", "الخيانة"]],
    ["الحكمة", "البصيرة", ["الجهل", "الغفلة", "الحدس"]],
    ["الشجاعة", "الإقدام", ["الجبن", "التردد", "الخوف"]],
    ["الكرم", "السخاء", ["البخل", "الشح", "الحرص"]],
    ["الوضوح", "البيان", ["الغموض", "الالتباس", "الإيهام"]],
    ["الصبر", "الجلد", ["الجزع", "القلق", "الاستعجال"]],
    ["الثقة", "الاطمئنان", ["الريبة", "الشك", "التوجس"]],
    ["النشاط", "الحيوية", ["الكسل", "الخمول", "الفتور"]],
    ["الرأفة", "الرحمة", ["القسوة", "الغلظة", "العنف"]],
  ].map(([word, answer, wrongs], i) => ({
    text: `ما مرادف كلمة «${word}»؟`,
    correct: answer,
    wrongs,
    explanation: `«${word}» تعني ${answer} في السياق نفسه، بينما الخيارات الأخرى تعاكس المعنى أو تختلف عنه.`,
    kind: "المرادفات",
  })),
  [
    ["كتاب : مؤلف", "لوحة", "رسّام", ["متحف", "قلم", "مشاهد"]],
    ["حرارة : ميزان", "سرعة", "عداد سرعة", ["طريق", "سيارة", "زمن"]],
    ["طبيب : مستشفى", "معلّم", "مدرسة", ["كتاب", "طالب", "سبورة"]],
    ["مفتاح : قفل", "حل", "مسألة", ["باب", "يد", "قلم"]],
    ["بذرة : نبتة", "شرارة", "نار", ["حطب", "دخان", "رماد"]],
    ["قلم : كتابة", "إزميل", "نحت", ["ورق", "حبر", "مكتبة"]],
    ["مطر : خصوبة", "جفاف", "جدب", ["ماء", "زرع", "غيم"]],
    ["سائق : سيارة", "طيار", "طائرة", ["مطار", "راكب", "جناح"]],
    ["شمس : نور", "قمر", "ضوء", ["ليل", "نجوم", "ظل"]],
    ["جذر : شجرة", "أساس", "بناء", ["ورقة", "فرع", "ثمرة"]],
  ].map(([pair, third, answer, wrongs], i) => ({
    text: `${pair} :: ${third} : …`,
    correct: answer,
    wrongs,
    explanation: `العلاقة في الطرف الأول هي (مصدر/أداة ← نتيجة/مستخدم)، وتنطبق على ${third} لتعطي ${answer}.`,
    kind: "التناظر اللفظي",
  })),
  [
    ["رغم صعوبة المشروع، إلا أن الفريق … على إكماله.", "أصرّ", ["تردد", "تراجع", "توقف"]],
    ["يميل الباحث للتحليل، … يعتمد زميله على الحدس.", "في حين أن", ["لذلك", "إذن", "بسبب"]],
    ["التقنية تتطور بسرعة، … يجب مواكبة التطور.", "لذلك", ["لكن", "إلا أن", "مع أن"]],
    ["الصبر جميل، … أن يصاحبه عمل دؤوب.", "لكن", ["و", "أو", "بل"]],
    ["القراءة تغذّي العقل، … الرياضة تقوي الجسد.", "كما أن", ["لذلك", "لكن", "إذن"]],
    ["لم يحضر الاجتماع … المرض.", "بسبب", ["لذلك", "مع أن", "في حين"]],
    ["الهدف واضح، … الطريق ما زال طويلًا.", "إلا أن", ["لذلك", "بسبب", "أي"]],
    ["يحب النظام، … غرفته دائمًا مرتبة.", "لذا", ["لكن", "مع أن", "إذن"]],
    ["لا يُقاس النجاح بالمال، … بالأثر.", "بل", ["و", "أو", "لذلك"]],
    ["كان المتحدث هادئًا … انفعال.", "دون", ["مع", "بسبب", "إذن"]],
  ].map(([sentence, answer, wrongs], i) => ({
    text: `أكمل الجملة: «${sentence}»`,
    correct: answer,
    wrongs,
    explanation: `أداة الربط والسياق يحددان الخيار الصحيح: «${answer}». بقية الخيارات تخالف منطق الجملة.`,
    kind: "إكمال الجمل",
  })),
  [
    ["القراءة الرقمية فعّالة إن خلت البيئة من الإشعارات، ويزيد التكرار بصوت مسموع من التذكّر، ويوصي الباحثون بعشرين دقيقة يوميًا.", "الفكرة الأولى", "قراءة فعّالة تحتاج تركيزًا وتكرارًا واستمرارًا", ["القراءة الورقية محظورة", "الإشعارات مفيدة", "الصوت وحده يكفي"]],
    ["ضعف الطلب على منتج تقليدي أمام منتج رقمي أسرع وأرخص، فغيّرت الشركة استراتيجيتها نحو التحديث.", "الفكرة الثانية", "تغيّر السوق دفع الشركة إلى تحديث استراتيجيتها", ["المنتج التقليدي أفضل", "السعر غير مهم", "الشركة لم تتغير"]],
    ["تساعد الخرائط الذهنية على تنظيم المعلومات بصريًا، وتربط الفروع بعضها ببعض، مما يسهل استرجاعها عند الحاجة.", "الفكرة الثالثة", "التنظيم البصري يسهل حفظ المعلومات واسترجاعها", ["الخرائط تُلغي الدراسة", "الاسترجاع مستحيل", "الفروع مستقلة"]],
    ["العمل الجماعي يجمع مهارات متنوعة، لكنه يحتاج تواصلًا واضحًا لتجنب ازدواج الجهود.", "الفكرة الرابعة", "العمل الجماعي يحتاج تنسيقًا ليكون فعّالًا", ["العمل الجماعي دائمًا أسرع", "التواصل غير مهم", "الازدواج مطلوب"]],
    ["التغذية المتوازنة تمد الجسم بالطاقة، وتحافظ على التركيز، وتقلل التعب خلال ساعات الدراسة الطويلة.", "الفكرة الخامسة", "التغذية المتوازنة تدعم الطاقة والتركيز الدراسي", ["الطاقة لا علاقة لها بالغذاء", "التعب لا يمكن تقليله", "الدراسة لا تحتاج تركيزًا"]],
    ["النوم الكافي يعزز الذاكرة، وينظّم المزاج، ويرفع قدرة الطالب على حل المسائل المعقدة صباحًا.", "الفكرة السادسة", "النوم الكافي يحسن الذاكرة والأداء الدراسي", ["النوم يضعف الذاكرة", "المزاج ثابت", "المسائل لا تتأثر"]],
    ["المراجعة المتباعدة توزّع المذاكرة على أيام، فتقاوم النسيان أفضل من الحشو في ليلة واحدة.", "الفكرة السابعة", "توزيع المراجعة على الأيام يُثبّت الحفظ", ["الحشو أفضل", "النسيان حتمي", "الأيام متساوية"]],
    ["الأسئلة الخاطئة تكشف فجوة الفهم، وتحويلها إلى بطاقات مراجعة يمنع تكرار الخطأ نفسه.", "الفكرة الثامنة", "تحليل الأخطاء يسد فجوات الفهم", ["الخطأ لا يُفيد", "البطاقات لا تُستخدم", "الفجوة تختفي وحدها"]],
    ["الهدوء أثناء الاختبار يفسح المجال لاسترجاع المعلومات، بينما التوتر يستهلك الانتباه ويبطئ الحل.", "الفكرة التاسعة", "الهدوء يحسن استرجاع المعلومات أثناء الاختبار", ["التوتر مفيد", "الانتباه لا يتأثر", "الاسترجاع آلي دائمًا"]],
    ["تحديد هدف صغير لكل جلسة مذاكرة يمنح إحساسًا بالإنجاز، ويحافظ على الاستمرية.", "الفكرة العاشرة", "الأهداف الصغيرة تدعم الاستمرارية في المذاكرة", ["الأهداف لا تهم", "الإنجاز وهم", "الجلسات بلا هدف أفضل"]],
  ].map(([passage, question, answer, wrongs], i) => ({
    text: `${passage}\nما الفكرة الرئيسة؟`,
    correct: answer,
    wrongs,
    explanation: `الخيار الصحيح يغطي النص كله: «${answer}». بقية الخيارات إما جزئية أو تخالف النص.`,
    kind: "فهم المقروء",
  })),
];

const verbalQuestions = verbalSets.flatMap((set, setIndex) =>
  set.map((item, itemIndex) => {
    const arranged = arrange(item.correct, item.wrongs, setIndex * 3 + itemIndex + 1);
    return {
      id: `verbal-q${setIndex * 10 + itemIndex + 1}`,
      bank: "verbal",
      topic: item.kind,
      questionText: item.text,
      options: arranged.options,
      correctIndex: arranged.correctIndex,
      explanation: item.explanation,
      difficulty: "متوسط",
    };
  }),
);

const files = [
  {
    path: "public/banks/tahsili-math.json",
    data: { bank: "tahsili-math", title: "بنك الرياضيات التحصيلية - تسعة فصول", version: 1, questions: mathQuestions },
  },
  {
    path: "public/banks/quant.json",
    data: { bank: "quant", title: "بنك القدرات الكمي", version: 1, questions: quantQuestions },
  },
  {
    path: "public/banks/verbal.json",
    data: { bank: "verbal", title: "بنك القدرات اللفظي", version: 1, questions: verbalQuestions },
  },
];

for (const file of files) {
  fs.writeFileSync(file.path, `${JSON.stringify(file.data, null, 2)}\n`, "utf8");
  console.log(`${file.path}: ${file.data.questions.length} questions`);
}
console.log(`total: ${mathQuestions.length + quantQuestions.length + verbalQuestions.length}`);
