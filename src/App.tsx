import Account from './Account'
import Admin from './Admin'
import { onAuthStateChanged } from 'firebase/auth'
import { doc, getDoc } from 'firebase/firestore'
import { auth, db } from './firebase'
import { useEffect, useMemo, useState } from 'react'
import { loadBloggerPosts, type BloggerPost } from './blogger'
import {
  Search, Bookmark, Home, Compass, Clapperboard, UserRound, Bell,
  ChevronLeft, Clock3, Heart, Menu, X, BookOpen, Landmark, Eye, Sparkles
} from 'lucide-react'

type Story = {
  id: number; title: string; category: string; excerpt: string;
  read: string; image: string; tag?: string; url?: string;
}
const stories: Story[] = [
  { id: 1, title: 'الجندي الذي عاد بعد اختفائه بعشرين عامًا', category: 'غموض', excerpt: 'حكاية حيّرت قرية كاملة، وبدأت برسالة وصلت في منتصف الليل.', read: '8 دقائق', tag: 'الأكثر قراءة', image: 'https://images.unsplash.com/photo-1519608487953-e999c86e7455?auto=format&fit=crop&w=1000&q=85' },
  { id: 2, title: 'مدينة بُنيت ثم اختفت من ذاكرة الخرائط', category: 'تاريخ', excerpt: 'آثار صامتة وأسئلة لا تزال مفتوحة أمام الباحثين.', read: '12 دقيقة', image: 'https://images.unsplash.com/photo-1469410046445-4c7d6f8f5f4a?auto=format&fit=crop&w=1000&q=85' },
  { id: 3, title: 'الرسالة التي لم تصل إلا بعد مئة عام', category: 'قصص', excerpt: 'ظرف قديم كشف سرًا ظل مدفونًا لأجيال.', read: '6 دقائق', image: 'https://images.unsplash.com/photo-1516979187457-637abb4f9353?auto=format&fit=crop&w=1000&q=85' },
  { id: 4, title: 'على خطى القوافل: أسرار طريق الحرير', category: 'تاريخ', excerpt: 'رحلة عبر المدن والأسواق والحكايات التي صنعت طريقًا عالميًا.', read: '10 دقائق', image: 'https://images.unsplash.com/photo-1470252649378-9c29740c9fa8?auto=format&fit=crop&w=1000&q=85' },
]
const categories = [
  { name: 'الكل', icon: Sparkles }, { name: 'تاريخ', icon: Landmark },
  { name: 'غموض', icon: Eye }, { name: 'قصص', icon: BookOpen }, { name: 'فيديوهات', icon: Clapperboard },
]

