"""Minimal Markdown-to-HTML converter used to render retrospective.md for PDF.

Usage: python3 -I md2html.py retrospective.md > retro.html, then print with headless Chrome:
  "Google Chrome" --headless=new --no-pdf-header-footer --print-to-pdf=retrospective.pdf file://<abs>/retro.html
Handles headings, paragraphs, bullet and numbered lists, bold, italics and inline code only.
"""
import html,re,sys
src=open(sys.argv[1]).read().splitlines()
def inline(t):
    t=html.escape(t,quote=False)
    codes=[]
    def keep(m):
        codes.append(m.group(1)); return "\x00%d\x00" % (len(codes)-1)
    t=re.sub(r"`([^`]+)`",keep,t)
    t=re.sub(r"\*\*([^*]+)\*\*",r"<strong>\1</strong>",t)
    t=re.sub(r"(?<![A-Za-z0-9])_([^_]+)_(?![A-Za-z0-9])",r"<em>\1</em>",t)
    return re.sub(r"\x00(\d+)\x00",lambda m:"<code>"+codes[int(m.group(1))]+"</code>",t)
out=[];para=[];inlist=False
def flush():
    global para
    if para: out.append("<p>"+inline(" ".join(para))+"</p>"); para=[]
for l in src:
    if l.startswith("#"):
        flush()
        if inlist: out.append(f"</{inlist}>"); inlist=False
        n=len(l)-len(l.lstrip("#")); out.append(f"<h{n}>{inline(l[n:].strip())}</h{n}>")
    elif l.startswith("- ") or re.match(r"\d+\. ",l):
        flush()
        tag="ol" if re.match(r"\d+\. ",l) else "ul"
        if inlist and inlist!=tag: out.append(f"</{inlist}>"); inlist=False
        if not inlist: out.append(f"<{tag}>"); inlist=tag
        out.append("<li>"+inline(re.sub(r"^(- |\d+\. )","",l))+"</li>")
    elif not l.strip():
        flush()
        if inlist: out.append(f"</{inlist}>"); inlist=False
    else: para.append(l.strip())
flush()
if inlist: out.append(f"</{inlist}>")
css="""@page{size:Letter;margin:0.7in 0.8in}body{font-family:Georgia,'Times New Roman',serif;font-size:10.5pt;line-height:1.3;color:#111}
h1{font-size:15pt;margin:0 0 4pt}h2{font-size:12pt;margin:9pt 0 3pt}p{margin:0 0 6pt;text-align:left}ul,ol{margin:0 0 5pt 18pt;padding:0}li{margin:0 0 2pt}
code{font-family:Menlo,monospace;font-size:9pt}"""
print(f"<!doctype html><html><head><meta charset='utf-8'><title>HW5 Retrospective</title><style>{css}</style></head><body>{''.join(out)}</body></html>")
