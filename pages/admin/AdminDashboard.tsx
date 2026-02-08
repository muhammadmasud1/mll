
import React, { useState, useEffect } from 'react';
// Use a cast to any to bypass broken type definitions for motion components in this environment
import { motion as m, AnimatePresence } from 'framer-motion';
const motion = m as any;
import { 
  LayoutDashboard, BookOpen, FileText, Image as ImageIcon, Users, 
  Plus, Search, LogOut, ChevronRight, Edit3, Trash2, Eye,
  Settings, X, Save, CheckCircle, FilePlus, Video, PlayCircle, Wallet, List, ShoppingBag, Book as BookIcon, Sparkles, HelpCircle
} from 'lucide-react';
import { Language, Course, Article, Enrollment, BookOrder, Book, QuizQuestion, Lesson } from '../../types';
import { COURSES, ARTICLES, BOOKS } from '../../constants';

interface Props { lang: Language; }

type Tab = 'overview' | 'courses' | 'lessons' | 'enrollments' | 'book_orders' | 'blog' | 'books' | 'quiz';

const AdminDashboard: React.FC<Props> = ({ lang }) => {
  const [activeTab, setActiveTab] = useState<Tab>('overview');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Data State Initializers with Persistence Logic
  const [localCourses, setLocalCourses] = useState<Course[]>(() => {
    const saved = localStorage.getItem('huayu_courses');
    return saved ? JSON.parse(saved) : COURSES;
  });

  const [localArticles, setLocalArticles] = useState<Article[]>(() => {
    const saved = localStorage.getItem('huayu_articles');
    return saved ? JSON.parse(saved) : ARTICLES;
  });

  const [localBooks, setLocalBooks] = useState<Book[]>(() => {
    const saved = localStorage.getItem('huayu_books');
    return saved ? JSON.parse(saved) : BOOKS;
  });

  const [localLessons, setLocalLessons] = useState<Lesson[]>(() => {
    const saved = localStorage.getItem('huayu_lessons');
    return saved ? JSON.parse(saved) : [];
  });

  const [localEnrollments, setLocalEnrollments] = useState<Enrollment[]>(() => {
    const saved = localStorage.getItem('huayu_enrollments');
    return saved ? JSON.parse(saved) : [];
  });

  const [localBookOrders, setLocalBookOrders] = useState<BookOrder[]>(() => {
    const saved = localStorage.getItem('huayu_book_orders');
    return saved ? JSON.parse(saved) : [];
  });

  const [localQuizQuestions, setLocalQuizQuestions] = useState<QuizQuestion[]>(() => {
    const saved = localStorage.getItem('huayu_quiz_questions');
    const defaults: QuizQuestion[] = [
      { id: 'q1', question: "How do you say 'Hello' in Chinese?", options: ['Nǐ hǎo', 'Xièxiè', 'Zàijiàn', 'Duìbùqǐ'], correctAnswer: 0, explanation: "চাইনিজ ভাষায় 'হ্যালো' বলতে 'Nǐ hǎo' ব্যবহার করা হয়।" }
    ];
    return saved ? JSON.parse(saved) : defaults;
  });

  // Modals
  const [isBlogModalOpen, setIsBlogModalOpen] = useState(false);
  const [editingBlog, setEditingBlog] = useState<Article | null>(null);

  const [isBookModalOpen, setIsBookModalOpen] = useState(false);
  const [editingBook, setEditingBook] = useState<Book | null>(null);

  const [isQuizModalOpen, setIsQuizModalOpen] = useState(false);
  const [editingQuiz, setEditingQuiz] = useState<QuizQuestion | null>(null);

  const [isCourseModalOpen, setIsCourseModalOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);

  const [isLessonModalOpen, setIsLessonModalOpen] = useState(false);
  const [editingLesson, setEditingLesson] = useState<Lesson | null>(null);

  // Persistence Syncing
  useEffect(() => {
    localStorage.setItem('huayu_courses', JSON.stringify(localCourses));
    localStorage.setItem('huayu_articles', JSON.stringify(localArticles));
    localStorage.setItem('huayu_books', JSON.stringify(localBooks));
    localStorage.setItem('huayu_lessons', JSON.stringify(localLessons));
    localStorage.setItem('huayu_enrollments', JSON.stringify(localEnrollments));
    localStorage.setItem('huayu_book_orders', JSON.stringify(localBookOrders));
    localStorage.setItem('huayu_quiz_questions', JSON.stringify(localQuizQuestions));
    
    // Dispatch event so student pages can update in real-time
    window.dispatchEvent(new Event('storage'));
  }, [localCourses, localArticles, localBooks, localLessons, localEnrollments, localBookOrders, localQuizQuestions]);

  const menuItems = [
    { id: 'overview', icon: LayoutDashboard, label: { EN: 'Overview', BN: 'একনজরে' } },
    { id: 'courses', icon: BookOpen, label: { EN: 'Courses', BN: 'কোর্সসমূহ' } },
    { id: 'lessons', icon: List, label: { EN: 'Lessons', BN: 'লেসন' } },
    { id: 'books', icon: BookIcon, label: { EN: 'Books', BN: 'বইসমূহ' } },
    { id: 'enrollments', icon: Wallet, label: { EN: 'Enrollments', BN: 'এনরোলমেন্টস' } },
    { id: 'book_orders', icon: ShoppingBag, label: { EN: 'Orders', BN: 'অর্ডারসমূহ' } },
    { id: 'blog', icon: FilePlus, label: { EN: 'Blog', BN: 'ব্লগ' } },
    { id: 'quiz', icon: Sparkles, label: { EN: 'Quiz', BN: 'কুইজ' } }
  ];

  // --- Handlers ---

  const handleSaveCourse = (e: React.FormEvent) => {
    e.preventDefault();
    const form = e.target as HTMLFormElement;
    const f = new FormData(form);
    const data: Course = {
      id: editingCourse?.id || 'c-' + Date.now(),
      title: { EN: f.get('title_en') as string, BN: f.get('title_bn') as string },
      description: { EN: f.get('desc_en') as string, BN: f.get('desc_bn') as string },
      level: f.get('level') as string,
      duration: f.get('duration') as string,
      price: f.get('price') as string,
      image: f.get('image') as string,
      status: 'published'
    };
    if (editingCourse) setLocalCourses(prev => prev.map(c => c.id === editingCourse.id ? data : c));
    else setLocalCourses(prev => [...prev, data]);
    setIsCourseModalOpen(false);
  };

  const handleSaveLesson = (e: React.FormEvent) => {
    e.preventDefault();
    const form = e.target as HTMLFormElement;
    const f = new FormData(form);
    const data: Lesson = {
      id: editingLesson?.id || 'l-' + Date.now(),
      courseId: f.get('courseId') as string,
      title: f.get('title') as string,
      videoUrl: f.get('videoUrl') as string,
      order: parseInt(f.get('order') as string),
      status: 'published'
    };
    if (editingLesson) setLocalLessons(prev => prev.map(l => l.id === editingLesson.id ? data : l));
    else setLocalLessons(prev => [...prev, data]);
    setIsLessonModalOpen(false);
  };

  const handleSaveQuiz = (e: React.FormEvent) => {
    e.preventDefault();
    const f = new FormData(e.target as HTMLFormElement);
    const data: QuizQuestion = {
      id: editingQuiz?.id || 'q-' + Date.now(),
      question: f.get('question') as string,
      options: [f.get('o0') as string, f.get('o1') as string, f.get('o2') as string, f.get('o3') as string],
      correctAnswer: parseInt(f.get('correct') as string),
      explanation: f.get('explanation') as string
    };
    if (editingQuiz) setLocalQuizQuestions(prev => prev.map(q => q.id === editingQuiz.id ? data : q));
    else setLocalQuizQuestions(prev => [...prev, data]);
    setIsQuizModalOpen(false);
  };

  const handleSaveBlog = (e: React.FormEvent) => {
    e.preventDefault();
    const f = new FormData(e.target as HTMLFormElement);
    const data: Article = {
      id: editingBlog?.id || 'art-' + Date.now(),
      title: { EN: f.get('title_en') as string, BN: f.get('title_bn') as string },
      excerpt: { EN: f.get('excerpt_en') as string, BN: f.get('excerpt_bn') as string },
      content: { EN: f.get('content_en') as string || '', BN: f.get('content_bn') as string || '' },
      category: f.get('category') as string,
      image: f.get('image') as string,
      videoUrl: f.get('videoUrl') as string,
      type: f.get('type') as any,
      date: new Date().toLocaleDateString(),
      status: 'published'
    };
    if (editingBlog) setLocalArticles(prev => prev.map(a => a.id === editingBlog.id ? data : a));
    else setLocalArticles(prev => [data, ...prev]);
    setIsBlogModalOpen(false);
  };

  const handleSaveBook = (e: React.FormEvent) => {
    e.preventDefault();
    const f = new FormData(e.target as HTMLFormElement);
    const data: Book = {
      id: editingBook?.id || 'book-' + Date.now(),
      title: { EN: f.get('title_en') as string, BN: f.get('title_bn') as string },
      price: f.get('price') as string,
      image: f.get('image') as string,
      description: { EN: f.get('desc_en') as string, BN: f.get('desc_bn') as string }
    };
    if (editingBook) setLocalBooks(prev => prev.map(b => b.id === editingBook.id ? data : b));
    else setLocalBooks(prev => [...prev, data]);
    setIsBookModalOpen(false);
  };

  const deleteItem = (id: string, type: Tab) => {
    if (!confirm('Are you sure you want to delete this permanently?')) return;
    if (type === 'courses') setLocalCourses(prev => prev.filter(c => c.id !== id));
    if (type === 'lessons') setLocalLessons(prev => prev.filter(l => l.id !== id));
    if (type === 'books') setLocalBooks(prev => prev.filter(b => b.id !== id));
    if (type === 'blog') setLocalArticles(prev => prev.filter(a => a.id !== id));
    if (type === 'quiz') setLocalQuizQuestions(prev => prev.filter(q => q.id !== id));
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'overview': return (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <StatCard icon={BookOpen} label="Courses" value={localCourses.length} color="text-blue-500" />
          <StatCard icon={List} label="Lessons" value={localLessons.length} color="text-purple-500" />
          <StatCard icon={BookIcon} label="Books" value={localBooks.length} color="text-orange-500" />
          <StatCard icon={Wallet} label="Revenue Hub" value={localEnrollments.length + localBookOrders.length} color="text-green-500" />
        </div>
      );
      case 'courses': return (
        <div className="space-y-8">
          <div className="flex justify-between items-center"><h2 className="text-2xl font-black">Course Academy</h2><button onClick={() => { setEditingCourse(null); setIsCourseModalOpen(true); }} className="px-6 py-3 bg-[#C1121F] text-white rounded-xl font-bold text-xs uppercase">+ Add Course</button></div>
          <div className="bg-white dark:bg-zinc-900 rounded-3xl overflow-hidden border border-zinc-200 dark:border-zinc-800">
            <table className="w-full text-left">
              <thead className="bg-zinc-50 dark:bg-zinc-800 text-[10px] font-black uppercase tracking-widest text-zinc-500"><tr><th className="px-8 py-4">Title</th><th className="px-8 py-4">Price</th><th className="px-8 py-4 text-right">Actions</th></tr></thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                {localCourses.map(c => (
                  <tr key={c.id} className="text-sm">
                    <td className="px-8 py-4 font-bold">{c.title.EN}</td>
                    <td className="px-8 py-4 text-[#C1121F] font-black">{c.price}</td>
                    <td className="px-8 py-4 text-right space-x-2">
                      <button onClick={() => { setEditingCourse(c); setIsCourseModalOpen(true); }} className="p-2 text-blue-500"><Edit3 className="w-5 h-5" /></button>
                      <button onClick={() => deleteItem(c.id, 'courses')} className="p-2 text-red-500"><Trash2 className="w-5 h-5" /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      );
      case 'lessons': return (
        <div className="space-y-8">
          <div className="flex justify-between items-center"><h2 className="text-2xl font-black">Lesson Database</h2><button onClick={() => { setEditingLesson(null); setIsLessonModalOpen(true); }} className="px-6 py-3 bg-[#C1121F] text-white rounded-xl font-bold text-xs uppercase">+ Add Lesson</button></div>
          <div className="bg-white dark:bg-zinc-900 rounded-3xl overflow-hidden border border-zinc-200 dark:border-zinc-800">
            <table className="w-full text-left">
              <thead className="bg-zinc-50 dark:bg-zinc-800 text-[10px] font-black uppercase tracking-widest text-zinc-500"><tr><th className="px-8 py-4">Lesson</th><th className="px-8 py-4">Course ID</th><th className="px-8 py-4 text-right">Actions</th></tr></thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                {localLessons.map(l => (
                  <tr key={l.id} className="text-sm">
                    <td className="px-8 py-4 font-bold">{l.title}</td>
                    <td className="px-8 py-4 text-zinc-500">{l.courseId}</td>
                    <td className="px-8 py-4 text-right space-x-2">
                      <button onClick={() => { setEditingLesson(l); setIsLessonModalOpen(true); }} className="p-2 text-blue-500"><Edit3 className="w-5 h-5" /></button>
                      <button onClick={() => deleteItem(l.id, 'lessons')} className="p-2 text-red-500"><Trash2 className="w-5 h-5" /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      );
      case 'books': return (
        <div className="space-y-8">
          <div className="flex justify-between items-center"><h2 className="text-2xl font-black">Book Inventory</h2><button onClick={() => { setEditingBook(null); setIsBookModalOpen(true); }} className="px-6 py-3 bg-[#C1121F] text-white rounded-xl font-bold text-xs uppercase">+ Add Book</button></div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {localBooks.map(b => (
              <div key={b.id} className="bg-white dark:bg-zinc-900 p-6 rounded-3xl border border-zinc-200 dark:border-zinc-800 flex gap-6 items-center">
                <img src={b.image} className="w-16 h-20 rounded-xl object-cover" />
                <div className="flex-grow">
                  <p className="font-bold">{b.title.EN}</p>
                  <p className="text-[#C1121F] font-black">{b.price}</p>
                </div>
                <div className="flex flex-col gap-2">
                  <button onClick={() => { setEditingBook(b); setIsBookModalOpen(true); }} className="p-2 text-blue-500"><Edit3 className="w-5 h-5" /></button>
                  <button onClick={() => deleteItem(b.id, 'books')} className="p-2 text-red-500"><Trash2 className="w-5 h-5" /></button>
                </div>
              </div>
            ))}
          </div>
        </div>
      );
      case 'blog': return (
        <div className="space-y-8">
          <div className="flex justify-between items-center"><h2 className="text-2xl font-black">Blog Feed</h2><button onClick={() => { setEditingBlog(null); setIsBlogModalOpen(true); }} className="px-6 py-3 bg-[#C1121F] text-white rounded-xl font-bold text-xs uppercase">+ New Post</button></div>
          <div className="space-y-4">
            {localArticles.map(a => (
              <div key={a.id} className="bg-white dark:bg-zinc-900 p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 flex justify-between items-center">
                <div className="flex items-center gap-4">
                  <img src={a.image} className="w-12 h-12 rounded-lg object-cover" />
                  <p className="font-bold">{a.title.EN}</p>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => { setEditingBlog(a); setIsBlogModalOpen(true); }} className="p-2 text-blue-500"><Edit3 className="w-5 h-5" /></button>
                  <button onClick={() => deleteItem(a.id, 'blog')} className="p-2 text-red-500"><Trash2 className="w-5 h-5" /></button>
                </div>
              </div>
            ))}
          </div>
        </div>
      );
      case 'quiz': return (
        <div className="space-y-8">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-black">Quiz Master</h2>
            <button 
              onClick={() => { setEditingQuiz(null); setIsQuizModalOpen(true); }} 
              className="px-6 py-3 bg-[#C1121F] text-white rounded-xl font-bold text-xs uppercase"
            >
              + Add Question
            </button>
          </div>
          <div className="bg-white dark:bg-zinc-900 rounded-3xl overflow-hidden border border-zinc-200 dark:border-zinc-800">
            <table className="w-full text-left">
              <thead className="bg-zinc-50 dark:bg-zinc-800 text-[10px] font-black uppercase tracking-widest text-zinc-500">
                <tr><th className="px-8 py-4">Question</th><th className="px-8 py-4">Answers</th><th className="px-8 py-4 text-right">Actions</th></tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                {localQuizQuestions.map(q => (
                  <tr key={q.id} className="text-sm">
                    <td className="px-8 py-4 font-bold max-w-xs truncate">{q.question}</td>
                    <td className="px-8 py-4 text-zinc-500">{q.options.length} Options</td>
                    <td className="px-8 py-4 text-right space-x-2">
                      <button onClick={() => { setEditingQuiz(q); setIsQuizModalOpen(true); }} className="p-2 text-blue-500"><Edit3 className="w-5 h-5" /></button>
                      <button onClick={() => deleteItem(q.id, 'quiz')} className="p-2 text-red-500"><Trash2 className="w-5 h-5" /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      );
      case 'enrollments': return (
        <div className="space-y-8">
          <h2 className="text-2xl font-black">Course Finance</h2>
          <div className="bg-white dark:bg-zinc-900 rounded-3xl overflow-hidden border border-zinc-200 dark:border-zinc-800">
            <table className="w-full text-left">
              <thead className="bg-zinc-50 dark:bg-zinc-800 text-[10px] font-black uppercase"><tr><th className="px-8 py-4">User</th><th className="px-8 py-4">Course</th><th className="px-8 py-4">Status</th><th className="px-8 py-4 text-right">Action</th></tr></thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                {localEnrollments.map(e => (
                  <tr key={e.id} className="text-sm">
                    <td className="px-8 py-4">{e.userName}<br/><span className="text-[10px] text-zinc-500">{e.userEmail}</span></td>
                    <td className="px-8 py-4">{e.courseName}</td>
                    <td className="px-8 py-4"><span className={`text-[10px] font-black uppercase px-2 py-1 rounded-full ${e.status === 'approved' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>{e.status}</span></td>
                    <td className="px-8 py-4 text-right">
                      {e.status === 'pending' && <button onClick={() => setLocalEnrollments(prev => prev.map(item => item.id === e.id ? {...item, status: 'approved'} : item))} className="text-green-500 font-black text-[10px] uppercase">Approve</button>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      );
      default: return <div className="p-20 text-center opacity-30">Active module loading...</div>;
    }
  };

  return (
    <div className="min-h-screen flex bg-zinc-50 dark:bg-zinc-950">
      <aside className="w-64 bg-white dark:bg-zinc-900 border-r border-zinc-200 dark:border-zinc-800 h-screen sticky top-0 flex flex-col p-6 space-y-2">
        <div className="mb-10 flex items-center gap-3">
          <div className="w-10 h-10 bg-[#C1121F] rounded-xl flex items-center justify-center text-white font-bold chinese-font">华</div>
          <span className="font-black text-sm uppercase">Admin Lab</span>
        </div>
        {menuItems.map(item => (
          <button key={item.id} onClick={() => setActiveTab(item.id as Tab)} className={`w-full flex items-center gap-4 px-4 py-3 rounded-xl font-bold text-xs transition-all ${activeTab === item.id ? 'bg-[#C1121F] text-white shadow-xl shadow-red-500/20' : 'text-zinc-500 hover:bg-zinc-50 dark:hover:bg-zinc-800'}`}>
            <item.icon className="w-5 h-5" /> {item.label[lang]}
          </button>
        ))}
        <div className="mt-auto">
          <button onClick={() => window.location.href = '/'} className="w-full flex items-center gap-4 px-4 py-3 text-red-500 font-bold text-xs hover:bg-red-50 rounded-xl transition-all">
            <LogOut className="w-5 h-5" /> Exit Portal
          </button>
        </div>
      </aside>

      <main className="flex-grow p-10 overflow-y-auto">
        <header className="mb-12 flex justify-between items-center">
           <h1 className="text-3xl font-black uppercase tracking-tight">Management Console</h1>
        </header>
        <AnimatePresence mode="wait"><motion.div key={activeTab} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>{renderContent()}</motion.div></AnimatePresence>
      </main>

      {/* --- Modals --- */}
      <AnimatePresence>
        {isCourseModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-zinc-950/80 backdrop-blur-sm">
            <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} className="bg-white dark:bg-zinc-900 w-full max-w-2xl rounded-[3rem] p-10 shadow-2xl space-y-6">
              <h3 className="text-xl font-black">Course Registry</h3>
              <form onSubmit={handleSaveCourse} className="space-y-4">
                <input name="title_en" defaultValue={editingCourse?.title.EN} placeholder="Title EN" required className="w-full bg-zinc-100 dark:bg-zinc-800 p-4 rounded-2xl outline-none" />
                <input name="title_bn" defaultValue={editingCourse?.title.BN} placeholder="Title BN" required className="w-full bg-zinc-100 dark:bg-zinc-800 p-4 rounded-2xl outline-none" />
                <input name="price" defaultValue={editingCourse?.price} placeholder="Price (৳ 1,500)" required className="w-full bg-zinc-100 dark:bg-zinc-800 p-4 rounded-2xl outline-none" />
                <input name="image" defaultValue={editingCourse?.image} placeholder="Image URL" required className="w-full bg-zinc-100 dark:bg-zinc-800 p-4 rounded-2xl outline-none" />
                <div className="grid grid-cols-2 gap-4">
                  <input name="level" defaultValue={editingCourse?.level} placeholder="Level" required className="w-full bg-zinc-100 dark:bg-zinc-800 p-4 rounded-2xl outline-none" />
                  <input name="duration" defaultValue={editingCourse?.duration} placeholder="Duration" required className="w-full bg-zinc-100 dark:bg-zinc-800 p-4 rounded-2xl outline-none" />
                </div>
                <div className="flex justify-end gap-4"><button type="button" onClick={() => setIsCourseModalOpen(false)}>Cancel</button><button type="submit" className="bg-[#C1121F] text-white px-8 py-4 rounded-2xl font-bold">Save Course</button></div>
              </form>
            </motion.div>
          </div>
        )}

        {isLessonModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-zinc-950/80 backdrop-blur-sm">
            <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} className="bg-white dark:bg-zinc-900 w-full max-w-2xl rounded-[3rem] p-10 shadow-2xl space-y-6">
              <h3 className="text-xl font-black">Lesson Registry</h3>
              <form onSubmit={handleSaveLesson} className="space-y-4">
                <select name="courseId" defaultValue={editingLesson?.courseId} className="w-full bg-zinc-100 dark:bg-zinc-800 p-4 rounded-2xl outline-none">
                  {localCourses.map(c => <option key={c.id} value={c.id}>{c.title.EN}</option>)}
                </select>
                <input name="title" defaultValue={editingLesson?.title} placeholder="Lesson Title" required className="w-full bg-zinc-100 dark:bg-zinc-800 p-4 rounded-2xl outline-none" />
                <input name="videoUrl" defaultValue={editingLesson?.videoUrl} placeholder="Video URL (YouTube/Vimeo)" required className="w-full bg-zinc-100 dark:bg-zinc-800 p-4 rounded-2xl outline-none" />
                <input name="order" type="number" defaultValue={editingLesson?.order || 1} placeholder="Display Order" className="w-full bg-zinc-100 dark:bg-zinc-800 p-4 rounded-2xl outline-none" />
                <div className="flex justify-end gap-4"><button type="button" onClick={() => setIsLessonModalOpen(false)}>Cancel</button><button type="submit" className="bg-[#C1121F] text-white px-8 py-4 rounded-2xl font-bold">Save Lesson</button></div>
              </form>
            </motion.div>
          </div>
        )}
        
        {isBookModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-zinc-950/80 backdrop-blur-sm">
            <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} className="bg-white dark:bg-zinc-900 w-full max-w-2xl rounded-[3rem] p-10 shadow-2xl space-y-6">
              <h3 className="text-xl font-black">Book Entry</h3>
              <form onSubmit={handleSaveBook} className="space-y-4">
                <input name="title_en" defaultValue={editingBook?.title.EN} placeholder="Title EN" required className="w-full bg-zinc-100 dark:bg-zinc-800 p-4 rounded-2xl outline-none" />
                <input name="title_bn" defaultValue={editingBook?.title.BN} placeholder="Title BN" required className="w-full bg-zinc-100 dark:bg-zinc-800 p-4 rounded-2xl outline-none" />
                <input name="price" defaultValue={editingBook?.price} placeholder="Price (৳ 500)" required className="w-full bg-zinc-100 dark:bg-zinc-800 p-4 rounded-2xl outline-none" />
                <input name="image" defaultValue={editingBook?.image} placeholder="Cover Image URL" required className="w-full bg-zinc-100 dark:bg-zinc-800 p-4 rounded-2xl outline-none" />
                <textarea name="desc_en" defaultValue={editingBook?.description.EN} placeholder="Desc EN" rows={2} className="w-full bg-zinc-100 dark:bg-zinc-800 p-4 rounded-2xl outline-none" />
                <textarea name="desc_bn" defaultValue={editingBook?.description.BN} placeholder="Desc BN" rows={2} className="w-full bg-zinc-100 dark:bg-zinc-800 p-4 rounded-2xl outline-none" />
                <div className="flex justify-end gap-4"><button type="button" onClick={() => setIsBookModalOpen(false)}>Cancel</button><button type="submit" className="bg-[#C1121F] text-white px-8 py-4 rounded-2xl font-bold">Save Book</button></div>
              </form>
            </motion.div>
          </div>
        )}

        {isBlogModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-zinc-950/80 backdrop-blur-sm">
            <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} className="bg-white dark:bg-zinc-900 w-full max-w-4xl rounded-[3rem] p-10 shadow-2xl space-y-6 overflow-y-auto max-h-[90vh]">
              <h3 className="text-xl font-black">Blog Authoring</h3>
              <form onSubmit={handleSaveBlog} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <select name="type" defaultValue={editingBlog?.type || 'article'} className="bg-zinc-100 dark:bg-zinc-800 p-4 rounded-2xl"><option value="article">Article</option><option value="video">Video</option><option value="image">Image</option></select>
                  <input name="category" defaultValue={editingBlog?.category} placeholder="Category" required className="bg-zinc-100 dark:bg-zinc-800 p-4 rounded-2xl" />
                </div>
                <input name="title_en" defaultValue={editingBlog?.title.EN} placeholder="Title EN" required className="w-full bg-zinc-100 dark:bg-zinc-800 p-4 rounded-2xl" />
                <input name="title_bn" defaultValue={editingBlog?.title.BN} placeholder="Title BN" required className="w-full bg-zinc-100 dark:bg-zinc-800 p-4 rounded-2xl" />
                <input name="image" defaultValue={editingBlog?.image} placeholder="Image URL" required className="w-full bg-zinc-100 dark:bg-zinc-800 p-4 rounded-2xl" />
                <input name="videoUrl" defaultValue={editingBlog?.videoUrl} placeholder="Vlog URL (Optional)" className="w-full bg-zinc-100 dark:bg-zinc-800 p-4 rounded-2xl" />
                <textarea name="excerpt_en" defaultValue={editingBlog?.excerpt.EN} placeholder="Excerpt EN" className="w-full bg-zinc-100 dark:bg-zinc-800 p-4 rounded-2xl" />
                <textarea name="excerpt_bn" defaultValue={editingBlog?.excerpt.BN} placeholder="Excerpt BN" className="w-full bg-zinc-100 dark:bg-zinc-800 p-4 rounded-2xl" />
                <textarea name="content_en" defaultValue={editingBlog?.content?.EN} placeholder="Content EN" rows={4} className="w-full bg-zinc-100 dark:bg-zinc-800 p-4 rounded-2xl" />
                <textarea name="content_bn" defaultValue={editingBlog?.content?.BN} placeholder="Content BN" rows={4} className="w-full bg-zinc-100 dark:bg-zinc-800 p-4 rounded-2xl" />
                <div className="flex justify-end gap-4"><button type="button" onClick={() => setIsBlogModalOpen(false)}>Cancel</button><button type="submit" className="bg-[#C1121F] text-white px-8 py-4 rounded-2xl font-bold">Publish Post</button></div>
              </form>
            </motion.div>
          </div>
        )}

        {isQuizModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-zinc-950/80 backdrop-blur-sm">
            <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} className="bg-white dark:bg-zinc-900 w-full max-w-2xl rounded-[3rem] p-10 shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto">
              <h3 className="text-xl font-black">Quiz Question Registry</h3>
              <form onSubmit={handleSaveQuiz} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-xs font-black uppercase tracking-widest text-zinc-400">Question Text</label>
                  <textarea name="question" defaultValue={editingQuiz?.question} placeholder="e.g. How do you say 'Thank you'?" required className="w-full bg-zinc-100 dark:bg-zinc-800 p-4 rounded-2xl outline-none resize-none" rows={2} />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  {[0, 1, 2, 3].map(i => (
                    <div key={i} className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-widest text-zinc-400">Option {i + 1}</label>
                      <input name={`o${i}`} defaultValue={editingQuiz?.options[i]} placeholder={`Option ${i + 1}`} required className="w-full bg-zinc-100 dark:bg-zinc-800 p-4 rounded-xl outline-none" />
                    </div>
                  ))}
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-black uppercase tracking-widest text-zinc-400">Correct Answer Index</label>
                  <select name="correct" defaultValue={editingQuiz?.correctAnswer || 0} className="w-full bg-zinc-100 dark:bg-zinc-800 p-4 rounded-2xl outline-none appearance-none">
                    <option value={0}>Option 1</option>
                    <option value={1}>Option 2</option>
                    <option value={2}>Option 3</option>
                    <option value={3}>Option 4</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-black uppercase tracking-widest text-zinc-400">Bangla Explanation</label>
                  <textarea name="explanation" defaultValue={editingQuiz?.explanation} placeholder="Explain why this is correct in Bangla..." required className="w-full bg-zinc-100 dark:bg-zinc-800 p-4 rounded-2xl outline-none resize-none" rows={3} />
                </div>

                <div className="flex justify-end gap-4">
                  <button type="button" onClick={() => setIsQuizModalOpen(false)} className="px-6 py-4 font-bold text-zinc-400">Cancel</button>
                  <button type="submit" className="bg-[#C1121F] text-white px-10 py-4 rounded-2xl font-bold">Save Question</button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

const StatCard = ({ icon: Icon, label, value, color }: any) => (
  <div className="bg-white dark:bg-zinc-900 p-8 rounded-[2.5rem] border border-zinc-200 dark:border-zinc-800 flex items-center gap-6 shadow-sm">
    <div className={`w-14 h-14 bg-zinc-50 dark:bg-zinc-800 rounded-2xl flex items-center justify-center ${color}`}><Icon className="w-7 h-7" /></div>
    <div><p className="text-[10px] font-black uppercase tracking-widest text-zinc-400 mb-1">{label}</p><h3 className="text-3xl font-black">{value}</h3></div>
  </div>
);

export default AdminDashboard;