export default function App() {
  const [tab, setTab] = useState('الرئيسية')
  const [category, setCategory] = useState('الكل')
  const [query, setQuery] = useState('')
  const [saved, setSaved] = useState<number[]>([])
  const [activeStory, setActiveStory] = useState<Story | null>(null)
  const [menuOpen, setMenuOpen] = useState(false)
  const [notice, setNotice] = useState('')
  const [blogPosts, setBlogPosts] = useState<BloggerPost[]>([])
  const [feedState, setFeedState] = useState<'loading' | 'ready' | 'error'>('loading')
  const [isAdmin, setIsAdmin] = useState(false)

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async user => {
      if (!user) { setIsAdmin(false); return }
      try {
        const adminDoc = await getDoc(doc(db, 'admins', user.uid))
        setIsAdmin(adminDoc.exists() && adminDoc.data().role === 'admin')
      } catch {
        setIsAdmin(false)
      }
    })
    return () => unsubscribe()
  }, [])

  useEffect(() => {
    let active = true
    loadBloggerPosts()
      .then(posts => {
        if (!active) return
        setBlogPosts(posts)
        setFeedState('ready')
      })
      .catch(() => {
        if (!active) return
        setFeedState('error')
      })
    return () => { active = false }
  }, [])
  const filtered = useMemo(() => stories.filter(s =>
    (category === 'الكل' || s.category === category) &&
    (s.title.includes(query) || s.excerpt.includes(query))
  ), [category, query])
  const toggleSave = (id: number) => setSaved(old => old.includes(id) ? old.filter(x => x !== id) : [...old, id])
  const nav = [
    { label: 'الرئيسية', icon: Home }, { label: 'اكتشف', icon: Compass },
    { label: 'الفيديوهات', icon: Clapperboard }, { label: 'المفضلة', icon: Bookmark },
    { label: 'حسابي', icon: UserRound },
    ...(isAdmin ? [{ label: 'الإدارة', icon: Landmark }] : []),
  ]
  const liveStories: Story[] = blogPosts.map((post, index) => ({
    id: 1000 + index,
    title: post.title,
    category: post.category,
    excerpt: post.excerpt,
    read: 'من المدونة',
    image: post.image,
    url: post.url
  }))
  const sourceStories = feedState === 'ready' && liveStories.length ? liveStories : stories
  const visibleStories = tab === 'المفضلة'
    ? sourceStories.filter(s => saved.includes(s.id))
    : sourceStories.filter(s =>
        (category === 'الكل' || s.category.includes(category)) &&
        (s.title.includes(query) || s.excerpt.includes(query))
      )

  return <div className="app-shell">
    <header className="topbar">
      <button className="icon-btn mobile-menu" onClick={() => setMenuOpen(!menuOpen)} aria-label="القائمة">{menuOpen ? <X/> : <Menu/>}</button>
      <div className="brand" onClick={() => { setTab('الرئيسية'); setActiveStory(null) }}>
        <div className="brand-mark">س</div><div><strong>السرداب</strong><small>AL SIRDAB</small></div>
      </div>
      <div className="top-actions">
        <label className="searchbox"><Search size={18}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="ابحث عن قصة أو موضوع..." /></label>
        <button className="icon-btn" onClick={() => setNotice('ستصلك إشعارات القصص الجديدة بعد تفعيل خدمة الإشعارات.')} aria-label="الإشعارات"><Bell/></button>
      </div>
    </header>

    {menuOpen && <div className="mobile-drawer">{nav.map(n => <button key={n.label} onClick={() => {setTab(n.label);setMenuOpen(false)}}><n.icon size={18}/>{n.label}</button>)}</div>}

    <main>
      {activeStory ? <article className="reader">
        <button className="back-link" onClick={() => setActiveStory(null)}><ChevronLeft size={18}/> العودة إلى القصص</button>
        <img className="reader-cover" src={activeStory.image} />
        <span className="eyebrow">{activeStory.category} · من السرداب</span>
        <h1>{activeStory.title}</h1>
        <div className="story-meta"><span><Clock3 size={15}/> {activeStory.read} قراءة</span><button onClick={() => toggleSave(activeStory.id)}><Bookmark size={16} fill={saved.includes(activeStory.id) ? 'currentColor' : 'none'}/>{saved.includes(activeStory.id) ? 'محفوظة' : 'احفظ القصة'}</button></div>
        <p className="lead">{activeStory.excerpt}</p>
        <p>في السرداب، نفتح أبواب الحكايات التي تستحق أن تُروى. لقراءة المقال كاملًا بتنسيقه الأصلي، انتقل إلى مدونة السرداب.</p>
        {activeStory.url && <a className="gold-button article-link" href={activeStory.url} target="_blank" rel="noreferrer">اقرأ المقال كاملًا على المدونة <ChevronLeft size={17}/></a>}
        {!activeStory.url && <div className="reader-note">هذه قصة تجريبية لعرض شكل التطبيق.</div>}
      </article> : tab === 'حسابي' ? <Account /> : tab === 'الإدارة' ? <Admin /> : <>
        <section className="hero">
          <div className="hero-copy">
            <span className="eyebrow"><span className="gold-dot"/> عالم من الحكايات</span>
            <h1>كل حكاية تخفي<br/><em>سرًا يستحق الاكتشاف</em></h1>
            <p>رحلات في التاريخ، وأسرار من الماضي، وقصص تأخذك إلى ما وراء المألوف.</p>
            <button className="gold-button" onClick={() => {setTab('اكتشف');document.getElementById('discover')?.scrollIntoView({behavior:'smooth'})}}>اكتشف الحكايات <ChevronLeft size={17}/></button>
          </div>
          <div className="hero-art"><div className="hero-orbit"/><div className="hero-symbol">س</div><div className="hero-caption">BEYOND THE STORY</div></div>
        </section>

        <section className="section" id="discover">
          <div className="section-heading"><div><span className="eyebrow">تجوّل في السرداب</span><h2>الأقسام</h2></div><span className="muted">اختر عالمك</span></div>
          <div className="category-row">{categories.map(c => <button key={c.name} className={`category-chip ${category === c.name ? 'selected' : ''}`} onClick={() => {setCategory(c.name);setTab('اكتشف')}}><c.icon size={17}/>{c.name}</button>)}</div>
        </section>

        <section className="section">
          {tab !== 'المفضلة' && <div className={`feed-status ${feedState}`}>
            {feedState === 'loading' ? 'جارٍ تحميل أحدث منشورات مدونة السرداب…' : feedState === 'ready' ? `متصل بمدونة السرداب · ${blogPosts.length} منشور` : 'تعذر الاتصال بالمدونة حاليًا — نعرض محتوى تجريبيًا مؤقتًا.'}
          </div>}
          <div className="section-heading"><div><span className="eyebrow">{tab === 'المفضلة' ? 'مكتبتك الشخصية' : 'مختارات السرداب'}</span><h2>{tab === 'المفضلة' ? 'قصصي المحفوظة' : 'حكايات تستحق وقتك'}</h2></div><button className="text-link" onClick={() => setTab('اكتشف')}>عرض الكل <ChevronLeft size={16}/></button></div>
          {visibleStories.length ? <div className="story-grid">{visibleStories.map(s => <article className="story-card" key={s.id}>
            <button className="story-image" onClick={() => s.url ? window.open(s.url, '_blank', 'noopener,noreferrer') : setActiveStory(s)}><img src={s.image} alt=""/>{s.tag && <span className="story-tag">{s.tag}</span>}</button>
            <div className="story-body"><div className="card-meta"><span>{s.category}</span><span><Clock3 size={13}/> {s.read}</span></div><button className="story-title" onClick={() => s.url ? window.open(s.url, '_blank', 'noopener,noreferrer') : setActiveStory(s)}>{s.title}</button><p>{s.excerpt}</p><div className="card-footer"><button className="read-more" onClick={() => s.url ? window.open(s.url, '_blank', 'noopener,noreferrer') : setActiveStory(s)}>اقرأ الحكاية <ChevronLeft size={15}/></button><button className={`save-btn ${saved.includes(s.id) ? 'saved' : ''}`} onClick={() => toggleSave(s.id)} aria-label="حفظ"><Bookmark size={17} fill={saved.includes(s.id) ? 'currentColor' : 'none'}/></button></div></div>
          </article>)}</div> : <div className="empty-state"><Bookmark/><h3>لا توجد قصص هنا بعد</h3><p>احفظ القصص التي تعجبك لتجدها في هذا القسم.</p></div>}
        </section>
        <section className="newsletter"><div><span className="eyebrow">ابقَ على اطلاع</span><h2>حكاية جديدة كلما فُتح باب</h2><p>تابع السرداب لاكتشاف أحدث القصص والمقالات.</p></div><button className="outline-button" onClick={() => setNotice('سيتم تفعيل الاشتراك والتنبيهات في مرحلة ربط الخدمات.')}>تابع التحديثات <Bell size={16}/></button></section>
      </>}
    </main>

    <footer className="footer"><div className="brand"><div className="brand-mark">س</div><div><strong>السرداب</strong><small>AL SIRDAB</small></div></div><span>حيث تختبئ الحكايات التي لم تُروَ بعد.</span><small>© السرداب — نسخة أولية تجريبية</small></footer>

    <nav className="bottom-nav">{nav.map(n => <button key={n.label} className={tab === n.label ? 'active' : ''} onClick={() => {setTab(n.label);setActiveStory(null);if(n.label==='اكتشف')setCategory('الكل')}}><n.icon size={20}/><span>{n.label}</span></button>)}</nav>
    {notice && <div className="toast" role="status">{notice}<button onClick={() => setNotice('')}>حسنًا</button></div>}
  </div>
}
