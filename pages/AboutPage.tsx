
import React from 'react';
// Use a cast to any to bypass broken type definitions for motion components in this environment
import { motion as m } from 'framer-motion';
const motion = m as any;
import { Award, Book, Heart, Search } from 'lucide-react';
import { Language } from '../types';

interface Props { lang: Language; }

const AboutPage: React.FC<Props> = ({ lang }) => {
  const timeline = [
    { year: '2016', title: { EN: 'Graduated from Yunnan University', BN: 'ইউনান বিশ্ববিদ্যালয় থেকে স্নাতক' } },
    { year: '2018', title: { EN: 'Started teaching in Dhaka', BN: 'ঢাকায় শিক্ষকতা শুরু' } },
    { year: '2020', title: { EN: 'Published First Bengali-Chinese Guide', BN: 'প্রথম বাংলা-চাইনিজ গাইড প্রকাশ' } },
    { year: '2023', title: { EN: 'Official Interpreter for Major Trade Expos', BN: 'প্রধান ট্রেড এক্সপোর অফিসিয়াল অনুবাদক' } },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 py-16">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-16 mb-24 items-center">
        <motion.div
           initial={{ opacity: 0, x: -50 }}
           whileInView={{ opacity: 1, x: 0 }}
           viewport={{ once: true }}
           className="relative flex justify-center lg:justify-start"
        >
          {/* Wrapper for image and badge to ensure perfect alignment */}
          <div className="relative w-full max-w-md">
            <div className="aspect-[3/4] rounded-[4rem] overflow-hidden bg-zinc-200 shadow-2xl relative">
              <img src="https://i.ibb.co.com/w3Q2J8G/1000127502.jpg" className="w-full h-full object-cover" alt="Md. Masud Rana" />
            </div>
            {/* The Badge - Positioned absolutely to the image container */}
            <div className="absolute -top-6 -right-6 md:-top-10 md:-right-10 w-32 h-32 md:w-40 md:h-40 bg-[#C1121F] rounded-full flex items-center justify-center text-white p-4 md:p-6 text-center text-xs md:text-sm font-bold rotate-12 shadow-xl z-10">
              7+ {lang === 'EN' ? 'Years of Experience' : 'বছরের অভিজ্ঞতা'}
            </div>
          </div>
        </motion.div>
        
        <div className="text-center md:text-left">
          <h1 className="text-5xl font-bold mb-8 text-zinc-900 dark:text-white">
            {lang === 'EN' ? "Hi, I'm Masud." : "আমি মাসুদ।"}
          </h1>
          <p className="text-xl text-zinc-500 dark:text-zinc-400 mb-8 leading-relaxed">
            {lang === 'EN' 
              ? "My journey with the Chinese language began in 2012. After living in China for several years, I realized the immense gap in quality Chinese learning resources for Bengalis. I dedicated my life to bridging this gap." 
              : "চীনা ভাষার সাথে আমার যাত্রা শুরু ২০১২ সালে। চীনে বেশ কয়েক বছর থাকার পর, আমি বাঙালিদের জন্য মানসম্পন্ন চাইনিজ লার্নিং রিসোর্সের অভাব অনুভব করি। এই ব্যবধান দূর করতে আমি আমার জীবন উৎসর্গ করেছি।"}
          </p>
          <div className="space-y-6 flex flex-col items-center md:items-start">
            <div className="flex gap-4">
              <Award className="w-6 h-6 text-[#C1121F] shrink-0" />
              <div className="text-left">
                <h4 className="font-bold text-zinc-900 dark:text-white">{lang === 'EN' ? 'Top Rated Instructor' : 'টপ রেটেড ইন্সট্রাক্টর'}</h4>
                <p className="text-sm text-zinc-500 dark:text-zinc-400">{lang === 'EN' ? 'Certified HSK 6 Master and Expert Trainer.' : 'প্রত্যয়িত HSK ৬ মাস্টার এবং বিশেষজ্ঞ প্রশিক্ষক।'}</p>
              </div>
            </div>
            <div className="flex gap-4">
              <Book className="w-6 h-6 text-[#C1121F] shrink-0" />
              <div className="text-left">
                <h4 className="font-bold text-zinc-900 dark:text-white">{lang === 'EN' ? 'Author & Researcher' : 'লেখক ও গবেষক'}</h4>
                <p className="text-sm text-zinc-500 dark:text-zinc-400">{lang === 'EN' ? 'Authored 3 best-selling books on Chinese language.' : 'চাইনিজ ভাষার ওপর ৩টি বেস্ট সেলিং বইয়ের লেখক।'}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <section className="py-24 border-y border-zinc-200 dark:border-zinc-800">
        <h2 className="text-4xl font-black text-center mb-16 text-zinc-900 dark:text-white tracking-tight">
          {lang === 'EN' ? 'My Journey' : 'আমার যাত্রা'}
        </h2>
        <div className="max-w-4xl mx-auto space-y-12 relative before:content-[''] before:absolute before:left-[11px] md:before:left-1/2 before:top-0 before:bottom-0 before:w-px before:bg-zinc-200 dark:before:bg-zinc-800">
          {timeline.map((item, i) => (
            <motion.div 
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className={`relative flex items-center gap-8 ${i % 2 === 0 ? 'md:flex-row-reverse' : ''}`}
            >
              <div className="w-6 h-6 rounded-full bg-[#C1121F] border-4 border-white dark:border-zinc-950 z-10 shrink-0"></div>
              <div className="flex-1 p-8 bg-zinc-50 dark:bg-zinc-900 rounded-[2.5rem] border border-zinc-200 dark:border-zinc-800 text-center shadow-sm hover:shadow-md transition-all flex flex-col items-center">
                <span className="text-sm font-black text-[#C1121F] tracking-widest block mb-2">{item.year}</span>
                <h4 className="text-xl font-bold text-zinc-900 dark:text-white leading-tight mx-auto">{item.title[lang]}</h4>
              </div>
              <div className="flex-1 hidden md:block"></div>
            </motion.div>
          ))}
        </div>
      </section>

      <section className="py-24 text-center">
        <div className="max-w-3xl mx-auto px-4 flex flex-col items-center">
          <div className="text-6xl md:text-8xl text-zinc-100 dark:text-zinc-900 chinese-font mb-8 select-none">三人行, 必有我师</div>
          <div className="relative z-10 text-center">
            <h3 className="text-2xl md:text-3xl font-bold mb-4 italic text-zinc-900 dark:text-white">"Sān rén xíng, bì yǒu wǒ shī"</h3>
            <p className="text-xl md:text-2xl text-zinc-500 dark:text-zinc-400 font-medium leading-relaxed max-w-2xl mx-auto">
              {lang === 'EN' 
                ? '"When three people walk together, there is always one who can be my teacher."' 
                : '"যখন তিনজন একসাথে হাঁটে, তখন অবশ্যই তাদের মধ্যে একজন আমার শিক্ষক হতে পারে।"'}
            </p>
            <p className="mt-6 text-sm font-black text-[#C1121F] uppercase tracking-[0.3em]">- Confucius</p>
          </div>
        </div>
      </section>
    </div>
  );
};

export default AboutPage;
