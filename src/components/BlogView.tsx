import { useState } from 'react';
import { BookOpen, Calendar, User, Clock, ArrowLeft, ChevronRight } from 'lucide-react';
import { BlogPost } from '../types';
import { BLOG_POSTS } from '../data';

export default function BlogView() {
  const [selectedPost, setSelectedPost] = useState<BlogPost | null>(null);

  if (selectedPost) {
    return (
      <div id="blog-detail-root" className="max-w-3xl mx-auto space-y-6 animate-fadeIn text-xs font-sans">
        {/* Back Button */}
        <button 
          onClick={() => setSelectedPost(null)}
          className="flex items-center gap-1.5 px-4 py-2 bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white rounded-full transition-all cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Blog List
        </button>

        {/* Hero image banner */}
        <div className="relative aspect-video w-full rounded-2xl overflow-hidden bg-zinc-950 border border-zinc-800 shadow-md">
          <img 
            src={selectedPost.image} 
            alt={selectedPost.title} 
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
          <div className="absolute top-4 left-4 px-3 py-1 bg-purple-600 text-white font-sans font-bold uppercase tracking-wider rounded text-[10px]">
            {selectedPost.category}
          </div>
        </div>

        {/* Title and Metadata */}
        <div className="space-y-4">
          <h1 className="text-2xl sm:text-3xl font-sans font-black text-zinc-100 tracking-tight leading-tight">
            {selectedPost.title}
          </h1>

          <div className="flex flex-wrap gap-4 text-[11px] font-mono text-zinc-500 pb-4 border-b border-zinc-800">
            <span className="flex items-center gap-1"><Calendar className="h-3.5 w-3.5" /> {selectedPost.date}</span>
            <span className="flex items-center gap-1"><User className="h-3.5 w-3.5" /> By {selectedPost.author}</span>
            <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> {selectedPost.readTime}</span>
          </div>
        </div>

        {/* Content body */}
        <div className="text-zinc-300 leading-relaxed text-sm whitespace-pre-wrap space-y-4 font-sans">
          {selectedPost.content}
        </div>
      </div>
    );
  }

  return (
    <div id="blog-view-root" className="space-y-8 animate-fadeIn text-xs font-sans">
      {/* Intro Header */}
      <div className="space-y-2 text-center md:text-left max-w-lg">
        <div className="flex items-center gap-2 justify-center md:justify-start">
          <BookOpen className="h-5 w-5 text-purple-400" />
          <span className="font-mono text-xs uppercase text-purple-400 font-bold tracking-wider">Nexus Developer Journal</span>
        </div>
        <h2 className="text-3xl font-sans font-black text-white tracking-tight leading-tight uppercase">
          ARCADE INSIGHTS & BLOGS
        </h2>
        <p className="text-xs text-zinc-400 leading-relaxed">
          Stay updated with high-performance game loops, AI storytelling tech, retro revivals, and standard indie game designs directly from the Arcade development squad.
        </p>
      </div>

      {/* Grid of articles */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {BLOG_POSTS.map((post) => (
          <div 
            key={post.id}
            onClick={() => setSelectedPost(post)}
            className="group bg-[#09090b] border border-zinc-800 hover:border-purple-500/20 rounded-xl overflow-hidden flex flex-col justify-between cursor-pointer transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_4px_15px_rgba(147,51,234,0.05)]"
          >
            {/* Banner */}
            <div className="relative aspect-video w-full bg-zinc-950 overflow-hidden">
              <img 
                src={post.image} 
                alt={post.title} 
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                loading="lazy"
                referrerPolicy="no-referrer"
              />
              <div className="absolute top-3 left-3 px-2 py-0.5 bg-zinc-950/80 border border-zinc-800 text-[9px] font-mono text-purple-400 uppercase tracking-wider rounded">
                {post.category}
              </div>
            </div>

            {/* Info */}
            <div className="p-4 flex-1 flex flex-col justify-between space-y-4">
              <div className="space-y-2">
                <span className="text-[10px] font-mono text-zinc-500 block">{post.date}</span>
                <h3 className="font-sans font-bold text-base text-zinc-100 group-hover:text-purple-400 transition-colors leading-tight line-clamp-1">
                  {post.title}
                </h3>
                <p className="text-xs font-sans text-zinc-400 leading-relaxed line-clamp-2">
                  {post.excerpt}
                </p>
              </div>

              {/* Footer */}
              <div className="flex items-center justify-between pt-2 border-t border-zinc-800 text-[10px] font-mono text-zinc-500">
                <span className="truncate">By {post.author}</span>
                <span className="text-purple-400 hover:text-purple-300 font-bold flex items-center gap-0.5">
                  Read Article <ChevronRight className="h-3 w-3" />
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
