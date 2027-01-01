import json
import os
import re
from fpdf import FPDF

CATALOG_PATH = os.path.join(os.path.dirname(__file__), "data", "flutter-catalog.json")
OUT_DIR = os.path.join(os.path.dirname(__file__), "assets", "pdfs", "flutter")

FONT_DIR = "C:/Windows/Fonts"
BODY_REG = os.path.join(FONT_DIR, "segoeui.ttf")
BODY_BOLD = os.path.join(FONT_DIR, "segoeuib.ttf")
BODY_ITAL = os.path.join(FONT_DIR, "segoeuii.ttf")
MONO_REG = os.path.join(FONT_DIR, "consola.ttf")
MONO_BOLD = os.path.join(FONT_DIR, "consolab.ttf")

DART_KEYWORDS = {
    "void", "var", "final", "const", "late", "class", "extends", "implements",
    "with", "mixin", "enum", "sealed", "abstract", "interface", "return", "if",
    "else", "switch", "case", "default", "for", "in", "while", "do", "break",
    "continue", "try", "catch", "finally", "throw", "rethrow", "async", "await",
    "yield", "import", "export", "part", "library", "true", "false", "null",
    "this", "super", "new", "static", "get", "set", "required", "override",
    "factory", "typedef", "extension", "on", "is", "as", "show", "hide"
}

DART_TYPES = {
    "int", "double", "num", "String", "bool", "List", "Map", "Set", "Future",
    "Stream", "Widget", "StatelessWidget", "StatefulWidget", "State", "BuildContext",
    "Key", "Color", "EdgeInsets", "Text", "Column", "Row", "Container", "Scaffold",
    "AppBar", "MaterialApp", "ChangeNotifier", "ValueNotifier", "Provider", "Ref",
    "WidgetRef", "ConsumerWidget", "AsyncValue", "Bloc", "Cubit", "Object", "dynamic"
}

TOKEN_RE = re.compile(
    r"(//[^\n]*|\"(?:\\.|[^\"\\])*\"|'(?:\\.|[^'\\])*'|\b\d+(?:\.\d+)?\b|@\w+|\b[A-Za-z_]\w*\b|\s+|.)"
)


