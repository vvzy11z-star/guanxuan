"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { BookOpen, Bookmark, Library, NotebookPen, Search, Upload, ExternalLink, ChevronLeft, ChevronRight, Plus, X, Home, Network, UserRound, FileText } from "lucide-react";
import { Book, seedBooks } from "@/lib/books";

type Note = { id: string; bookId: string; page: number; text: string; createdAt: string };
type Progress = Record<string, number>;

const STORE_BOOKS = "guanxuan.books.v1";
const STORE_NOTES = "guanxuan.notes.v1";
const STORE_PROGRESS = "guanxuan.progress.v1";
const STORE_BOOKMARKS = "guanxuan.bookmarks.v1";

export default function HomePage() {
  const [books, setBooks] = useState<Book[]>(seedBooks);
  const [notes, setNotes] = useState<Note[]>([]);
  const [progress, setProgress] = useState<Progress>({});
  const [bookmarks, setBookmarks] = useState<Record<string, number[]>>({});
  const [active, setActive] = useState<Book | null>(null);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("全部");
  const [page, setPage] = useState(1);
  const [zoom, setZoom] = useState(100);
  const [noteText, setNoteText] = useState("");
  const [tab, setTab] = useState("首页");
  const [uploadUrl, setUploadUrl] = useState<string | null>(null);
  const [uploadName, setUploadName] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    try {
      const b = localStorage.getItem(STORE_BOOKS);
      const n = localStorage.getItem(STORE_NOTES);
      const p = localStorage.getItem(STORE_PROGRESS);
      const m = localStorage.getItem(STORE_BOOKMARKS);
      if (b) setBooks(JSON.parse(b));
      if (n) setNotes(JSON.parse(n));
      if (p) setProgress(JSON.parse(p));
      if (m) setBookmarks(JSON.parse(m));
    } catch { /* ignore invalid local demo data */ }
  }, []);

  useEffect(() => { localStorage.setItem(STORE_BOOKS, JSON.stringify(books)); }, [books]);
  useEffect(() => { localStorage.setItem(STORE_NOTES, JSON.stringify(notes)); }, [notes]);
  useEffect(() => { localStorage.setItem(STORE_PROGRESS, JSON.stringify(progress)); }, [progress]);
  useEffect(() => { localStorage.setItem(STORE_BOOKMARKS, JSON.stringify(bookmarks)); }, [bookmarks]);

  const categories = useMemo(() => ["全部", ...Array.from(new Set(books.map(b => b.category)))], [books]);
  const filtered = useMemo(() => books.filter(b =>
    (category === "全部" || b.category === category) &&
    `${b.title} ${b.author} ${b.category}`.toLowerCase().includes(query.toLowerCase())
  ), [books, category, query]);
  const currentPage = active ? (progress[active.id] || 1) : page;

  function openBook(book: Book) {
    setActive(book);
    setPage(progress[book.id] || 1);
    setTab("阅读");
    if (book.sourceType === "uploaded" && uploadUrl) return;
  }

  function saveProgress(nextPage: number) {
    if (!active) return;
    const safePage = Math.max(1, nextPage);
    setPage(safePage);
    setProgress(prev => ({ ...prev, [active.id]: safePage }));
  }

  function addBookmark() {
    if (!active) return;
    setBookmarks(prev => {
      const pages = prev[active.id] || [];
      return { ...prev, [active.id]: pages.includes(page) ? pages.filter(p => p !== page) : [...pages, page].sort((a,b) => a-b) };
    });
  }

  function addNote() {
    if (!active || !noteText.trim()) return;
    setNotes(prev => [{ id: crypto.randomUUID(), bookId: active.id, page, text: noteText.trim(), createdAt: new Date().toISOString() }, ...prev]);
    setNoteText("");
  }

  function handleUpload(file?: File) {
    if (!file || file.type !== "application/pdf") {
      alert("请选择 PDF 文件。");
      return;
    }
    if (uploadUrl) URL.revokeObjectURL(uploadUrl);
    const url = URL.createObjectURL(file);
    setUploadUrl(url);
    setUploadName(file.name.replace(/\.pdf$/i, ""));
    const newBook: Book = {
      id: `upload-${crypto.randomUUID()}`,
      title: file.name.replace(/\.pdf$/i, ""),
      author: "个人上传",
      category: "个人资料",
      sourceType: "uploaded",
      description: "本地临时预览。关闭或刷新页面后需重新选择文件；正式版将接入私有云存储。"
    };
    setBooks(prev => [newBook, ...prev]);
    setActive(newBook);
    setPage(1);
    setTab("阅读");
  }

  const isUploadedActive = active?.sourceType === "uploaded";
  const viewerSrc = isUploadedActive && uploadUrl ? `${uploadUrl}#page=${page}&zoom=${zoom}` : undefined;

  return (
    <main className="min-h-screen pb-24">
      <header className="sticky top-0 z-20 border-b border-[#e4ded1] bg-[#F5F1E8]/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <button className="flex items-center gap-2" onClick={() => { setActive(null); setTab("首页"); }}>
            <div className="grid h-9 w-9 place-items-center rounded-xl bg-pine text-paper"><span className="text-lg font-semibold">观</span></div>
            <div className="text-left"><div className="font-semibold tracking-[.18em]">观玄</div><div className="text-[10px] tracking-widest text-[#8b8579]">READ · RESEARCH · CONNECT</div></div>
          </button>
          <div className="hidden text-xs text-[#817b70] sm:block">个人典籍阅读与研究空间</div>
          <button onClick={() => fileRef.current?.click()} className="flex items-center gap-2 rounded-full bg-pine px-3 py-2 text-sm text-white hover:bg-[#26372b]"><Upload size={15}/>上传 PDF</button>
          <input ref={fileRef} type="file" accept="application/pdf" className="hidden" onChange={e => handleUpload(e.target.files?.[0])}/>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-4 py-6">
        {active ? (
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <button onClick={() => { setActive(null); setTab("典籍"); }} className="flex items-center gap-1 text-sm text-[#746e63]"><ChevronLeft size={16}/>返回典籍库</button>
              <div className="flex items-center gap-2">
                <button onClick={() => setZoom(z => Math.max(60, z-10))} className="rounded-lg border px-3 py-2 text-sm">－</button>
                <span className="min-w-12 text-center text-xs text-[#746e63]">{zoom}%</span>
                <button onClick={() => setZoom(z => Math.min(180, z+10))} className="rounded-lg border px-3 py-2 text-sm">＋</button>
              </div>
            </div>
            <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_300px]">
              <div className="overflow-hidden rounded-2xl border border-[#e1dacd] bg-white shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b px-4 py-3">
                  <div><h1 className="font-semibold">{active.title}</h1><p className="text-xs text-[#898276]">{active.author} · {active.category}</p></div>
                  <div className="flex items-center gap-2">
                    <button onClick={addBookmark} className={`rounded-lg border p-2 ${((bookmarks[active.id] || []).includes(page)) ? "bg-[#eee7d8] text-pine" : "text-[#766f63]"}`} title="添加书签"><Bookmark size={17}/></button>
                    <span className="text-xs text-[#817b70]">第 {page} 页</span>
                  </div>
                </div>
                <div className="min-h-[65vh] bg-[#e9e5dc]">
                  {viewerSrc ? <iframe key={viewerSrc} src={viewerSrc} title={active.title} className="h-[65vh] w-full bg-white" /> :
                    <div className="grid min-h-[65vh] place-items-center p-8 text-center">
                      <div className="max-w-md">
                        <BookOpen className="mx-auto mb-4 text-[#8e8779]" size={38}/>
                        <h2 className="mb-2 text-lg font-medium">这是外部典籍入口</h2>
                        <p className="mb-5 text-sm leading-6 text-[#746e63]">观玄暂不复制或抓取原站内容。请在原站确认书籍版本与权限后阅读；你仍可以在观玄记录自己的研究笔记。</p>
                        <a href={active.sourceUrl || "https://vr-d.com/"} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full bg-pine px-5 py-3 text-sm text-white">前往原站阅读 <ExternalLink size={15}/></a>
                      </div>
                    </div>}
                </div>
                <div className="flex items-center justify-between border-t bg-white px-4 py-3">
                  <button onClick={() => saveProgress(page-1)} className="flex items-center gap-1 rounded-lg border px-3 py-2 text-sm"><ChevronLeft size={15}/>上一页</button>
                  <div className="flex items-center gap-2"><span className="text-xs text-[#817b70]">跳转页码</span><input type="number" min="1" value={page} onChange={e => saveProgress(Number(e.target.value))} className="w-16 rounded-lg border px-2 py-2 text-center text-sm"/></div>
                  <button onClick={() => saveProgress(page+1)} className="flex items-center gap-1 rounded-lg border px-3 py-2 text-sm">下一页<ChevronRight size={15}/></button>
                </div>
              </div>
              <aside className="space-y-4">
                <div className="rounded-2xl border border-[#e1dacd] bg-white p-4">
                  <h3 className="mb-3 flex items-center gap-2 font-medium"><NotebookPen size={17}/>本页笔记</h3>
                  <textarea value={noteText} onChange={e => setNoteText(e.target.value)} placeholder="记录原文理解、疑问或自己的思考……" className="min-h-32 w-full resize-y rounded-xl border border-[#e6e0d5] bg-[#fcfbf8] p-3 text-sm outline-none focus:border-[#9a8b6c]"/>
                  <button onClick={addNote} className="mt-3 w-full rounded-xl bg-pine py-2.5 text-sm text-white">保存笔记</button>
                </div>
                <div className="rounded-2xl border border-[#e1dacd] bg-white p-4">
                  <h3 className="mb-3 flex items-center gap-2 font-medium"><Bookmark size={17}/>本书书签</h3>
                  {(bookmarks[active.id] || []).length ? <div className="flex flex-wrap gap-2">{(bookmarks[active.id] || []).map(p => <button key={p} onClick={() => saveProgress(p)} className="rounded-lg bg-[#f0ece3] px-3 py-2 text-xs">第 {p} 页</button>)}</div> : <p className="text-sm text-[#938c80]">还没有书签，点击阅读区上方的书签图标添加。</p>}
                </div>
                <div className="rounded-2xl border border-[#e1dacd] bg-white p-4">
                  <h3 className="mb-2 font-medium">阅读说明</h3>
                  <p className="text-xs leading-6 text-[#817b70]">当前演示版将阅读进度、书签和笔记保存在本机浏览器。上传 PDF 使用临时预览地址，刷新后需要重新上传。正式部署前需接入 Supabase 用户认证和私有文件存储。</p>
                </div>
              </aside>
            </div>
          </section>
        ) : (
          <>
            <section className="mb-7 overflow-hidden rounded-3xl bg-pine px-6 py-8 text-paper sm:px-9 sm:py-10">
              <p className="mb-3 text-xs tracking-[.3em] text-[#d3c8ae]">GUAN XUAN · PERSONAL LIBRARY</p>
              <h1 className="max-w-2xl text-2xl font-medium leading-relaxed sm:text-3xl">从阅读一本书，<br/>开始建立自己的知识体系。</h1>
              <p className="mt-4 max-w-xl text-sm leading-6 text-[#e0ddd3]">让典籍有出处，让思考有记录，让不同书籍之间的观点产生联系。</p>
              <button onClick={() => setTab("典籍")} className="mt-6 rounded-full bg-paper px-5 py-2.5 text-sm text-pine">进入典籍库 <ChevronRight className="ml-1 inline" size={15}/></button>
            </section>
            <div className="mb-7 grid gap-3 sm:grid-cols-3">
              <button onClick={() => setTab("典籍")} className="rounded-2xl border border-[#e1dacd] bg-white p-4 text-left hover:border-[#a18a61]"><Library className="mb-3 text-pine" size={21}/><div className="font-medium">典籍资源库</div><p className="mt-1 text-xs text-[#898276]">分类检索与个人上传</p></button>
              <button onClick={() => setTab("笔记")} className="rounded-2xl border border-[#e1dacd] bg-white p-4 text-left hover:border-[#a18a61]"><NotebookPen className="mb-3 text-pine" size={21}/><div className="font-medium">我的研究笔记</div><p className="mt-1 text-xs text-[#898276]">{notes.length} 条记录</p></button>
              <button onClick={() => setTab("书签")} className="rounded-2xl border border-[#e1dacd] bg-white p-4 text-left hover:border-[#a18a61]"><Bookmark className="mb-3 text-pine" size={21}/><div className="font-medium">阅读书签</div><p className="mt-1 text-xs text-[#898276]">{Object.values(bookmarks).flat().length} 个标记</p></button>
            </div>

            {tab === "笔记" || tab === "书签" ? (
              <section className="rounded-2xl border border-[#e1dacd] bg-white p-5">
                <h2 className="mb-4 text-lg font-medium">{tab === "笔记" ? "我的研究笔记" : "我的书签"}</h2>
                {tab === "笔记" ? notes.length ? <div className="space-y-3">{notes.map(n => <article key={n.id} className="rounded-xl bg-[#faf8f3] p-4"><div className="mb-2 text-xs text-[#8a8377]">{books.find(b => b.id === n.bookId)?.title || "已移除书籍"} · 第 {n.page} 页</div><p className="whitespace-pre-wrap text-sm leading-6">{n.text}</p></article>)}</div> : <p className="text-sm text-[#898276]">还没有笔记。打开一本书即可开始记录。</p> :
                Object.entries(bookmarks).flatMap(([bookId, pages]) => pages.map(p => ({bookId,p}))).length ? <div className="flex flex-wrap gap-2">{Object.entries(bookmarks).flatMap(([bookId, pages]) => pages.map(p => <button key={`${bookId}-${p}`} onClick={() => { const b=books.find(x=>x.id===bookId); if(b) { openBook(b); setPage(p); } }} className="rounded-xl bg-[#f0ece3] px-3 py-2 text-sm">{books.find(b=>b.id===bookId)?.title || "书籍"} · 第 {p} 页</button>))}</div> : <p className="text-sm text-[#898276]">还没有书签。</p>}
              </section>
            ) : (
              <section>
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                  <div><h2 className="text-lg font-medium">典籍资源库</h2><p className="mt-1 text-xs text-[#898276]">外部书目入口与个人 PDF 资料</p></div>
                  <div className="relative w-full sm:w-64"><Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[#918a7d]" size={16}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="搜索书名、作者或分类" className="w-full rounded-full border border-[#ded7ca] bg-white py-2.5 pl-9 pr-4 text-sm outline-none focus:border-[#a18a61]"/></div>
                </div>
                <div className="mb-4 flex gap-2 overflow-x-auto pb-1">{categories.map(c=><button key={c} onClick={()=>setCategory(c)} className={`whitespace-nowrap rounded-full px-4 py-2 text-xs ${category===c ? "bg-pine text-white" : "border border-[#ded7ca] bg-white text-[#706a60]"}`}>{c}</button>)}</div>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{filtered.map(book=><article key={book.id} className="rounded-2xl border border-[#e1dacd] bg-white p-4 transition hover:-translate-y-0.5 hover:shadow-sm"><div className="mb-4 flex items-start justify-between"><div className="grid h-11 w-11 place-items-center rounded-xl bg-[#eeeadf] text-pine"><BookOpen size={21}/></div><span className="rounded-full bg-[#f3f0e8] px-2.5 py-1 text-[10px] text-[#766f63]">{book.sourceType==="external"?"原站目录":"个人上传"}</span></div><h3 className="font-medium">{book.title}</h3><p className="mt-1 text-xs text-[#898276]">{book.author} · {book.category}</p><p className="mt-3 min-h-10 text-xs leading-5 text-[#817b70]">{book.description}</p><div className="mt-4 flex gap-2"><button onClick={()=>openBook(book)} className="flex-1 rounded-xl bg-pine py-2.5 text-sm text-white">{book.sourceType==="external"?"打开入口":"开始阅读"}</button>{book.sourceType==="external"&&<a href={book.sourceUrl} target="_blank" rel="noreferrer" className="grid place-items-center rounded-xl border px-3 text-[#716b60]" title="原站"><ExternalLink size={16}/></a>}</div></article>)}</div>
                {!filtered.length && <p className="py-10 text-center text-sm text-[#898276]">没有找到匹配的典籍。</p>}
              </section>
            )}
          </>
        )}
      </div>

      <nav className="fixed bottom-0 left-0 right-0 z-20 border-t border-[#e1dacd] bg-[#faf8f3]/95 backdrop-blur">
        <div className="mx-auto flex max-w-xl items-center justify-around px-2 py-2">
          {[["首页",Home],["典籍",Library],["研究",NotebookPen],["知识图谱",Network],["我的",UserRound]].map(([name,Icon]: any)=><button key={name} onClick={()=>{ if(name==="首页"||name==="典籍"||name==="研究") {setActive(null);setTab(name==="研究"?"笔记":name);} else setTab(name); }} className={`flex min-w-14 flex-col items-center gap-1 px-2 py-1 text-[10px] ${tab===name||(name==="研究"&&tab==="笔记")?"text-pine":"text-[#969083]"}`}><Icon size={18}/>{name}</button>)}
        </div>
      </nav>
    </main>
  );
}