class FocuslyTheoryPDF(FPDF):
    def __init__(self, topic_title, module_name, section_title, doc_url):
        super().__init__(orientation="P", unit="mm", format="A4")
        self.topic_title = topic_title
        self.module_name = module_name
        self.section_title = section_title
        self.doc_url = doc_url

        self.add_font("Body", "", BODY_REG)
        self.add_font("Body", "B", BODY_BOLD)
        self.add_font("Body", "I", BODY_ITAL)
        self.add_font("Mono", "", MONO_REG)
        self.add_font("Mono", "B", MONO_BOLD)

        self.set_auto_page_break(auto=True, margin=16)
        self.set_margins(15, 16, 15)

    def header(self):
        if self.page_no() == 1:
            return
        self.set_font("Body", "B", 8)
        self.set_text_color(100, 116, 139)
        self.cell(0, 5, f"FOCUSLY · {self.module_name} · {self.topic_title}", align="L")
        self.ln(6)

    def footer(self):
        self.set_y(-12)
        self.set_font("Body", "", 8)
        self.set_text_color(100, 116, 139)
        self.cell(0, 5, f"Focusly Official Theory · Page {self.page_no()}/{{nb}}", align="C")

    def section_heading(self, num, title):
        if self.get_y() > 258:
            self.add_page()
        self.ln(3)
        self.set_fill_color(37, 99, 235)
        y = self.get_y()
        self.rect(15, y + 1, 2.2, 5.5, style="F")
        self.set_x(19.5)
        self.set_font("Body", "B", 11.5)
        self.set_text_color(11, 15, 20)
        self.cell(0, 7, f"{num}. {title}", new_x="LMARGIN", new_y="NEXT")
        self.ln(1)

    def body_para(self, text):
        if not text:
            return
        self.set_font("Body", "", 9.8)
        self.set_text_color(30, 41, 59)
        self.multi_cell(0, 5.2, str(text).strip())
        self.ln(1.5)

    def bullet_list(self, items):
        if not items:
            return
        self.set_font("Body", "", 9.6)
        self.set_text_color(30, 41, 59)
        for item in items:
            if self.get_y() > 268:
                self.add_page()
            x0 = self.get_x()
            self.set_font("Body", "B", 9.6)
            self.set_text_color(37, 99, 235)
            self.cell(5, 5.2, "•")
            self.set_font("Body", "", 9.6)
            self.set_text_color(30, 41, 59)
            self.multi_cell(0, 5.2, str(item).strip())
            self.set_x(x0)
        self.ln(1.5)

    def code_block(self, code_str):
        if not code_str:
            return
        lines = str(code_str).replace("\t", "  ").splitlines()
        line_h = 4.6
        pad_x = 4.5
        pad_y = 3.5
        usable_w = self.w - self.l_margin - self.r_margin
        max_chars = 84

        # Wrap long lines cleanly without breaking selectable text
        wrapped = []
        for ln in lines:
            if len(ln) <= max_chars:
                wrapped.append(ln)
            else:
                while len(ln) > max_chars:
                    wrapped.append(ln[:max_chars])
                    ln = "  " + ln[max_chars:]
                if ln:
                    wrapped.append(ln)

        # Render in chunks that fit comfortably across page breaks
        idx = 0
        while idx < len(wrapped):
            avail_h = self.h - self.b_margin - self.get_y() - 4
            max_lines_fit = int((avail_h - 2 * pad_y) // line_h)
            if max_lines_fit < 3:
                self.add_page()
                avail_h = self.h - self.b_margin - self.get_y() - 4
                max_lines_fit = int((avail_h - 2 * pad_y) // line_h)

            chunk = wrapped[idx: idx + max(1, max_lines_fit)]
            idx += len(chunk)
            box_h = len(chunk) * line_h + 2 * pad_y
            y0 = self.get_y()
            x0 = self.l_margin

            # Midnight Black vector card + Electric Blue left accent
            self.set_fill_color(11, 15, 20)
            self.rect(x0, y0, usable_w, box_h, style="F")
            self.set_fill_color(37, 99, 235)
            self.rect(x0, y0, 1.8, box_h, style="F")

            cur_y = y0 + pad_y
            for ln in chunk:
                self.set_xy(x0 + pad_x, cur_y)
                for tok in TOKEN_RE.findall(ln):
                    if tok.startswith("//"):
                        self.set_font("Mono", "", 8.6)
                        self.set_text_color(148, 163, 184)
                    elif tok.startswith('"') or tok.startswith("'"):
                        self.set_font("Mono", "", 8.6)
                        self.set_text_color(74, 222, 128)
                    elif tok.startswith("@"):
                        self.set_font("Mono", "B", 8.6)
                        self.set_text_color(251, 191, 36)
                    elif tok in DART_KEYWORDS:
                        self.set_font("Mono", "B", 8.6)
                        self.set_text_color(96, 165, 250)
                    elif tok in DART_TYPES:
                        self.set_font("Mono", "", 8.6)
                        self.set_text_color(251, 191, 36)
                    elif tok.isdigit():
                        self.set_font("Mono", "", 8.6)
                        self.set_text_color(244, 114, 182)
                    else:
                        self.set_font("Mono", "", 8.6)
                        self.set_text_color(248, 250, 252)
                    self.write(line_h, tok)
                cur_y += line_h

            self.set_xy(self.l_margin, y0 + box_h + 3)


def build_topic_pdf(mod, sec, topic):
    th = topic.get("theory", {})
    pdf = FocuslyTheoryPDF(topic["title"], mod["name"], sec["title"], th.get("doc_url", ""))
    pdf.alias_nb_pages()
    pdf.add_page()

    # Hero Header Banner (Vector)
    pdf.set_fill_color(11, 15, 20)
    pdf.rect(15, 14, 180, 30, style="F")
    pdf.set_fill_color(37, 99, 235)
    pdf.rect(15, 14, 180, 2.2, style="F")

    pdf.set_xy(20, 18.5)
    pdf.set_font("Body", "B", 8.5)
    pdf.set_text_color(147, 197, 253)
    pdf.cell(0, 5, f"FOCUSLY FLUTTER TRACK · {mod['name'].upper()} · {sec['title'].upper()}")

    pdf.set_xy(20, 24.5)
    pdf.set_font("Body", "B", 15.5)
    pdf.set_text_color(248, 250, 252)
    pdf.multi_cell(170, 7, topic["title"])

    pdf.set_xy(20, 37.5)
    pdf.set_font("Body", "", 8.2)
    pdf.set_text_color(203, 213, 225)
    pdf.cell(0, 4, f"Official Source: {th.get('doc_url', 'https://docs.flutter.dev/')}")

    pdf.set_xy(15, 48)

    pdf.section_heading(1, "Introduction")
    pdf.body_para(th.get("introduction", ""))

    pdf.section_heading(2, "Core Definition")
    pdf.body_para(th.get("definition", ""))

    pdf.section_heading(3, "Detailed Explanation")
    pdf.body_para(th.get("detailed_explanation", ""))

    if th.get("objectives"):
        pdf.section_heading(4, "Learning Objectives")
        pdf.bullet_list(th.get("objectives"))

    if th.get("important_concepts"):
        pdf.section_heading(5, "Important Concepts & Terminology")
        items = [f"{c['term']}: {c['def']}" for c in th["important_concepts"]]
        pdf.bullet_list(items)

    if th.get("syntax"):
        pdf.section_heading(6, "Syntax Reference")
        pdf.code_block(th.get("syntax"))

    if th.get("code_example"):
        pdf.section_heading(7, "Complete Code Example")
        pdf.code_block(th.get("code_example"))

    if th.get("line_by_line"):
        pdf.section_heading(8, "Line-by-Line Walkthrough")
        pdf.body_para(th.get("line_by_line"))

    if th.get("practical_examples"):
        pdf.section_heading(9, "Practical Real-World Applications")
        pdf.bullet_list(th.get("practical_examples"))

    if th.get("internals"):
        pdf.section_heading(10, "Under the Hood (Internals)")
        pdf.body_para(th.get("internals"))

    adv_lim = th.get("advantages_limitations") or {}
    if adv_lim.get("advantages") or adv_lim.get("limitations"):
        pdf.section_heading(11, "Advantages & Trade-offs")
        if adv_lim.get("advantages"):
            pdf.bullet_list(["Advantage — " + a for a in adv_lim["advantages"]])
        if adv_lim.get("limitations"):
            pdf.bullet_list(["Limitation — " + l for l in adv_lim["limitations"]])

    if th.get("common_mistakes"):
        pdf.section_heading(12, "Common Mistakes to Avoid")
        pdf.bullet_list(th.get("common_mistakes"))

    if th.get("best_practices"):
        pdf.section_heading(13, "Best Practices")
        pdf.bullet_list(th.get("best_practices"))

    if th.get("comparison_table"):
        pdf.section_heading(14, "Comparison Summary")
        rows = th["comparison_table"]
        if isinstance(rows, list) and len(rows) > 0:
            cols = len(rows[0]) if isinstance(rows[0], list) else 2
            col_w = 180.0 / max(1, cols)
            for r_idx, row in enumerate(rows):
                if not isinstance(row, list):
                    continue
                if pdf.get_y() > 262:
                    pdf.add_page()
                pdf.set_font("Body", "B" if r_idx == 0 else "", 8.8)
                pdf.set_fill_color(37, 99, 235) if r_idx == 0 else pdf.set_fill_color(241, 245, 249)
                pdf.set_text_color(248, 250, 252) if r_idx == 0 else pdf.set_text_color(15, 23, 42)
                for cell_val in row:
                    pdf.cell(col_w, 6.5, str(cell_val)[:48], border=1, fill=True)
                pdf.ln()
            pdf.ln(2)

    if th.get("summary"):
        pdf.section_heading(15, "Key Takeaways")
        pdf.body_para(th.get("summary"))

    out_path = os.path.join(OUT_DIR, f"{topic['id']}.pdf")
    pdf.output(out_path)
    return out_path


def main():
    os.makedirs(OUT_DIR, exist_ok=True)
    with open(CATALOG_PATH, "r", encoding="utf-8") as f:
        catalog = json.load(f)

    count = 0
    for mod in catalog["modules"]:
        for sec in mod["sections"]:
            for topic in sec["subtopics"]:
                build_topic_pdf(mod, sec, topic)
                count += 1
    print(f"Generated {count} vector TrueType PDFs in {OUT_DIR}")


if __name__ == "__main__":
    main()
