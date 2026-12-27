import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Search, 
  ChevronRight, 
  Plus, 
  GraduationCap, 
  FileText, 
  Sparkles,
  Loader2,
  ArrowLeft,
  ArrowRight,
  Brain,
  ShieldCheck,
  ChevronDown,
  Send,
  MessageSquare,
  FileCheck,
  PhoneCall,
  Calendar,
  Database,
  AlertCircle,
  CheckCircle2,
  Users,
  User,
  Instagram,
  ExternalLink,
  Menu,
  X,
  FileDown,
  Lock,
  Copy,
  Check
} from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

import { Institute, Professor, ResearchTopic, INITIAL_INSTITUTES, NewsItem } from './types';
import { getFacultyData, generateResearchTopics, generateFullProposal, getProfessorPublications, getLatestNews, getInstituteNameFromUrl } from './services/aiService';
import { sendProposalEmails } from './services/emailService';
import { CURATED_FACULTY } from './facultyData';
import { FACULTY_DATABASE, NEWS_DATABASE, getFacultyForInstitute } from './staticDatabase';
import { PdfModal } from './components/PdfModal';
import BrainBackground from './components/BrainBackground';
import { BrainMapAnimation } from './components/BrainMapAnimation';
import { jsPDF } from 'jspdf';

// Firebase Firestore & Db Service Integrations
import { db } from './firebase';
import { doc, onSnapshot } from 'firebase/firestore';
import {
  saveUserProfile,
  getUserProfile,
  submitPaymentScreenshot,
  saveProposal,
  getUserProposals,
  getAllPaymentSubmissions,
  getAllUserProfiles,
  getAllProposals,
  updatePaymentStatus,
  updateUserPremiumStatus,
  UserProfile,
  PaymentSubmission,
  SavedProposal
} from './services/dbService';

const isSuperUser = (email: string, phone: string) => {
  const e = email?.toLowerCase().trim() || '';
  const p = phone?.trim() || '';
  return e === 'sigmamind20598@gmail.com' || p === '7092884311' || p === '8130330373';
};

const MAX_FREE_PROPOSALS = 1; // Set to 1 to enable free proposals

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

function FunnyLoader({ isInitial = false, customMessage = null }: { isInitial?: boolean, customMessage?: string | null }) {
  const [messageIndex, setMessageIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const messages = [
    "Reticulating splines...",
    "Feeding the research hamsters...",
    "Consulting the academic oracle...",
    "Polishing the citations...",
    "Sleep-depriving the grad students...",
    "Brewing strong coffee for the AI...",
    "Translating professor-speak to English...",
    "Searching for that one missing semicolon...",
    "Good things take time (unlike my thesis defense)...",
    "Almost there, just checking the p-values...",
    "Finalizing the bibliography (the hardest part)...",
    "Downloading more RAM...",
    "Optimizing the neural pathways...",
    "Checking for tenure-track openings...",
    "Ignoring reviewer #2's comments...",
    "Formatting the LaTeX table (pray for me)..."
  ];

  useEffect(() => {
    const messageInterval = setInterval(() => {
      setMessageIndex((prev) => (prev + 1) % messages.length);
    }, 2000);

    const progressInterval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) return 100;
        // If it's the initial load, make it take about 15 seconds
        if (isInitial) {
          const increment = prev < 30 ? 1.5 : prev < 70 ? 0.5 : prev < 90 ? 0.2 : 0.05;
          return Math.min(99.9, prev + increment);
        }
        // Otherwise, use the standard faster increment
        const increment = prev < 30 ? 2 : prev < 70 ? 0.8 : prev < 90 ? 0.3 : 0.1;
        return Math.min(99.9, prev + increment);
      });
    }, 100);

    return () => {
      clearInterval(messageInterval);
      clearInterval(progressInterval);
    };
  }, [isInitial]);

  return (
    <div className="h-full flex flex-col items-center justify-center text-white/40 p-8 relative overflow-hidden">
      <div className="absolute inset-0 z-0 opacity-10 pointer-events-none flex items-center justify-center">
        <img src="https://images.unsplash.com/photo-1559757175-5700dde675bc?q=80&w=2000&auto=format&fit=crop" alt="3D Brain" className="w-full h-full object-cover mix-blend-screen" />
      </div>
      <div className="absolute inset-0 z-0 bg-gradient-to-b from-[#050505]/80 via-[#050505]/90 to-[#050505] pointer-events-none"></div>
      
      <div className="relative z-10 flex flex-col items-center">
        <div className="relative mb-8">
          <div className="w-24 h-24 rounded-full border-4 border-white/5 flex items-center justify-center relative overflow-hidden">
            <motion.div 
              className="absolute bottom-0 left-0 right-0 bg-emerald-500/20"
              initial={{ height: 0 }}
              animate={{ height: `${progress}%` }}
              transition={{ duration: 0.1 }}
            />
            <Loader2 className="animate-spin text-emerald-600 relative z-10" size={40} />
          </div>
          <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 bg-emerald-600 text-white text-[8px] font-black px-2 py-0.5 rounded-full shadow-lg">
            {Math.floor(progress)}%
          </div>
        </div>
        
        <AnimatePresence mode="wait">
          <motion.p
            key={customMessage ? 'custom' : messageIndex}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="text-sm font-medium text-white/60 mb-2 text-center min-h-[40px] max-w-md"
          >
            {customMessage || messages[messageIndex]}
          </motion.p>
        </AnimatePresence>
        
        <p className="font-black animate-pulse tracking-[0.3em] uppercase text-[10px] text-emerald-500/40">
          {isInitial ? "Initializing Research Domain" : "Loading Intelligence"}
        </p>

        <div className="mt-8 w-64 h-1 bg-white/5 rounded-full overflow-hidden">
          <motion.div 
            className="h-full bg-emerald-500"
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.1 }}
          />
        </div>
        
        <p className="mt-4 text-[8px] uppercase tracking-widest text-white/20">
          {isInitial ? `Estimated wait: ${Math.max(0, Math.ceil((100 - progress) / 6.6))}s` : `Est. wait: ${Math.max(0, Math.ceil((100 - progress) / 5))}s`}
        </p>

        <div className="mt-12 p-4 bg-white/5 rounded-xl border border-white/10 max-w-xs text-center backdrop-blur-sm">
          <p className="text-[8px] uppercase tracking-widest text-emerald-500/60 font-bold mb-1">Pro Tip</p>
          <p className="text-[9px] text-white/40 leading-relaxed italic">
            {isInitial ? "\"Good things take time (unlike my thesis defense).\"" : "\"A PhD is just a very long loading screen for your career.\""}
          </p>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [mode, setMode] = useState<'home' | 'directory' | 'custom' | 'news' | 'review' | 'guidance' | 'contact' | 'mock'>('home');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const sortedInstitutes = React.useMemo(() => [...INITIAL_INSTITUTES].sort((a, b) => {
    const isAiitA = a.name.includes('IIT') || a.name.includes('IIM');
    const isAiitB = b.name.includes('IIT') || b.name.includes('IIM');
    if (isAiitA && !isAiitB) return -1;
    if (!isAiitA && isAiitB) return 1;
    return a.name.localeCompare(b.name);
  }), []);

  const [institutesList, setInstitutesList] = useState<Institute[]>(sortedInstitutes);
  const [selectedInstitute, setSelectedInstitute] = useState<Institute | null>(null);
  const [professors, setProfessors] = useState<Professor[]>([]);
  const [selectedProfessor, setSelectedProfessor] = useState<Professor | null>(null);
  const [topics, setTopics] = useState<ResearchTopic[]>([]);
  const [selectedTopic, setSelectedTopic] = useState<ResearchTopic | null>(null);
  const [proposal, setProposal] = useState<string | null>(null);
  const [isProposalUnlocked, setIsProposalUnlocked] = useState(false);
  const [isPremiumUnlocked, setIsPremiumUnlocked] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isAppInitializing, setIsAppInitializing] = useState(false);
  const [newsCategoryFilter, setNewsCategoryFilter] = useState<string>('ALL');
  const [view, setView] = useState<'faculty' | 'topics' | 'proposal' | 'profile'>('faculty');
  const [profDetails, setProfDetails] = useState<{ 
    bio: string, 
    publications: string[], 
    citationTrend: any[], 
    publicationTrend: any[],
    orcid?: string,
    vidwanId?: string,
    researchGate?: string
  } | null>(null);
  const [newInstituteLink, setNewInstituteLink] = useState('');
  const [isAddingInstitute, setIsAddingInstitute] = useState(false);
  const [news, setNews] = useState<NewsItem[]>([]);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [proposalsGenerated, setProposalsGenerated] = useState(() => {
    const saved = localStorage.getItem('proposalsGenerated');
    return saved ? parseInt(saved, 10) : 0;
  });
  const [showLeadModal, setShowLeadModal] = useState(false);
  const [pendingTopic, setPendingTopic] = useState<ResearchTopic | null>(null);
  const [pendingProfessor, setPendingProfessor] = useState<Professor | null>(null);
  const [loadingMessage, setLoadingMessage] = useState<string | null>(null);
  const [userName, setUserName] = useState(() => localStorage.getItem('crid_userName') || '');
  const [showPricingModal, setShowPricingModal] = useState(false);
  const [upiCopied, setUpiCopied] = useState(false);
  const [proposalNotice, setProposalNotice] = useState<string | null>(null);

  // Database-driven Unlocks & Payment Screenshot states
  const [screenshotBase64, setScreenshotBase64] = useState<string | null>(null);
  const [paymentPending, setPaymentPending] = useState(false);
  const [isUploadingScreenshot, setIsUploadingScreenshot] = useState(false);

  // Admin Panel states
  const [adminPayments, setAdminPayments] = useState<PaymentSubmission[]>([]);
  const [adminUsers, setAdminUsers] = useState<UserProfile[]>([]);
  const [adminProposals, setAdminProposals] = useState<SavedProposal[]>([]);
  const [adminPasscode, setAdminPasscode] = useState('');
  const [viewingScreenshot, setViewingScreenshot] = useState<PaymentSubmission | null>(null);
  const [adminSearch, setAdminSearch] = useState('');
  const [adminActiveTab, setAdminActiveTab] = useState<'payments' | 'users' | 'proposals'>('payments');

  // Custom Proposal Form State
  const [customDomain, setCustomDomain] = useState('');
  const [customInst, setCustomInst] = useState('');
  const [customProf, setCustomProf] = useState('');
  const [customTopic, setCustomTopic] = useState('');

  // Contact Info State
  const [userEmail, setUserEmail] = useState(() => localStorage.getItem('crid_userEmail') || '');
  const [userPhone, setUserPhone] = useState(() => localStorage.getItem('crid_userPhone') || '');

  // Mock Interview Form State
  const [bachelorsDetails, setBachelorsDetails] = useState('');
  const [mastersDetails, setMastersDetails] = useState('');
  const [dissertationDetails, setDissertationDetails] = useState('');
  const [projectDetails, setProjectDetails] = useState('');
  const [jobDetails, setJobDetails] = useState('');
  const [otherDetails, setOtherDetails] = useState('');

  const [searchTerm, setSearchTerm] = useState('');
  const [lastError, setLastError] = useState<string | null>(null);
  const [showBrainAnimation, setShowBrainAnimation] = useState(false);
  const [animationKeywords, setAnimationKeywords] = useState<string[]>([]);

  const filteredInstitutes = institutesList.filter(inst => 
    inst.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    inst.location?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const fetchNews = async (isInitial = false) => {
    if (!isInitial) setIsLoading(true);
    setNews(NEWS_DATABASE); // Show static news instantly
    setLastError(null);
    
    if (isInitial) {
      // Do not fetch AI news on initial load to save costs
      return;
    }

    try {
      const data = await getLatestNews();
      if (data && data.length > 0) {
        setNews(data); // Replace with Gemini news if successful
      }
    } catch (error) {
      console.error("Failed to fetch AI news:", error);
      // Keep static news on error
    } finally {
      if (!isInitial) setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchNews(true);
  }, []);

  // Save contact details to localStorage & sync profile in Firestore
  useEffect(() => {
    if (userName) {
      localStorage.setItem('crid_userName', userName);
    }
  }, [userName]);

  useEffect(() => {
    if (userEmail) {
      localStorage.setItem('crid_userEmail', userEmail);
      // Sync user profile in background
      saveUserProfile({
        email: userEmail,
        name: userName,
        phone: userPhone,
        proposalsGeneratedCount: proposalsGenerated
      }).catch(err => console.error("Error syncing profile:", err));
    }
  }, [userEmail, userName, userPhone, proposalsGenerated]);

  useEffect(() => {
    if (userPhone) {
      localStorage.setItem('crid_userPhone', userPhone);
    }
  }, [userPhone]);

  // Real-time Firestore Sync for premium status
  useEffect(() => {
    if (!userEmail) return;
    const emailClean = userEmail.toLowerCase().trim();
    
    const unsub = onSnapshot(doc(db, 'users', emailClean), (snap) => {
      if (snap.exists()) {
        const data = snap.data() as UserProfile;
        setIsPremiumUnlocked(data.premiumUnlocked);
        console.log("Real-time premium state synced:", data.premiumUnlocked);
      }
    }, (error) => {
      console.error("Error listening to user profile:", error);
    });
    
    return () => unsub();
  }, [userEmail]);

  useEffect(() => {
    setIsSubmitted(false);
  }, [mode]);

  const loadFaculty = async (name: string) => {
    if (!name) return;
    
    setIsLoading(true);
    setProfessors([]);
    setLastError(null);
    
    try {
      const data = getFacultyForInstitute(name);
      setProfessors(data);
    } catch (error) {
      console.error("Failed to load faculty:", error);
      setLastError(error instanceof Error ? error.message : String(error));
    } finally {
      setIsLoading(false);
      setView('faculty');
      setSelectedProfessor(null);
    }
  };

  const handleProfessorClick = async (prof: Professor) => {
    setSelectedProfessor(prof);
    setProfDetails(null); // Clear previous details
    // We don't set global isLoading here anymore to allow the profile header to show immediately
    // Instead, the profile view handles its own loading state via profDetails null check
    setView('profile');
    
    // Use static data if available
    if (prof.topPapers && prof.topPapers.length > 0) {
      setProfDetails({
        bio: prof.focus || "Research profile information.",
        publications: prof.topPapers,
        citationTrend: prof.citationTrend || [],
        publicationTrend: prof.publicationTrend || [],
        orcid: prof.orcid,
        vidwanId: prof.vidwanId,
        researchGate: prof.researchGate
      });
      return;
    }

    try {
      const details = await getProfessorPublications(prof.name, selectedInstitute?.name || '', prof.scholarLink);
      // Merge with static IDs from prof object if AI didn't find them
      setProfDetails({
        ...details,
        orcid: prof.orcid || details.orcid,
        vidwanId: prof.vidwanId || details.vidwanId,
        researchGate: prof.researchGate || details.researchGate
      });
    } catch (error) {
      console.error("Failed to load professor profile:", error);
      setProfDetails({
        bio: "Information currently unavailable. Please try again later.",
        publications: [],
        citationTrend: [],
        publicationTrend: [],
        orcid: prof.orcid,
        vidwanId: prof.vidwanId,
        researchGate: prof.researchGate
      });
    }
  };

  const handleProfessorSelect = async (prof: Professor) => {
    setSelectedProfessor(prof);
    setTopics([]); // Clear previous topics
    setLastError(null);
    
    // Ensure we have profDetails (publications) for the animation
    if (!profDetails || selectedProfessor?.id !== prof.id) {
      if (prof.topPapers && prof.topPapers.length > 0) {
        setProfDetails({
          bio: prof.focus || "Research profile information.",
          publications: prof.topPapers,
          citationTrend: prof.citationTrend || [],
          publicationTrend: prof.publicationTrend || [],
          orcid: prof.orcid,
          vidwanId: prof.vidwanId,
          researchGate: prof.researchGate
        });
      } else {
        // Fetch details if not in static data
        try {
          const details = await getProfessorPublications(prof.name, selectedInstitute?.name || '', prof.scholarLink);
          setProfDetails({
            ...details,
            orcid: prof.orcid || details.orcid,
            vidwanId: prof.vidwanId || details.vidwanId,
            researchGate: prof.researchGate || details.researchGate
          });
        } catch (error) {
          console.error("Failed to load professor profile for animation:", error);
        }
      }
    }

    // 1. Handle Static Data Case
    if (prof.researchIdeas && prof.researchIdeas.length > 0) {
      setTopics(prof.researchIdeas);
      // Extract keywords from specialization or focus for the animation
      let extracted: string[] = [];
      if (prof.focus) {
        extracted = [...extracted, ...prof.focus.split(/[,.]/).map(s => s.trim()).filter(Boolean)];
      }
      if (prof.specialization) {
        extracted = [...extracted, ...prof.specialization.split(/[,.]/).map(s => s.trim()).filter(Boolean)];
      }
      
      const keywords = extracted.length > 0 ? extracted : ["Research", "Innovation", "Methodology"];
      setAnimationKeywords(keywords);
      setShowBrainAnimation(true);
      return;
    }

    // 2. Handle AI Generation Case (with Firestore Caching)
    setIsLoading(true);
    setLoadingMessage("Analyzing research profile and identifying gaps...");
    
    try {
      const result = await generateResearchTopics(prof, selectedInstitute?.name || '');
      if (result && result.topics.length > 0) {
        setAnimationKeywords(result.keywords.slice(0, 6));
        setTopics(result.topics);
        setShowBrainAnimation(true);
      } else {
        setLastError("Failed to generate research topics. Please try again.");
      }
    } catch (error) {
      console.error("Failed to generate topics:", error);
      setLastError(error instanceof Error ? error.message : "An unexpected error occurred while generating topics.");
    } finally {
      setIsLoading(false);
      setLoadingMessage(null);
    }
  };

  const handleTopicSelect = (topic: ResearchTopic) => {
    // Check cache first
    const cacheKey = `proposal_${topic.id}_${selectedProfessor?.id}`;
    const cached = localStorage.getItem(cacheKey);
    if (cached) {
      const index = topics.findIndex(t => t.id === topic.id);
      const unlocked = isPremiumUnlocked || isSuperUser(userEmail, userPhone) || (index === 0);
      
      setSelectedTopic(topic);
      setProposal(cached);
      setIsProposalUnlocked(unlocked);
      setView('proposal');
      return;
    }

    setPendingTopic(topic);
    if (!userEmail || !userPhone || !userName) {
      setShowLeadModal(true);
      return;
    }
    
    // Always generate the proposal, email to admin sigmamind20598@gmail.com, and present unlock instructions
    handleStartProposalGeneration(topic);
  };

  const handleStartProposalGeneration = async (topic: ResearchTopic) => {
    setSelectedTopic(topic);
    setIsLoading(true);
    setLoadingMessage("Synthesizing your PhD research proposal... Tailoring methodology, literature gap, and citations for your selected professor.");
    
    try {
      const fullProposal = await generateFullProposal(
        topic, 
        selectedProfessor?.name || '', 
        selectedProfessor?.specialization || '',
        selectedInstitute?.name || ''
      );
      
      // Save to cache
      const cacheKey = `proposal_${topic.id}_${selectedProfessor?.id}`;
      localStorage.setItem(cacheKey, fullProposal);
      
      setProposalsGenerated(prev => {
        const newVal = prev + 1;
        localStorage.setItem('proposalsGenerated', newVal.toString());
        return newVal;
      });
      
      setProposal(fullProposal);
      
      // Save proposal to Firestore for persistence & history
      await saveProposal({
        email: userEmail,
        userName,
        userPhone,
        topicTitle: topic.title,
        professorName: selectedProfessor?.name || '',
        instituteName: selectedInstitute?.name || '',
        content: fullProposal
      }).catch(err => console.error("Error saving proposal to Firestore:", err));
      
      // Unlock if user is verified premium or a superuser (admin)
      const unlocked = isPremiumUnlocked || isSuperUser(userEmail, userPhone);
      setIsProposalUnlocked(unlocked);
      setView('proposal');
      
      // Dispatch proposal to admin email (sigmamind20598@gmail.com)
      await sendProposalEmails(
        userEmail,
        userPhone,
        userName,
        fullProposal,
        topic.title,
        true
      );
      
      setProposalNotice("Proposal created and dispatched to SigmaMind Academic Review (sigmamind20598@gmail.com). To unlock full document & download PDF, pay ₹99 via UPI (8130330373@ibl) and message on WhatsApp!");
      
    } catch (error) {
      console.error("Error in handleStartProposalGeneration:", error);
    } finally {
      setIsLoading(false);
      setLoadingMessage(null);
    }
  };

  const handleLeadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userEmail || !userPhone || !userName) return;
    
    setShowLeadModal(false);

    if (pendingProfessor) {
      const prof = pendingProfessor;
      setPendingProfessor(null);
      handleProfessorSelect(prof);
      return;
    }

    if (pendingTopic) {
      const t = pendingTopic;
      setPendingTopic(null);
      handleStartProposalGeneration(t);
    }
  };

  const handleDownloadPDF = () => {
    if (!proposal || !selectedTopic) return;
    
    const doc = new jsPDF();
    const margin = 10;
    const pageWidth = doc.internal.pageSize.getWidth();
    const contentWidth = pageWidth - (margin * 2);
    
    doc.setFontSize(20);
    doc.text('Research Proposal', pageWidth / 2, 20, { align: 'center' });
    
    doc.setFontSize(14);
    doc.text(`Topic: ${selectedTopic.title}`, margin, 35);
    
    doc.setFontSize(10);
    doc.text(`Generated for: ${userName} (${userEmail})`, margin, 45);
    doc.text(`Phone: ${userPhone}`, margin, 50);
    doc.text('------------------------------------------------------------', margin, 55);
    
    doc.setFontSize(11);
    const splitText = doc.splitTextToSize(proposal, contentWidth);
    doc.text(splitText, margin, 65);
    
    doc.save(`${selectedTopic.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_proposal.pdf`);
  };

  const [proposalCopied, setProposalCopied] = useState(false);

  const handleDownloadTXT = () => {
    if (!proposal || !selectedTopic) return;
    const element = document.createElement("a");
    const file = new Blob([`RESEARCH PROPOSAL\nTopic: ${selectedTopic.title}\nGenerated for: ${userName} (${userEmail})\nPhone: ${userPhone}\n\n${proposal}`], {type: 'text/plain'});
    element.href = URL.createObjectURL(file);
    element.download = `${selectedTopic.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_proposal.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const handleCopyProposal = () => {
    if (!proposal) return;
    navigator.clipboard.writeText(proposal);
    setProposalCopied(true);
    setTimeout(() => setProposalCopied(false), 2000);
  };

  const handleCopyUpiId = () => {
    navigator.clipboard.writeText("8130330373@ibl");
    setUpiCopied(true);
    setTimeout(() => setUpiCopied(false), 2000);
  };

  const handleShareWhatsApp = () => {
    if (!proposal || !selectedTopic) return;
    const briefText = proposal.slice(0, 800) + (proposal.length > 800 ? "...\n\n[Full proposal available on the app!]" : "");
    const message = `Hello SigmaMind Team! I generated a PhD proposal on the platform:\n\n*Topic:* ${selectedTopic.title}\n*Student Name:* ${userName}\n*Email:* ${userEmail}\n*Phone:* ${userPhone}\n\n*Proposal Preview:*\n${briefText}`;
    window.open(`https://wa.me/917092884311?text=${encodeURIComponent(message)}`, '_blank');
  };

  const handleWhatsAppRedirect = async (amount: number, context: string) => {
    if (!userEmail || !userPhone || !userName) {
      setShowLeadModal(true);
      return;
    }
    const topicToGenerate = pendingTopic || selectedTopic;
    const topicName = topicToGenerate?.title || 'Research Proposal';
    const message = `Hello SigmaMind team! I just made a payment of ₹${amount} for ${context}.\n\nName: ${userName}\nEmail: ${userEmail}\nPhone: ${userPhone}\nTopic: ${topicName}\nPaid to UPI: 8130330373@ibl\n\nAttached is my payment screenshot. Please unlock my proposal and send the PDF.`;
    const encodedMessage = encodeURIComponent(message);
    
    // Open WhatsApp to 7092884311
    window.open(`https://wa.me/917092884311?text=${encodedMessage}`, '_blank');
    
    setShowPricingModal(false);
    
    if (isSuperUser(userEmail, userPhone)) {
      setIsPremiumUnlocked(true);
      setIsProposalUnlocked(true);
    }
    
    if (topicToGenerate && !proposal) {
      handleStartProposalGeneration(topicToGenerate);
    }
  };

  const handleUnlockProposal = () => {
    const amount = isSuperUser(userEmail, userPhone) ? 1 : 99;
    handleWhatsAppRedirect(amount, 'PhD Research Proposal & PDF Unlock');
  };

  const handleManualPaidRequest = async (amount: number, type: 'single') => {
    handleWhatsAppRedirect(amount, 'PhD Research Proposal');
  };

  const handleScreenshotChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    if (file.size > 4 * 1024 * 1024) {
      alert("Image is too large. Please upload an image under 4MB.");
      return;
    }
    
    const reader = new FileReader();
    reader.onload = () => {
      setScreenshotBase64(reader.result as string);
    };
    reader.onerror = (err) => {
      console.error("FileReader Error:", err);
    };
    reader.readAsDataURL(file);
  };

  const handleScreenshotSubmit = async () => {
    if (!screenshotBase64) {
      alert("Please upload a payment screenshot first.");
      return;
    }
    
    setIsUploadingScreenshot(true);
    const amount = isSuperUser(userEmail, userPhone) ? 1 : 99;
    const topicToGenerate = pendingTopic || selectedTopic;
    const topicName = topicToGenerate?.title || 'Unlock Premium Proposal';
    
    try {
      // 1. Submit to Firestore
      await submitPaymentScreenshot({
        email: userEmail,
        name: userName,
        phone: userPhone,
        screenshot: screenshotBase64,
        topicTitle: topicName,
        amount
      });
      
      // 2. Submit to Backend API (sends email with image buffer)
      await fetch('/api/submit-payment-screenshot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userName,
          userEmail,
          userPhone,
          topicTitle: topicName,
          amount,
          screenshot: screenshotBase64
        })
      });
      
      setPaymentPending(true);
      
      // Auto-redirect to WhatsApp to notify the admin instantly (+91 7092884311)
      const message = `Hello SigmaMind team! I just made a payment of ₹${amount} for: ${topicName} and uploaded my screenshot on the app.\n\nName: ${userName}\nEmail: ${userEmail}\nPhone: ${userPhone}\nPaid to UPI: 8130330373@ibl\n\nPlease verify and unlock my proposal!`;
      const encodedMessage = encodeURIComponent(message);
      
      try {
        window.open(`https://wa.me/917092884311?text=${encodedMessage}`, '_blank');
      } catch (e) {
        console.error("Failed to auto-open WhatsApp:", e);
      }
      
      setProposalNotice("Payment screenshot uploaded! Admin notified at sigmamind20598@gmail.com. We also opened WhatsApp so you can ping the admin for immediate activation.");
      
    } catch (error) {
      console.error("Screenshot submission error:", error);
      alert("Failed to upload screenshot. Please try again or send it directly on WhatsApp (+91 7092884311).");
    } finally {
      setIsUploadingScreenshot(false);
    }
  };

  // ADMIN DASHBOARD FUNCTIONS
  const loadAdminData = async () => {
    setIsLoading(true);
    setLoadingMessage("Fetching admin data from Firestore...");
    try {
      const [payments, users, proposals] = await Promise.all([
        getAllPaymentSubmissions(),
        getAllUserProfiles(),
        getAllProposals()
      ]);
      setAdminPayments(payments);
      setAdminUsers(users);
      setAdminProposals(proposals);
    } catch (error) {
      console.error("Error loading admin data:", error);
      alert("Failed to load admin data. Please check your Firestore rules.");
    } finally {
      setIsLoading(false);
      setLoadingMessage(null);
    }
  };

  const handleApprovePayment = async (payment: PaymentSubmission) => {
    if (!confirm(`Are you sure you want to APPROVE payment of ₹${payment.amount} from ${payment.name}? This will instantly unlock premium content for them.`)) {
      return;
    }
    setIsLoading(true);
    try {
      await updatePaymentStatus(payment.id!, 'approved', payment.email);
      await updateUserPremiumStatus(payment.email, true);
      await loadAdminData();
      alert(`Successfully approved payment. ${payment.name} is now premium-enabled!`);
    } catch (err) {
      console.error("Error approving payment:", err);
      alert("Failed to approve payment.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleRejectPayment = async (payment: PaymentSubmission) => {
    if (!confirm(`Are you sure you want to REJECT payment of ₹${payment.amount} from ${payment.name}?`)) {
      return;
    }
    setIsLoading(true);
    try {
      await updatePaymentStatus(payment.id!, 'rejected', payment.email);
      await loadAdminData();
      alert(`Rejected payment for ${payment.name}.`);
    } catch (err) {
      console.error("Error rejecting payment:", err);
      alert("Failed to reject payment.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleTogglePremium = async (email: string, currentStatus: boolean) => {
    const actionName = currentStatus ? 'Lock' : 'Unlock';
    if (!confirm(`Are you sure you want to ${actionName} premium access for user ${email}?`)) {
      return;
    }
    setIsLoading(true);
    try {
      await updateUserPremiumStatus(email, !currentStatus);
      await loadAdminData();
      alert(`Successfully ${currentStatus ? 'locked' : 'unlocked'} access for ${email}.`);
    } catch (err) {
      console.error("Error toggling premium status:", err);
      alert("Failed to change premium status.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleServiceSubmit = async (e: React.FormEvent, serviceType: string, details: any) => {
    e.preventDefault();
    if (!userEmail || !userPhone) return;

    setIsLoading(true);
    try {
      await fetch('/api/submit-service', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ serviceType, userEmail, userPhone, details })
      });
      setIsSubmitted(true);
    } catch (error) {
      console.error("Failed to submit:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const addInstitute = async () => {
    if (newInstituteLink.trim()) {
      setIsLoading(true);
      const extractedName = await getInstituteNameFromUrl(newInstituteLink);
      const newInst: Institute = {
        id: Date.now().toString(),
        name: extractedName,
        url: newInstituteLink,
        location: 'Custom Link',
        departments: ['Psychology', 'Neuroscience']
      };
      setInstitutesList([...institutesList, newInst]);
      setNewInstituteLink('');
      setIsAddingInstitute(false);
      setSelectedInstitute(newInst);
      setIsLoading(false);
    }
  };

  return (
    <div className={cn(
      "flex flex-col h-screen text-white font-sans selection:bg-emerald-500/30 overflow-hidden transition-colors duration-700",
      mode === 'home' ? "bg-transparent" : "bg-[#050505]"
    )}>
      {mode === 'home' && <BrainBackground />}
      <nav className={cn(
        "h-24 border-b flex items-center px-4 md:px-8 shrink-0 z-50 transition-colors duration-500 relative",
        "bg-black/40 border-white/5 backdrop-blur-md text-white justify-between"
      )}>
        <div className="md:hidden flex-1 flex items-center">
          <button 
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="p-2 text-white/60 hover:text-white transition-colors"
          >
            {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Desktop Left Nav */}
        <div className="hidden md:flex flex-1 items-center gap-8">
          <div className="flex items-center gap-6 text-[10px] font-bold uppercase tracking-[0.2em]">
            <button 
              onClick={() => { setMode('directory'); setView('faculty'); }}
              className={cn("hover:text-emerald-500 transition-colors", mode === 'directory' ? "text-emerald-500" : "text-white/60")}
            >
              Faculty Mapping
            </button>
            <div className="relative group/services">
              <button className={cn("hover:text-emerald-500 transition-colors flex items-center gap-1", (mode === 'custom' || mode === 'review' || mode === 'guidance' || mode === 'mock') ? "text-emerald-500" : "text-white/60")}>
                Services <ChevronDown size={10} />
              </button>
              <div className="absolute top-full left-0 mt-4 w-64 opacity-0 invisible group-hover/services:opacity-100 group-hover/services:visible transition-all duration-300">
                <div className="p-2 rounded-2xl border shadow-2xl space-y-1 backdrop-blur-xl bg-black/80 border-white/10">
                  <button onClick={() => setMode('guidance')} className="w-full text-left px-4 py-3 rounded-xl hover:bg-white/5 transition-all">
                    <p className="text-[10px] font-bold uppercase tracking-widest mb-1">Proposal Guidance</p>
                    <p className="text-[8px] opacity-50 uppercase tracking-tighter">By PhD student @ IIT Delhi</p>
                  </button>
                  <button onClick={() => setMode('review')} className="w-full text-left px-4 py-3 rounded-xl hover:bg-white/5 transition-all">
                    <p className="text-[10px] font-bold uppercase tracking-widest mb-1">Proposal Review</p>
                    <p className="text-[8px] opacity-50 uppercase tracking-tighter">Review by Team</p>
                  </button>
                  <button onClick={() => setMode('mock')} className="w-full text-left px-4 py-3 rounded-xl hover:bg-white/5 transition-all">
                    <p className="text-[10px] font-bold uppercase tracking-widest mb-1">Mock Interview</p>
                    <p className="text-[8px] opacity-50 uppercase tracking-tighter">Preparation & Feedback</p>
                  </button>
                </div>
              </div>
            </div>
            <button 
              onClick={() => setMode('news')}
              className={cn("hover:text-emerald-500 transition-colors", mode === 'news' ? "text-emerald-500" : "text-white/60")}
            >
              Latest News
            </button>
          </div>
        </div>

        {/* Center Logo */}
        <div onClick={() => setMode('home')} className="flex flex-col items-center cursor-pointer group px-2 md:px-8">
          <div className="w-10 h-10 md:w-12 md:h-12 rounded-full bg-white flex items-center justify-center transition-all group-hover:scale-110 shadow-[0_0_20px_rgba(255,255,255,0.3)]">
            <Brain size={24} className="text-[#0a192f] md:w-7 md:h-7" />
          </div>
          <span className="text-[10px] font-black tracking-[0.2em] text-white uppercase mt-1 md:mt-2">SigmaMind</span>
          <span className="hidden md:block text-[6px] font-bold tracking-[0.1em] text-white/40 uppercase mt-1 text-center whitespace-nowrap">
            Cognitive Science &amp; Psychology PhD Mentorship
          </span>
          <div className="mt-1 md:mt-2 px-2 md:px-3 py-0.5 md:py-1 bg-emerald-500/5 border border-emerald-500/20 rounded-full flex items-center gap-1.5 backdrop-blur-sm">
            <span className="w-1 h-1 md:w-1.5 md:h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
            <span className="text-[6px] md:text-[8px] font-black tracking-[0.2em] text-emerald-400 uppercase">Founded by an IIT Delhi PhD Scholar</span>
          </div>
        </div>

        {/* Desktop Right Nav & Mobile Spacer */}
        <div className="flex-1 flex items-center justify-end gap-3 md:gap-6">
          <button 
            onClick={() => setMode('contact')}
            className={cn(
              "hidden md:flex items-center gap-2 px-4 py-2 rounded-full text-[10px] font-bold uppercase tracking-widest transition-all",
              mode === 'contact' 
                ? "bg-emerald-500 text-white shadow-[0_0_15px_rgba(16,185,129,0.4)]" 
                : "bg-white/5 text-white/60 hover:bg-white/10"
            )}
          >
            <div className="w-5 h-5 rounded-full overflow-hidden bg-emerald-500/20 flex items-center justify-center">
              <img 
                src="/sarthak.jpg" 
                alt="S" 
                className="w-full h-full object-cover"
                onError={(e) => {
                  (e.target as HTMLImageElement).style.display = 'none';
                  const parent = (e.target as HTMLImageElement).parentElement;
                  if (parent) {
                    const span = document.createElement('span');
                    span.className = 'text-[8px]';
                    span.innerText = '👨‍🔬';
                    parent.appendChild(span);
                  }
                }}
              />
            </div>
            Contact Me
          </button>
          
          {/* Mobile Contact Icon */}
          <button 
            onClick={() => setMode('contact')}
            className={cn(
              "md:hidden flex items-center justify-center w-10 h-10 rounded-full transition-all",
              mode === 'contact' 
                ? "bg-emerald-500 text-white shadow-[0_0_15px_rgba(16,185,129,0.4)]" 
                : "bg-white/5 text-white/60 hover:bg-white/10"
            )}
          >
            <div className="w-6 h-6 rounded-full overflow-hidden bg-emerald-500/20 flex items-center justify-center">
              <img 
                src="/sarthak.jpg" 
                alt="S" 
                className="w-full h-full object-cover"
                onError={(e) => {
                  (e.target as HTMLImageElement).style.display = 'none';
                  const parent = (e.target as HTMLImageElement).parentElement;
                  if (parent) {
                    const span = document.createElement('span');
                    span.className = 'text-[10px]';
                    span.innerText = '👨‍🔬';
                    parent.appendChild(span);
                  }
                }}
              />
            </div>
          </button>
        </div>
      </nav>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden absolute top-24 left-0 right-0 bg-[#0a0a0a]/95 backdrop-blur-xl border-b border-white/10 z-40 overflow-hidden"
          >
            <div className="flex flex-col p-6 gap-6 text-[12px] font-bold uppercase tracking-[0.2em]">
              <button 
                onClick={() => { setMode('directory'); setView('faculty'); setIsMobileMenuOpen(false); }}
                className={cn("text-left hover:text-emerald-500 transition-colors", mode === 'directory' ? "text-emerald-500" : "text-white/60")}
              >
                Faculty Mapping
              </button>
              
              <div className="flex flex-col gap-4">
                <span className="text-white/40 text-[10px]">Services</span>
                <div className="flex flex-col gap-4 pl-4 border-l border-white/10">
                  <button onClick={() => { setMode('guidance'); setIsMobileMenuOpen(false); }} className="text-left hover:text-emerald-500 transition-colors">
                    Proposal Guidance
                  </button>
                  <button onClick={() => { setMode('review'); setIsMobileMenuOpen(false); }} className="text-left hover:text-emerald-500 transition-colors">
                    Proposal Review
                  </button>
                  <button onClick={() => { setMode('mock'); setIsMobileMenuOpen(false); }} className="text-left hover:text-emerald-500 transition-colors">
                    Mock Interview
                  </button>
                </div>
              </div>

              <button 
                onClick={() => { setMode('news'); setIsMobileMenuOpen(false); }}
                className={cn("text-left hover:text-emerald-500 transition-colors", mode === 'news' ? "text-emerald-500" : "text-white/60")}
              >
                Latest News
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex-1 flex overflow-hidden relative">
        {mode === 'directory' && (
          <aside className={cn(
            "w-full md:w-80 bg-[#050505] md:bg-black/20 border-r border-white/5 flex flex-col shrink-0 backdrop-blur-sm absolute md:relative z-20 h-full transition-transform duration-300",
            selectedInstitute ? "-translate-x-full md:translate-x-0" : "translate-x-0"
          )}>
            <div className="p-6 border-b border-white/5 text-center">
              <p className="text-[10px] font-black text-white/30 uppercase tracking-[0.4em] mb-4">Institute Faculty Mapping</p>
              <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20" size={16} />
                <input 
                  type="text" 
                  placeholder={`Search ${institutesList.length} Universities...`}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full bg-white/5 border border-white/5 rounded-xl py-3 pl-12 pr-4 text-sm text-white focus:ring-2 focus:ring-emerald-500/20 transition-all placeholder:text-white/20"
                />
              </div>
            </div>
            <div className="flex-1 overflow-y-auto p-4">
              <div className="space-y-1">
                {filteredInstitutes.map((inst) => (
                  <button
                    key={inst.id}
                    onClick={() => {
                      setSelectedInstitute(inst);
                      loadFaculty(inst.url || inst.name);
                    }}
                    className={cn(
                      "w-full text-left px-4 py-3 rounded-xl transition-all flex items-center justify-between group",
                      selectedInstitute?.id === inst.id ? "bg-emerald-500/10 text-emerald-400 font-bold" : "hover:bg-white/5 text-white/60"
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <GraduationCap size={18} className={selectedInstitute?.id === inst.id ? "text-emerald-500 shrink-0" : "text-white/20 shrink-0"} />
                      <span className="text-sm leading-snug">{inst.name}</span>
                    </div>
                    <ChevronRight size={14} className={cn("transition-transform", selectedInstitute?.id === inst.id ? "translate-x-0 opacity-100" : "-translate-x-2 opacity-0 group-hover:translate-x-0 group-hover:opacity-100")} />
                  </button>
                ))}
              </div>
              
              {isAddingInstitute ? (
                <div className="mt-4 p-2 space-y-2 bg-white/5 rounded-xl">
                  <input 
                    autoFocus
                    className="w-full px-3 py-2 text-sm bg-black/40 border-none rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/20 text-white"
                    placeholder="Institute Link (URL)..."
                    value={newInstituteLink}
                    onChange={(e) => setNewInstituteLink(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && addInstitute()}
                  />
                  <div className="flex gap-2">
                    <button onClick={addInstitute} className="flex-1 bg-emerald-600 text-white text-xs py-2 rounded-lg font-bold">Add Link</button>
                    <button onClick={() => setIsAddingInstitute(false)} className="flex-1 bg-white/10 text-white/60 text-xs py-2 rounded-lg">Cancel</button>
                  </div>
                </div>
              ) : (
                <button 
                  onClick={() => setIsAddingInstitute(true)}
                  className="w-full flex items-center gap-3 px-4 py-3 mt-2 text-sm text-white/30 hover:text-white/60 transition-colors font-bold"
                >
                  <Plus size={18} />
                  <span>Add Institute Link</span>
                </button>
              )}
            </div>
          </aside>
        )}

        <main className={cn(
          "flex-1 flex flex-col overflow-hidden relative transition-colors duration-700 px-4 md:px-8",
          mode === 'home' ? "bg-transparent" : "bg-[#050505]"
        )}>
          {mode !== 'home' && mode !== 'review' && (
            <header className="h-16 bg-black/40 backdrop-blur-md border-b border-white/5 flex items-center px-8 shrink-0">
              <div className="flex items-center gap-4">
                {((view !== 'faculty' || mode === 'custom') || (view === 'faculty' && selectedInstitute !== null)) && mode !== 'news' && mode !== 'guidance' && (
                  <button 
                    onClick={() => {
                      if (mode === 'custom') {
                        setMode('directory');
                        setView('faculty');
                      } else if (view === 'faculty' && selectedInstitute !== null) {
                        setSelectedInstitute(null);
                      } else {
                        setView(view === 'profile' ? 'faculty' : (view === 'proposal' ? 'topics' : 'faculty'));
                      }
                    }}
                    className={cn(
                      "p-2 hover:bg-white/5 rounded-full transition-colors text-white/40 hover:text-white",
                      view === 'faculty' && selectedInstitute !== null ? "md:hidden" : ""
                    )}
                  >
                    <ArrowLeft size={20} />
                  </button>
                )}
                <h2 className="text-sm font-black tracking-tight text-white/40 uppercase">
                  {mode === 'news' && `Latest News & Updates`}
                  {mode === 'guidance' && `Proposal Guidance`}
                  {mode === 'custom' && `Proposal Architecture & Review`}
                  {mode === 'mock' && `Mock Interview & Feedback`}
                  {view === 'faculty' && mode === 'directory' && `Institute Faculty Mapping`}
                  {view === 'profile' && `Faculty Profile`}
                  {view === 'topics' && `Research Proposal Ideas`}
                  {view === 'proposal' && `Research Proposal`}
                </h2>
              </div>
            </header>
          )}

          <div className="flex-1 overflow-y-auto p-8">
            {isAppInitializing ? (
              <FunnyLoader isInitial />
            ) : isLoading ? (
              <FunnyLoader customMessage={loadingMessage} />
            ) : (
              <AnimatePresence mode="wait">
                {mode === 'review' && (adminPasscode === '7092' || adminPasscode === '8130') && (
                  <motion.div
                    key="admin_dashboard"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="space-y-6 text-white max-w-6xl mx-auto py-6"
                  >
                    {/* Header bar */}
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/10 pb-6">
                      <div>
                        <div className="flex items-center gap-3">
                          <h1 className="text-2xl font-extrabold tracking-tight">SigmaMind Control Centre</h1>
                          <span className="flex h-2 w-2 relative">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-purple-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-purple-500"></span>
                          </span>
                        </div>
                        <p className="text-xs text-white/40 mt-1">Real-time payment screenshot verification & user lock overrides</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <button
                          onClick={loadAdminData}
                          className="px-4 py-2 bg-white/5 hover:bg-white/10 text-white border border-white/10 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer"
                        >
                          Refresh Data
                        </button>
                        <button
                          onClick={() => setMode('home')}
                          className="px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white rounded-xl text-xs font-bold transition-all cursor-pointer"
                        >
                          Exit Control Centre
                        </button>
                      </div>
                    </div>

                    {/* Quick Stats Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div className="bg-[#111] border border-white/5 rounded-2xl p-5 flex flex-col justify-between">
                        <span className="text-[10px] font-bold text-white/30 uppercase tracking-wider">Pending Approvals</span>
                        <div className="flex items-baseline gap-2 mt-2">
                          <span className="text-3xl font-black text-amber-500">
                            {adminPayments.filter(p => p.status === 'pending').length}
                          </span>
                          <span className="text-xs text-white/40">screenshot(s)</span>
                        </div>
                      </div>
                      <div className="bg-[#111] border border-white/5 rounded-2xl p-5 flex flex-col justify-between">
                        <span className="text-[10px] font-bold text-white/30 uppercase tracking-wider">Total Active Users</span>
                        <div className="flex items-baseline gap-2 mt-2">
                          <span className="text-3xl font-black text-emerald-400">
                            {adminUsers.length}
                          </span>
                          <span className="text-xs text-white/40">registered</span>
                        </div>
                      </div>
                      <div className="bg-[#111] border border-white/5 rounded-2xl p-5 flex flex-col justify-between">
                        <span className="text-[10px] font-bold text-white/30 uppercase tracking-wider">Saved Proposals</span>
                        <div className="flex items-baseline gap-2 mt-2">
                          <span className="text-3xl font-black text-purple-400">
                            {adminProposals.length}
                          </span>
                          <span className="text-xs text-white/40">generated</span>
                        </div>
                      </div>
                    </div>

                    {/* Navigation Tabs & Search */}
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white/5 p-2 rounded-2xl border border-white/5">
                      <div className="flex items-center gap-2">
                        {(['payments', 'users', 'proposals'] as const).map(tab => (
                          <button
                            key={tab}
                            onClick={() => setAdminActiveTab(tab)}
                            className={cn(
                              "px-5 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all cursor-pointer",
                              adminActiveTab === tab
                                ? "bg-purple-600 text-white shadow-md"
                                : "text-white/60 hover:text-white hover:bg-white/5"
                            )}
                          >
                            {tab === 'payments' ? '💰 Payments' : tab === 'users' ? '👥 User Management' : '📄 Proposals Log'}
                          </button>
                        ))}
                      </div>

                      <div className="relative max-w-xs w-full">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40" size={14} />
                        <input
                          type="text"
                          placeholder="Filter list..."
                          value={adminSearch}
                          onChange={e => setAdminSearch(e.target.value)}
                          className="w-full bg-black/40 border border-white/10 rounded-xl py-2 pl-9 pr-4 text-xs text-white focus:outline-none focus:border-purple-500 placeholder:text-white/30"
                        />
                      </div>
                    </div>

                    {/* TABLE / LIST ACCORDING TO ACTIVE TAB */}
                    <div className="bg-[#111] border border-white/5 rounded-3xl overflow-hidden min-h-[300px]">
                      {adminActiveTab === 'payments' && (
                        <div className="overflow-x-auto">
                          <table className="w-full border-collapse text-left text-xs">
                            <thead>
                              <tr className="bg-white/5 border-b border-white/10 text-[10px] font-bold text-white/40 uppercase tracking-widest">
                                <th className="px-6 py-4">User Info</th>
                                <th className="px-6 py-4">Topic / Context</th>
                                <th className="px-6 py-4 text-center">Amount</th>
                                <th className="px-6 py-4">Screenshot</th>
                                <th className="px-6 py-4 text-center">Status</th>
                                <th className="px-6 py-4 text-right">Actions</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-white/5 font-medium">
                              {adminPayments
                                .filter(p => p.name.toLowerCase().includes(adminSearch.toLowerCase()) || p.email.toLowerCase().includes(adminSearch.toLowerCase()) || p.topicTitle.toLowerCase().includes(adminSearch.toLowerCase()))
                                .map(payment => (
                                  <tr key={payment.id} className="hover:bg-white/[0.02] transition-colors">
                                    <td className="px-6 py-4">
                                      <p className="font-bold text-sm text-white">{payment.name}</p>
                                      <p className="text-white/40 text-[10px] mt-0.5">{payment.email}</p>
                                      <p className="text-white/40 text-[10px]">{payment.phone}</p>
                                    </td>
                                    <td className="px-6 py-4 max-w-xs truncate" title={payment.topicTitle}>
                                      {payment.topicTitle}
                                    </td>
                                    <td className="px-6 py-4 text-center text-sm font-bold text-emerald-400">
                                      ₹{payment.amount}
                                    </td>
                                    <td className="px-6 py-4">
                                      {payment.screenshot ? (
                                        <button
                                          onClick={() => setViewingScreenshot(payment)}
                                          className="px-3 py-1.5 bg-purple-500/10 border border-purple-500/20 hover:bg-purple-500/20 text-purple-400 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer"
                                        >
                                          View Image
                                        </button>
                                      ) : (
                                        <span className="text-white/20 italic">None</span>
                                      )}
                                    </td>
                                    <td className="px-6 py-4 text-center">
                                      <span className={cn(
                                        "px-2.5 py-1 rounded-full text-[9px] font-extrabold uppercase tracking-widest",
                                        payment.status === 'approved' && "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20",
                                        payment.status === 'pending' && "bg-amber-500/10 text-amber-400 border border-amber-500/20",
                                        payment.status === 'rejected' && "bg-red-500/10 text-red-400 border border-red-500/20"
                                      )}>
                                        {payment.status}
                                      </span>
                                    </td>
                                    <td className="px-6 py-4 text-right space-x-2">
                                      {payment.status === 'pending' && (
                                        <>
                                          <button
                                            onClick={() => handleApprovePayment(payment)}
                                            className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-[10px] font-black uppercase tracking-wider transition-all cursor-pointer"
                                          >
                                            Approve
                                          </button>
                                          <button
                                            onClick={() => handleRejectPayment(payment)}
                                            className="px-3 py-1.5 bg-red-600 hover:bg-red-500 text-white rounded-lg text-[10px] font-black uppercase tracking-wider transition-all cursor-pointer"
                                          >
                                            Reject
                                          </button>
                                        </>
                                      )}
                                    </td>
                                  </tr>
                                ))}
                              {adminPayments.length === 0 && (
                                <tr>
                                  <td colSpan={6} className="px-6 py-12 text-center text-white/40 italic">
                                    No payment submissions found.
                                  </td>
                                </tr>
                              )}
                            </tbody>
                          </table>
                        </div>
                      )}

                      {adminActiveTab === 'users' && (
                        <div className="overflow-x-auto">
                          <table className="w-full border-collapse text-left text-xs">
                            <thead>
                              <tr className="bg-white/5 border-b border-white/10 text-[10px] font-bold text-white/40 uppercase tracking-widest">
                                <th className="px-6 py-4">User Details</th>
                                <th className="px-6 py-4 text-center">Premium Access</th>
                                <th className="px-6 py-4 text-center">Proposals Count</th>
                                <th className="px-6 py-4 text-right">Actions</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-white/5 font-medium">
                              {adminUsers
                                .filter(u => (u.name || '').toLowerCase().includes(adminSearch.toLowerCase()) || u.email.toLowerCase().includes(adminSearch.toLowerCase()))
                                .map(user => (
                                  <tr key={user.email} className="hover:bg-white/[0.02] transition-colors">
                                    <td className="px-6 py-4">
                                      <p className="font-bold text-sm text-white">{user.name || "Anonymous"}</p>
                                      <p className="text-white/40 text-[10px] mt-0.5">{user.email}</p>
                                      <p className="text-white/40 text-[10px]">{user.phone}</p>
                                    </td>
                                    <td className="px-6 py-4 text-center">
                                      <span className={cn(
                                        "px-2.5 py-1 rounded-full text-[9px] font-extrabold uppercase tracking-widest border",
                                        user.premiumUnlocked 
                                          ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" 
                                          : "bg-red-500/10 text-red-400 border-red-500/20"
                                      )}>
                                        {user.premiumUnlocked ? "Unlocked ✨" : "Locked 🔒"}
                                      </span>
                                    </td>
                                    <td className="px-6 py-4 text-center text-sm font-bold text-white/60">
                                      {user.proposalsGeneratedCount || 0}
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                      <button
                                        onClick={() => handleTogglePremium(user.email, user.premiumUnlocked)}
                                        className={cn(
                                          "px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all cursor-pointer",
                                          user.premiumUnlocked 
                                            ? "bg-red-600/20 hover:bg-red-600 text-red-400 hover:text-white border border-red-500/20" 
                                            : "bg-emerald-600 text-white hover:bg-emerald-500"
                                        )}
                                      >
                                        {user.premiumUnlocked ? "Lock Access" : "Unlock Premium"}
                                      </button>
                                    </td>
                                  </tr>
                                ))}
                            </tbody>
                          </table>
                        </div>
                      )}

                      {adminActiveTab === 'proposals' && (
                        <div className="overflow-x-auto">
                          <table className="w-full border-collapse text-left text-xs">
                            <thead>
                              <tr className="bg-white/5 border-b border-white/10 text-[10px] font-bold text-white/40 uppercase tracking-widest">
                                <th className="px-6 py-4">User</th>
                                <th className="px-6 py-4">Target Faculty</th>
                                <th className="px-6 py-4">Research Topic</th>
                                <th className="px-6 py-4 text-center">Date</th>
                                <th className="px-6 py-4 text-right">Actions</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-white/5 font-medium">
                              {adminProposals
                                .filter(p => p.userName.toLowerCase().includes(adminSearch.toLowerCase()) || p.email.toLowerCase().includes(adminSearch.toLowerCase()) || p.topicTitle.toLowerCase().includes(adminSearch.toLowerCase()))
                                .map(proposal => (
                                  <tr key={proposal.id} className="hover:bg-white/[0.02] transition-colors">
                                    <td className="px-6 py-4">
                                      <p className="font-bold text-white">{proposal.userName}</p>
                                      <p className="text-white/40 text-[10px]">{proposal.email}</p>
                                    </td>
                                    <td className="px-6 py-4">
                                      <p className="font-medium text-white">{proposal.professorName}</p>
                                      <p className="text-white/40 text-[10px]">{proposal.instituteName}</p>
                                    </td>
                                    <td className="px-6 py-4 max-w-xs truncate" title={proposal.topicTitle}>
                                      {proposal.topicTitle}
                                    </td>
                                    <td className="px-6 py-4 text-center text-white/40 font-mono text-[10px]">
                                      {proposal.timestamp ? new Date(proposal.timestamp).toLocaleDateString() : 'N/A'}
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                      <button
                                        onClick={() => {
                                          const win = window.open();
                                          if (win) {
                                            win.document.write(`<pre style="background:#111;color:#fff;padding:20px;font-family:monospace;white-space:pre-wrap;font-size:14px;line-height:1.6;max-width:800px;margin:20px auto;border-radius:12px;border:1px solid #333;">${proposal.content}</pre>`);
                                            win.document.title = proposal.topicTitle;
                                          }
                                        }}
                                        className="px-3 py-1.5 bg-purple-600 hover:bg-purple-500 text-white rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer"
                                      >
                                        Read Proposal
                                      </button>
                                    </td>
                                  </tr>
                                ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}

                {mode === 'home' && (
                  <motion.div
                    key="home"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="min-h-full text-white relative flex flex-col items-center justify-center px-8 py-20 overflow-hidden -m-8"
                  >
                    <div className="absolute inset-0 z-0 bg-gradient-to-b from-[#050505]/50 via-transparent to-[#050505] pointer-events-none"></div>
                    <div className="relative z-10 flex flex-col items-center text-center max-w-4xl">
                      <motion.h1 
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3, duration: 0.8 }}
                        className="text-6xl md:text-7xl lg:text-8xl font-medium tracking-tight mb-8 leading-[1.1]"
                      >
                        Simplifying your <br /> path to PhD
                      </motion.h1>

                      <motion.div
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.4, duration: 0.8 }}
                        className="relative w-40 h-48 mb-8 flex flex-col items-center"
                      >
                        {/* The Cap and Degree at the end of the road (top) */}
                        <div className="absolute top-0 z-10 flex items-center gap-3 text-emerald-400 drop-shadow-[0_0_15px_rgba(16,185,129,0.5)] bg-[#050505] p-4 rounded-2xl border border-emerald-500/20">
                          <GraduationCap size={40} />
                          <FileText size={32} />
                        </div>
                        
                        {/* The Road winding up to the cap */}
                        <svg viewBox="0 0 100 120" className="absolute top-12 w-full h-36">
                          {/* Road Base */}
                          <path d="M 50 10 C 90 50, 10 80, 50 120" fill="none" stroke="#1a1a1a" strokeWidth="24" strokeLinecap="round" />
                          {/* Road Dashed Line */}
                          <path d="M 50 10 C 90 50, 10 80, 50 120" fill="none" stroke="#10b981" strokeWidth="2" strokeDasharray="6 6" />
                        </svg>
                      </motion.div>
                      
                      <motion.div 
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.5 }}
                        className="flex flex-col items-center gap-12"
                      >
                        <button 
                          onClick={() => setMode('directory')}
                          className="rainbow-glow group relative px-12 py-5 bg-black text-white rounded-full font-bold text-xs uppercase tracking-[0.2em] flex items-center gap-4 hover:scale-105 transition-all"
                        >
                          Explore professors, their work, papers etc. university wise
                        </button>

                        <div className="mt-8 space-y-6">
                          <p className="text-white/40 text-[10px] font-medium max-w-lg mx-auto leading-relaxed uppercase tracking-[0.2em]">
                            Founded by an IIT Delhi PhD Scholar to bring clarity to PhD admissions, faculty mapping, and research mentorship in India.
                          </p>

                          {/* About the Mentor */}
                          <div className="max-w-2xl mx-auto bg-white/[0.03] border border-emerald-500/20 rounded-2xl p-6 text-left flex flex-col sm:flex-row items-center gap-5 backdrop-blur-md">
                            <div className="w-20 h-20 rounded-full overflow-hidden border-2 border-emerald-500/40 shrink-0 bg-emerald-500/10 flex items-center justify-center">
                              <img
                                src="/sarthak.jpg"
                                alt="Sarthak Singh — Founder, SigmaMind"
                                className="w-full h-full object-cover"
                                onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }}
                              />
                            </div>
                            <div className="space-y-2 text-center sm:text-left">
                              <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2">
                                <h3 className="text-base font-bold text-white">Sarthak Singh</h3>
                                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400">IIT Delhi PhD Scholar</span>
                              </div>
                              <p className="text-xs text-white/60 leading-relaxed">
                                B.Tech CSE (9.1 CGPA) &bull; MA Clinical Psychology &bull; GATE 2025 (Psychology) &bull; 2x UGC-NET (Psychology). Hands-on expertise in EEG, VR, MATLAB, Python &amp; SPSS.
                              </p>
                              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3 pt-1">
                                <a
                                  href="https://www.linkedin.com/in/sarthak-singh-564693137"
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-[11px] font-semibold text-emerald-400 hover:text-emerald-300 underline underline-offset-4"
                                >
                                  LinkedIn Profile
                                </a>
                                <button
                                  onClick={() => setMode('mock')}
                                  className="text-[11px] font-semibold text-white bg-emerald-600 hover:bg-emerald-500 px-3 py-1 rounded-full transition-colors"
                                >
                                  Book 1:1 Mock Interview
                                </button>
                              </div>
                            </div>
                          </div>
                          
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-2xl mx-auto">
                            {[
                              { 
                                title: "Faculty Directory", 
                                desc: "Find professors and map their research domains across colleges.",
                                icon: <Users size={16} />,
                                action: () => setMode('directory')
                              },
                              { 
                                title: "Latest News", 
                                desc: "Winter/Spring PhD interviews, admissions updates & deadlines across IITs, IISc & NIMHANS.",
                                icon: <Calendar size={16} />,
                                action: () => setMode('news')
                              }
                            ].map((feature, i) => (
                              <button 
                                key={i} 
                                onClick={feature.action}
                                className="p-4 rounded-2xl bg-white/5 border border-white/5 backdrop-blur-sm text-left hover:bg-white/10 hover:border-white/20 transition-all group cursor-pointer"
                              >
                                <div className="text-emerald-500 mb-2 group-hover:scale-110 transition-transform">{feature.icon}</div>
                                <h3 className="text-[10px] font-bold uppercase tracking-widest mb-1 group-hover:text-emerald-400 transition-colors">{feature.title}</h3>
                                <p className="text-[9px] text-white/40 leading-tight">{feature.desc}</p>
                              </button>
                            ))}
                          </div>

                          <div className="px-4 py-2 bg-emerald-500/10 border border-emerald-500/20 rounded-full inline-block">
                            <p className="text-[8px] font-bold text-emerald-400 uppercase tracking-widest">
                              Focus: Psychology & Cognitive Science
                            </p>
                          </div>
                        </div>
                      </motion.div>
                    </div>
                  </motion.div>
                )}

                {mode === 'directory' && view === 'faculty' && selectedInstitute && (
                  <motion.div
                    key="faculty"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="max-w-5xl mx-auto"
                  >
                    {professors.length > 0 ? (
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {professors.map((prof) => (
                          <div key={prof.id} className="bg-white/5 border border-white/10 rounded-2xl p-6 hover:bg-white/10 transition-colors">
                            <h3 className="text-xl font-bold text-white mb-2">{prof.name}</h3>
                            <p className="text-sm text-white/60 mb-4">{prof.specialization}</p>
                            
                            {(prof.orcid || prof.vidwanId || prof.researchGate) && (
                              <div className="flex gap-2 mb-4">
                                {prof.orcid && <div className="w-5 h-5 rounded bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center" title="ORCID Available"><ExternalLink size={10} className="text-emerald-400" /></div>}
                                {prof.vidwanId && <div className="w-5 h-5 rounded bg-blue-500/10 border border-blue-500/20 flex items-center justify-center" title="Vidwan Available"><GraduationCap size={10} className="text-blue-400" /></div>}
                                {prof.researchGate && <div className="w-5 h-5 rounded bg-orange-500/10 border border-orange-500/20 flex items-center justify-center" title="ResearchGate Available"><Database size={10} className="text-orange-400" /></div>}
                              </div>
                            )}
                            
                            {prof.researchIdeas && prof.researchIdeas.length > 0 && (
                              <div className="mb-4 space-y-2">
                                <p className="text-[10px] font-bold uppercase tracking-widest text-emerald-500/60">Research Ideas Available</p>
                                <div className="flex flex-wrap gap-1">
                                  {prof.researchIdeas.slice(0, 2).map((idea, i) => (
                                    <span key={i} className="text-[8px] px-2 py-1 bg-emerald-500/10 text-emerald-400 rounded-full border border-emerald-500/20">
                                      {idea.title.length > 25 ? idea.title.substring(0, 25) + '...' : idea.title}
                                    </span>
                                  ))}
                                  {prof.researchIdeas.length > 2 && (
                                    <span className="text-[8px] px-2 py-1 bg-white/5 text-white/40 rounded-full border border-white/10">
                                      +{prof.researchIdeas.length - 2} more
                                    </span>
                                  )}
                                </div>
                              </div>
                            )}

                            <div className="flex gap-2">
                              <button 
                                onClick={() => handleProfessorClick(prof)}
                                className="flex-1 bg-white/10 hover:bg-white/20 text-white py-2 rounded-lg text-xs font-bold transition-colors"
                              >
                                View Profile
                              </button>
                              <button 
                                onClick={() => handleProfessorSelect(prof)}
                                className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white py-2 rounded-lg text-xs font-bold transition-colors"
                              >
                                {prof.researchIdeas && prof.researchIdeas.length > 0 ? 'View Topics' : 'Generate Topics'}
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="h-full flex flex-col items-center justify-center text-center py-20">
                        <Users className="w-16 h-16 text-white/10 mb-4" />
                        <p className="text-white/40 uppercase tracking-widest text-sm font-bold">No professors found.</p>
                        <p className="text-white/20 text-xs mt-2">Try clicking the university name again or select another one.</p>
                      </div>
                    )}
                  </motion.div>
                )}

                {mode === 'directory' && view === 'topics' && selectedProfessor && (
                  <motion.div
                    key={`topics-${selectedProfessor.id}-${topics.length}`}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="max-w-4xl mx-auto space-y-6 pb-20"
                  >
                    <h3 className="text-2xl font-bold mb-6">Research Topics for {selectedProfessor.name}</h3>
                    
                    <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-xl p-4 mb-6">
                      <p className="text-yellow-400 text-sm font-medium">
                        ⚠️ <strong className="font-bold">CAUTION:</strong> These are AI-generated proposal ideas. They might be brilliant, they might be way off, or they might be complete hallucinations (AI dreaming about electric sheep 🐑). Use them as a good starting point, not a final submission!
                      </p>
                    </div>

                    {isLoading ? (
                      <div className="flex flex-col items-center justify-center py-20">
                        <div className="w-12 h-12 border-4 border-emerald-500/20 border-t-emerald-500 rounded-full animate-spin mb-4" />
                        <p className="text-white/40 font-bold uppercase tracking-widest text-xs">Generating innovative topics...</p>
                      </div>
                    ) : (topics && topics.length > 0) ? (
                      topics.map((topic, index) => {
                        const isLocked = index > 0 && !isPremiumUnlocked;
                        return (
                        <div 
                          key={topic.id} 
                          className={cn(
                            "relative bg-white/5 border border-white/10 rounded-2xl p-6 transition-colors",
                            isLocked ? "overflow-hidden" : "hover:bg-white/10"
                          )}
                        >
                          <div className={cn("transition-all duration-300", isLocked && "filter blur-[6px] opacity-40 select-none pointer-events-none")}>
                            <div className="flex justify-between items-start mb-2">
                              <h4 className="text-lg font-bold text-emerald-400">{topic.title}</h4>
                              <div className="flex gap-2">
                                {topic.gapType && (
                                  <span className="px-2 py-1 rounded-full text-[8px] font-black uppercase tracking-widest border bg-emerald-500/10 text-emerald-400 border-emerald-500/20">
                                    {topic.gapType}
                                  </span>
                                )}
                                {topic.difficulty && (
                                  <span className={cn(
                                    "px-2 py-1 rounded-full text-[8px] font-black uppercase tracking-widest border",
                                    topic.difficulty === 'Feasible' ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" :
                                    topic.difficulty === 'Moderate' ? "bg-yellow-500/10 text-yellow-400 border-yellow-500/20" :
                                    "bg-red-500/10 text-red-400 border-red-500/20"
                                  )}>
                                    {topic.difficulty}
                                  </span>
                                )}
                              </div>
                            </div>
                            <p className="text-sm text-white/70 mb-4">{topic.description}</p>
                            
                            <div className="grid grid-cols-2 gap-4 mb-6">
                              <div className="bg-white/5 p-3 rounded-xl border border-white/5">
                                <p className="text-[8px] font-bold uppercase tracking-widest text-white/30 mb-1">Methodology</p>
                                <p className="text-xs font-bold text-white/80">{topic.methodology}</p>
                              </div>
                              <div className="bg-white/5 p-3 rounded-xl border border-white/5">
                                <p className="text-[8px] font-bold uppercase tracking-widest text-white/30 mb-1">Source Inspiration</p>
                                <p className="text-[10px] font-medium text-white/60 line-clamp-1 italic mb-1">"{topic.sourcePublication?.split(' - DOI: ')[0] || 'Original Research Idea'}"</p>
                                <a 
                                  href={`https://scholar.google.com/scholar?q=${encodeURIComponent(topic.sourcePublication?.split(' - DOI: ')[0] || topic.title)}`} 
                                  target="_blank" 
                                  rel="noopener noreferrer" 
                                  className="text-[9px] text-blue-400 hover:text-blue-300 flex items-center gap-1 transition-colors"
                                >
                                  <Search size={10} /> Scholar
                                </a>
                              </div>
                            </div>

                            <button 
                              onClick={() => handleTopicSelect(topic)}
                              className="w-full bg-emerald-600 hover:bg-emerald-500 text-white py-3 rounded-xl text-xs font-bold transition-all hover:scale-[1.02] active:scale-[0.98]"
                            >
                              Generate Full Proposal
                            </button>
                          </div>

                          {isLocked && (
                            <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-black/20 backdrop-blur-[2px]">
                              <div className="bg-[#111] border border-white/10 p-6 rounded-2xl text-center max-w-[80%] shadow-2xl">
                                <div className="w-12 h-12 bg-emerald-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                                  <Lock size={20} className="text-emerald-400" />
                                </div>
                                <h5 className="font-bold text-white mb-2">Unlock Premium Topics</h5>
                                <p className="text-xs text-white/60 mb-4">
                                  Pay ₹99 to view all 5 curated research topics and generate a full 2,500-word proposal.
                                </p>
                                <button 
                                  onClick={() => {
                                    setPendingTopic(null);
                                    if (!userEmail || !userPhone || !userName) {
                                      setShowLeadModal(true);
                                    } else {
                                      setShowPricingModal(true);
                                    }
                                  }}
                                  className="w-full bg-emerald-600 hover:bg-emerald-500 text-white py-2 rounded-lg text-xs font-bold transition-all hover:scale-[1.02] active:scale-[0.98]"
                                >
                                  Unlock Now - ₹99
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      )})
                    ) : (
                      <div className="text-center py-20 bg-white/5 rounded-2xl border border-white/10">
                        <p className="text-white/40">No topics generated. Please try again.</p>
                        <button 
                          onClick={() => handleProfessorSelect(selectedProfessor)}
                          className="mt-4 text-emerald-400 font-bold hover:underline"
                        >
                          Retry Generation
                        </button>
                      </div>
                    )}
                  </motion.div>
                )}

                {mode === 'directory' && view === 'proposal' && proposal && (
                  <motion.div
                    key="proposal"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="max-w-4xl mx-auto space-y-6"
                  >
                    {proposalNotice && (
                      <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-2xl p-4 text-emerald-300 text-xs flex items-center justify-between gap-3 shadow-lg">
                        <div className="flex items-center gap-2.5">
                          <CheckCircle2 size={18} className="text-emerald-400 shrink-0" />
                          <span className="leading-relaxed">{proposalNotice}</span>
                        </div>
                        <button onClick={() => setProposalNotice(null)} className="text-white/40 hover:text-white px-2 py-1">✕</button>
                      </div>
                    )}
                    <div className="flex flex-wrap justify-end gap-3 md:gap-4">
                      {isProposalUnlocked && (
                        <>
                          <button
                            onClick={handleDownloadPDF}
                            className="bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2.5 md:px-6 md:py-3 rounded-xl font-bold transition-all flex items-center gap-2 shadow-lg shadow-emerald-500/10 text-xs md:text-sm"
                          >
                            <FileDown size={18} />
                            Download PDF
                          </button>
                          
                          <button
                            onClick={handleDownloadTXT}
                            className="bg-zinc-800 hover:bg-zinc-700 text-white px-4 py-2.5 md:px-6 md:py-3 rounded-xl font-bold transition-all flex items-center gap-2 shadow-lg text-xs md:text-sm border border-white/5"
                          >
                            <FileText size={18} />
                            Download TXT
                          </button>
                          
                          <button
                            onClick={handleCopyProposal}
                            className="bg-zinc-800 hover:bg-zinc-700 text-white px-4 py-2.5 md:px-6 md:py-3 rounded-xl font-bold transition-all flex items-center gap-2 shadow-lg text-xs md:text-sm border border-white/5"
                          >
                            <Copy size={18} />
                            {proposalCopied ? "Copied!" : "Copy Proposal"}
                          </button>

                          <button
                            onClick={handleShareWhatsApp}
                            className="bg-green-600 hover:bg-green-500 text-white px-4 py-2.5 md:px-6 md:py-3 rounded-xl font-bold transition-all flex items-center gap-2 shadow-lg shadow-green-500/10 text-xs md:text-sm"
                          >
                            <MessageSquare size={18} />
                            Text on WhatsApp
                          </button>
                        </>
                      )}
                      {isSuperUser(userEmail, userPhone) && (
                        <button
                          onClick={async () => {
                            try {
                              const response = await fetch("/api/send-proposal-pdf", {
                                method: "POST",
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({
                                  userName,
                                  userEmail,
                                  userPhone,
                                  topicTitle: selectedTopic?.title || 'Research Proposal',
                                  proposalContent: proposal
                                })
                              });
                              const data = await response.json();
                              if (data.status === 'success') {
                                alert("PDF has been sent to your email (sigmamind20598@gmail.com)!");
                              } else {
                                throw new Error(data.error);
                              }
                            } catch (err: any) {
                              alert("Failed to send PDF: " + err.message);
                            }
                          }}
                          className="bg-blue-600 hover:bg-blue-500 text-white px-6 py-3 rounded-xl font-bold transition-all flex items-center gap-2 shadow-lg shadow-blue-500/20"
                        >
                          <Send size={20} />
                          Email PDF to Admin
                        </button>
                      )}
                    </div>
                    <div className="bg-[#0a0a0a] border border-white/10 rounded-2xl p-8 relative overflow-hidden">
                      <div className="absolute inset-0 opacity-20 pointer-events-none flex items-center justify-center">
                        <img src="https://images.unsplash.com/photo-1559757175-5700dde675bc?q=80&w=1000&auto=format&fit=crop" alt="3D Brain" className="w-full h-full object-cover mix-blend-screen" />
                      </div>
                      <div className="absolute inset-0 bg-gradient-to-b from-[#0a0a0a]/80 via-[#0a0a0a]/90 to-[#0a0a0a] pointer-events-none z-0"></div>
                      
                      {(() => {
                        if (isProposalUnlocked) {
                          return (
                            <div className="prose prose-invert max-w-none relative z-10">
                              <div className="whitespace-pre-wrap font-mono text-sm leading-relaxed">{proposal}</div>
                            </div>
                          );
                        }

                        return (
                          <div className="relative z-10">
                            <div className="relative max-h-[800px] overflow-hidden rounded-xl">
                              {(() => {
                                const lines = proposal.split('\n');
                                const introLines = lines.slice(0, 2);
                                const restLines = lines.slice(2);
                                return (
                                  <>
                                    <div className="prose prose-invert max-w-none mb-4">
                                      <div className="whitespace-pre-wrap font-mono text-sm leading-relaxed">
                                        {introLines.join('\n')}
                                      </div>
                                    </div>
                                    <div className="prose prose-invert max-w-none blur-md opacity-40 select-none pointer-events-none">
                                      <div className="whitespace-pre-wrap font-mono text-sm leading-relaxed">
                                        {restLines.join('\n')}
                                      </div>
                                    </div>
                                  </>
                                );
                              })()}
                              
                              <div className="absolute inset-0 flex flex-col items-center justify-start pt-6 p-4 md:p-6 text-center z-20 bg-black/40 overflow-y-auto">
                                <div className="bg-[#111]/95 border border-emerald-500/30 p-6 md:p-8 rounded-2xl shadow-2xl max-w-lg w-full backdrop-blur-md text-left">
                                  <div className="flex items-center gap-3 mb-3">
                                    <div className="w-10 h-10 rounded-xl bg-emerald-500/20 flex items-center justify-center text-emerald-400 shrink-0">
                                      <Sparkles size={22} />
                                    </div>
                                    <div>
                                      <h3 className="text-xl font-bold text-white">Full Proposal Generated!</h3>
                                      <p className="text-xs text-emerald-400 font-medium">Dispatched to SigmaMind Team (sigmamind20598@gmail.com)</p>
                                    </div>
                                  </div>

                                  <p className="text-white/70 mb-4 text-xs leading-relaxed">
                                    Your PhD proposal draft has been generated and notified to our academic team. To unlock the full document, complete methodology, references, and high-resolution PDF download:
                                  </p>

                                  <div className="bg-white/5 border border-emerald-500/30 rounded-xl p-4 mb-4">
                                    <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                                      <div className="text-center sm:text-left">
                                        <p className="text-[10px] font-bold text-white/40 uppercase tracking-widest mb-1">Step 1: Pay ₹99 via UPI</p>
                                        <div className="flex items-center gap-2">
                                          <span className="font-mono text-emerald-400 font-bold text-sm tracking-wider">8130330373@ibl</span>
                                          <button 
                                            onClick={handleCopyUpiId}
                                            className="px-2 py-1 bg-white/10 hover:bg-white/20 text-white rounded text-[10px] font-medium flex items-center gap-1 transition-colors"
                                          >
                                            {upiCopied ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
                                            {upiCopied ? "Copied!" : "Copy"}
                                          </button>
                                        </div>
                                        <p className="text-[10px] text-white/50 mt-1">GPay • PhonePe • Paytm • BHIM</p>
                                      </div>
                                      <img 
                                        src="https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=upi://pay?pa=8130330373@ibl&pn=SigmaMind&am=99&cu=INR" 
                                        alt="UPI QR Code" 
                                        className="w-24 h-24 rounded-lg border border-white/20 shadow-md shrink-0 bg-white p-1"
                                      />
                                    </div>
                                  </div>

                                  <div className="space-y-3">
                                    <p className="text-[10px] font-bold text-white/40 uppercase tracking-widest">Step 2: Message payment confirmation</p>
                                    
                                    <button 
                                      onClick={handleUnlockProposal}
                                      className="w-full bg-[#25D366] hover:bg-[#128C7E] text-white py-3.5 rounded-xl font-bold transition-all transform hover:scale-[1.01] active:scale-[0.99] shadow-lg shadow-green-500/10 flex items-center justify-center gap-2 text-xs md:text-sm cursor-pointer"
                                    >
                                      <MessageSquare size={18} />
                                      Message Payment on WhatsApp (+91 7092884311)
                                    </button>

                                    {/* Screenshot / UTR submission */}
                                    <div className="pt-2 border-t border-white/10">
                                      {!screenshotBase64 ? (
                                        <label className="flex items-center justify-center gap-2 p-2.5 border border-dashed border-white/20 hover:border-emerald-500/50 rounded-xl cursor-pointer text-white/60 hover:text-white transition-all text-xs">
                                          <Plus size={14} />
                                          <span>Attach payment screenshot here</span>
                                          <input type="file" accept="image/*" onChange={handleScreenshotChange} className="hidden" />
                                        </label>
                                      ) : (
                                        <div className="space-y-2">
                                          <div className="flex items-center justify-between bg-black/40 p-2 rounded-lg border border-white/10 text-xs">
                                            <span className="text-white/70 truncate">Screenshot selected</span>
                                            <button onClick={() => setScreenshotBase64(null)} className="text-red-400 hover:text-red-300 text-xs">Remove</button>
                                          </div>
                                          <button
                                            onClick={handleScreenshotSubmit}
                                            disabled={isUploadingScreenshot}
                                            className="w-full bg-emerald-600 hover:bg-emerald-500 text-white py-2.5 rounded-xl font-bold text-xs transition-colors flex items-center justify-center gap-2 cursor-pointer"
                                          >
                                            {isUploadingScreenshot ? <Loader2 size={14} className="animate-spin" /> : <FileCheck size={14} />}
                                            {isUploadingScreenshot ? "Uploading..." : "Submit Screenshot for Verification"}
                                          </button>
                                        </div>
                                      )}
                                    </div>

                                    {isSuperUser(userEmail, userPhone) && (
                                      <button
                                        onClick={() => {
                                          setIsProposalUnlocked(true);
                                          setIsPremiumUnlocked(true);
                                        }}
                                        className="w-full py-2 bg-purple-600/20 border border-purple-500/30 text-purple-300 hover:bg-purple-600/30 rounded-xl text-xs font-bold transition-colors cursor-pointer"
                                      >
                                        ⚡ Admin / Superuser Instant Unlock
                                      </button>
                                    )}
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })()}
                    </div>
                  </motion.div>
                )}

                {mode === 'directory' && view === 'profile' && selectedProfessor && (
                  <motion.div
                    key="profile"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    className="max-w-4xl mx-auto space-y-8"
                  >
                    {/* Profile Header */}
                    <div className="relative overflow-hidden bg-white/5 border border-white/10 rounded-3xl">
                      {/* Decorative Background */}
                      <div className="absolute top-0 left-0 right-0 h-32 bg-gradient-to-r from-emerald-500/10 via-blue-500/10 to-purple-500/10" />
                      
                      <div className="relative p-8 pt-12">
                        <button 
                          onClick={() => setView('faculty')}
                          className="absolute top-6 left-8 text-white/40 hover:text-white flex items-center gap-2 text-xs font-bold uppercase tracking-widest transition-colors group"
                        >
                          <ArrowLeft size={14} className="group-hover:-translate-x-1 transition-transform" />
                          Back to Directory
                        </button>

                        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
                          <div className="flex items-center gap-6">
                            <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-emerald-500/20 to-blue-500/20 border border-white/10 flex items-center justify-center shadow-2xl">
                              <User size={48} className="text-white/20" />
                            </div>
                            <div>
                              <h2 className="text-4xl font-bold mb-2 tracking-tight">{selectedProfessor.name}</h2>
                              <div className="flex items-center gap-3">
                                <span className="px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-bold rounded-full uppercase tracking-wider">
                                  {selectedProfessor.department}
                                </span>
                                <span className="text-white/40 text-sm font-medium">
                                  {selectedProfessor.specialization}
                                </span>
                              </div>
                            </div>
                          </div>

                          <div className="flex flex-col items-start md:items-end gap-3">
                            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-white/20">Research Identifiers</p>
                            <div className="flex flex-wrap items-center gap-2">
                              {profDetails?.orcid ? (
                                <a 
                                  href={profDetails.orcid} 
                                  target="_blank" 
                                  rel="noopener noreferrer"
                                  className="h-11 px-5 rounded-xl bg-white/5 border border-white/10 flex items-center gap-3 hover:bg-emerald-500/20 hover:border-emerald-500/50 transition-all group shadow-lg"
                                  title="ORCID Profile"
                                >
                                  <ExternalLink size={16} className="text-white/60 group-hover:text-emerald-400" />
                                  <span className="text-xs font-bold text-white/60 group-hover:text-white uppercase tracking-widest">ORCID</span>
                                </a>
                              ) : profDetails ? null : (
                                <div className="h-11 w-28 bg-white/5 animate-pulse rounded-xl" />
                              )}
                              
                              {profDetails?.vidwanId ? (
                                <a 
                                  href={profDetails.vidwanId} 
                                  target="_blank" 
                                  rel="noopener noreferrer"
                                  className="h-11 px-5 rounded-xl bg-white/5 border border-white/10 flex items-center gap-3 hover:bg-blue-500/20 hover:border-blue-500/50 transition-all group shadow-lg"
                                  title="Vidwan Profile"
                                >
                                  <GraduationCap size={16} className="text-white/60 group-hover:text-blue-400" />
                                  <span className="text-xs font-bold text-white/60 group-hover:text-white uppercase tracking-widest">Vidwan</span>
                                </a>
                              ) : profDetails ? null : (
                                <div className="h-11 w-28 bg-white/5 animate-pulse rounded-xl" />
                              )}

                              {profDetails?.researchGate ? (
                                <a 
                                  href={profDetails.researchGate} 
                                  target="_blank" 
                                  rel="noopener noreferrer"
                                  className="h-11 px-5 rounded-xl bg-white/5 border border-white/10 flex items-center gap-3 hover:bg-orange-500/20 hover:border-orange-500/50 transition-all group shadow-lg"
                                  title="ResearchGate Profile"
                                >
                                  <Database size={16} className="text-white/60 group-hover:text-orange-400" />
                                  <span className="text-xs font-bold text-white/60 group-hover:text-white uppercase tracking-widest">ResearchGate</span>
                                </a>
                              ) : profDetails ? null : (
                                <div className="h-11 w-28 bg-white/5 animate-pulse rounded-xl" />
                              )}

                              {profDetails && !profDetails.orcid && !profDetails.vidwanId && !profDetails.researchGate && (
                                <p className="text-xs text-white/20 italic bg-white/5 px-4 py-2 rounded-lg border border-white/5">No public identifiers found</p>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="mt-10 pt-8 border-t border-white/5">
                          <div className="prose prose-invert max-w-none">
                            {profDetails ? (
                              <p className="text-white/70 leading-relaxed text-lg italic">
                                "{profDetails.bio}"
                              </p>
                            ) : (
                              <div className="space-y-3">
                                <div className="h-4 w-full bg-white/5 animate-pulse rounded" />
                                <div className="h-4 w-5/6 bg-white/5 animate-pulse rounded" />
                                <div className="h-4 w-4/6 bg-white/5 animate-pulse rounded" />
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    <div className="bg-white/5 border border-white/10 rounded-3xl p-8">
                      <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
                        <FileText className="text-emerald-500" />
                        Recent Publications
                      </h3>
                      <div className="space-y-4">
                        {profDetails ? (
                          profDetails.publications.length > 0 ? (
                            profDetails.publications.map((pub, i) => {
                              const hasDoi = pub.includes(' - DOI: ');
                              const [titlePart, doiPart] = hasDoi ? pub.split(' - DOI: ') : [pub, null];
                              const searchUrl = `https://scholar.google.com/scholar?q=${encodeURIComponent(titlePart)}`;
                              
                              return (
                                <div key={i} className="bg-black/40 p-4 rounded-xl border border-white/5 flex flex-col gap-2">
                                  <p className="text-white/80 text-sm">{titlePart}</p>
                                  <div className="flex gap-4 mt-1">
                                    {doiPart && (
                                      <a href={`https://doi.org/${doiPart}`} target="_blank" rel="noopener noreferrer" className="text-xs text-emerald-400 hover:text-emerald-300 flex items-center gap-1 transition-colors">
                                        <ExternalLink size={12} /> DOI: {doiPart}
                                      </a>
                                    )}
                                    <a href={searchUrl} target="_blank" rel="noopener noreferrer" className="text-xs text-blue-400 hover:text-blue-300 flex items-center gap-1 transition-colors">
                                      <Search size={12} /> Google Scholar
                                    </a>
                                  </div>
                                </div>
                              );
                            })
                          ) : (
                            <p className="text-white/40 text-sm italic">No publications found.</p>
                          )
                        ) : (
                          [...Array(3)].map((_, i) => (
                            <div key={i} className="h-20 w-full bg-white/5 animate-pulse rounded-xl" />
                          ))
                        )}
                      </div>
                    </div>
                  </motion.div>
                )}

                {mode === 'news' && (
                  <motion.div
                    key="news"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    className="max-w-5xl mx-auto space-y-8"
                  >
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/5 pb-6">
                      <div>
                        <h3 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white via-white/90 to-white/60">
                          Latest Research & admissions
                        </h3>
                        <p className="text-zinc-400 text-xs mt-1">Verified PhD portals, entrance notifications, and lab publications from across premier Indian institutes</p>
                      </div>
                      <button 
                        onClick={() => fetchNews(false)}
                        className="self-start md:self-auto flex items-center gap-2 px-4 py-2 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/20 rounded-xl text-xs font-bold transition-all shadow-[0_0_15px_rgba(16,185,129,0.05)] cursor-pointer"
                      >
                        <Loader2 className={cn("w-3 h-3", isLoading && "animate-spin")} />
                        Refresh News
                      </button>
                    </div>

                    {/* Category Filter Pills */}
                    <div className="flex flex-wrap gap-2 py-2">
                      {['ALL', 'PHD ADMISSION', 'EXAM', 'RESEARCH', 'FELLOWSHIP'].map((cat) => (
                        <button
                          key={cat}
                          onClick={() => setNewsCategoryFilter(cat)}
                          className={cn(
                            "px-4 py-1.5 rounded-full text-xs font-bold uppercase transition-all tracking-wide border cursor-pointer",
                            newsCategoryFilter === cat
                              ? "bg-emerald-500/20 border-emerald-500/40 text-emerald-400 shadow-[0_0_10px_rgba(16,185,129,0.1)]"
                              : "bg-white/5 border-white/10 text-white/50 hover:bg-white/10 hover:text-white"
                          )}
                        >
                          {cat.replace('_', ' ')}
                        </button>
                      ))}
                    </div>

                    {(() => {
                      const filteredNews = newsCategoryFilter === 'ALL'
                        ? news
                        : news.filter(item => item.category === newsCategoryFilter);

                      if (filteredNews.length > 0) {
                        return (
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {filteredNews.map((item) => {
                              // Define inline category styling
                              let categoryColor = "bg-emerald-500/10 text-emerald-400 border-emerald-500/20";
                              let categoryIcon = <FileText size={13} />;

                              if (item.category === 'PHD ADMISSION') {
                                categoryColor = "bg-emerald-500/10 text-emerald-400 border-emerald-500/20";
                                categoryIcon = <GraduationCap size={13} />;
                              } else if (item.category === 'EXAM') {
                                categoryColor = "bg-blue-500/10 text-blue-400 border-blue-500/20";
                                categoryIcon = <Calendar size={13} />;
                              } else if (item.category === 'RESEARCH') {
                                categoryColor = "bg-purple-500/10 text-purple-400 border-purple-500/20";
                                categoryIcon = <Brain size={13} />;
                              } else if (item.category === 'FELLOWSHIP') {
                                categoryColor = "bg-amber-500/10 text-amber-400 border-amber-500/20";
                                categoryIcon = <Sparkles size={13} />;
                              }

                              return (
                                <div 
                                  key={item.id} 
                                  onClick={() => window.open(item.url || '#', '_blank')}
                                  className="bg-white/5 border border-white/10 rounded-2xl p-6 hover:bg-white/[0.08] hover:border-white/20 transition-all cursor-pointer group flex flex-col justify-between shadow-lg relative overflow-hidden"
                                >
                                  <div>
                                    <div className="flex justify-between items-start mb-4">
                                      <span className={cn("px-3 py-1 flex items-center gap-1.5 border text-[10px] font-bold rounded-full uppercase tracking-wider", categoryColor)}>
                                        {categoryIcon}
                                        {item.category}
                                      </span>
                                      <span className="text-[10px] text-white/30 font-mono">
                                        {new Date(item.timestamp).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}
                                      </span>
                                    </div>
                                    <h3 className="text-lg font-bold text-white mb-2 group-hover:text-emerald-400 transition-colors line-clamp-2">
                                      {item.title}
                                    </h3>
                                    <p className="text-sm text-white/60 mb-6 line-clamp-3 leading-relaxed">
                                      {item.summary}
                                    </p>
                                  </div>
                                  <div className="flex items-center justify-between pt-4 border-t border-white/5">
                                    <span className="text-xs text-white/40 font-medium">Source: {item.source}</span>
                                    <div className="flex items-center gap-1 text-emerald-400 group-hover:translate-x-1 transition-transform text-xs font-bold">
                                      Official Portal <ArrowRight size={14} />
                                    </div>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        );
                      } else {
                        return (
                          <div className="h-full flex flex-col items-center justify-center text-center py-20 border border-dashed border-white/10 rounded-2xl bg-white/[0.01]">
                            <Database className="w-12 h-12 text-white/10 mb-4" />
                            <p className="text-white/40 uppercase tracking-widest text-xs font-bold">No updates found in this category.</p>
                            <p className="text-white/20 text-xs mt-2">Try switching filters or refresh to load the latest announcements.</p>
                          </div>
                        );
                      }
                    })()}
                  </motion.div>
                )}

                {mode === 'custom' && (
                  <motion.div
                    key="custom"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    className="max-w-3xl mx-auto"
                  >
                    {isSubmitted ? (
                      <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-2xl p-12 text-center">
                        <CheckCircle2 className="w-16 h-16 text-emerald-500 mx-auto mb-6" />
                        <h3 className="text-2xl font-bold text-white mb-2">Request Submitted</h3>
                        <p className="text-white/60">Our research team will review your requirements and get back to you shortly.</p>
                      </div>
                    ) : (
                      <form onSubmit={(e) => {
                        if (!customInst || !customProf || !customDomain || !customTopic) return;
                        handleServiceSubmit(e, 'Custom Proposal', { customInst, customProf, customDomain, customTopic });
                      }} className="bg-white/5 border border-white/10 rounded-2xl p-8 space-y-6">
                        <div className="space-y-4">
                          <div>
                            <label className="block text-sm font-medium text-white/70 mb-1.5">University you want to apply in</label>
                            <input type="text" value={customInst} onChange={e => setCustomInst(e.target.value)} className="w-full px-4 py-3 bg-black/40 border border-white/10 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none text-white" placeholder="e.g. Stanford University" required />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-white/70 mb-1.5">Professor under whom you want to apply</label>
                            <input type="text" value={customProf} onChange={e => setCustomProf(e.target.value)} className="w-full px-4 py-3 bg-black/40 border border-white/10 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none text-white" placeholder="e.g. Dr. Andrew Ng" required />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-white/70 mb-1.5">Any specific domain</label>
                            <input type="text" value={customDomain} onChange={e => setCustomDomain(e.target.value)} className="w-full px-4 py-3 bg-black/40 border border-white/10 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none text-white" placeholder="e.g. Cognitive Neuroscience" required />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-white/70 mb-1.5">Any specific topic</label>
                            <textarea value={customTopic} onChange={e => setCustomTopic(e.target.value)} className="w-full px-4 py-3 bg-black/40 border border-white/10 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none text-white h-32 resize-none" placeholder="Describe the specific topic or idea..." required />
                          </div>
                          <div className="pt-4">
                            <label className="block text-sm font-medium text-white/70 mb-1.5">Email ID</label>
                            <input type="email" value={userEmail} onChange={e => setUserEmail(e.target.value)} className="w-full px-4 py-3 bg-black/40 border border-white/10 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none text-white" placeholder="your@email.com" required />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-white/70 mb-1.5">Phone Number</label>
                            <input type="tel" value={userPhone} onChange={e => setUserPhone(e.target.value)} className="w-full px-4 py-3 bg-black/40 border border-white/10 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none text-white" placeholder="Enter your phone number" required />
                          </div>
                        </div>
                        <div className="pt-4 border-t border-white/10">
                          <div className="flex items-center justify-between mb-6">
                            <div>
                              <h4 className="text-lg font-bold text-white">Proposal Architecture &amp; Review Package</h4>
                              <p className="text-sm text-white/60">1-on-1 guidance to structure research gaps, methodology, and literature review (includes 1 revision)</p>
                            </div>
                            <div className="text-right">
                              <span className="text-3xl font-bold text-emerald-400">₹3,000</span>
                            </div>
                          </div>
                          <button type="submit" disabled={isLoading} className="w-full bg-emerald-600 hover:bg-emerald-500 text-white py-4 rounded-xl font-bold transition-colors flex items-center justify-center gap-2 disabled:opacity-50">
                            {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
                            {isLoading ? 'Submitting...' : 'Submit Request'}
                          </button>
                          <a href="https://wa.me/917092884311?text=Hi%20SigmaMind%20Team,%20I%20am%20interested%20in%20a%20Custom%20Proposal." target="_blank" rel="noopener noreferrer" className="mt-4 flex items-center justify-center gap-2 text-emerald-400 hover:text-emerald-300 text-sm font-medium transition-colors">
                            <MessageSquare className="w-4 h-4" />
                            Contact via WhatsApp (+91 7092884311)
                          </a>
                        </div>
                      </form>
                    )}
                  </motion.div>
                )}

                {mode === 'guidance' && (
                  <motion.div
                    key="guidance"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    className="max-w-4xl mx-auto"
                  >
                    <div className="bg-white/5 border border-white/10 rounded-3xl p-12 text-center">
                      {isSubmitted ? (
                        <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-2xl p-12 text-center">
                          <CheckCircle2 className="w-16 h-16 text-emerald-500 mx-auto mb-6" />
                          <h3 className="text-2xl font-bold text-white mb-2">Request Submitted</h3>
                          <p className="text-white/60">We will contact you shortly to schedule your guidance session.</p>
                        </div>
                      ) : (
                        <>
                          <div className="w-20 h-20 bg-emerald-500/20 rounded-full flex items-center justify-center mx-auto mb-8">
                            <PhoneCall className="w-10 h-10 text-emerald-500" />
                          </div>
                          <h2 className="text-4xl font-bold mb-4">1-on-1 Proposal Guidance</h2>
                          <p className="text-xl text-white/60 mb-8 max-w-2xl mx-auto">Get personalized feedback and direction from a PhD student at IIT Delhi.</p>
                          
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12 text-left">
                            <div className="bg-black/40 p-6 rounded-2xl border border-white/5">
                              <Calendar className="w-8 h-8 text-emerald-500 mb-4" />
                              <h4 className="font-bold mb-2">45-Minute Session</h4>
                              <p className="text-sm text-white/50">In-depth discussion of your research ideas and methodology.</p>
                            </div>
                            <div className="bg-black/40 p-6 rounded-2xl border border-white/5">
                              <FileCheck className="w-8 h-8 text-emerald-500 mb-4" />
                              <h4 className="font-bold mb-2">Pre-review</h4>
                              <p className="text-sm text-white/50">We review your draft before the call to maximize our time.</p>
                            </div>
                            <div className="bg-black/40 p-6 rounded-2xl border border-white/5">
                              <MessageSquare className="w-8 h-8 text-emerald-500 mb-4" />
                              <h4 className="font-bold mb-2">Follow-up Q&A</h4>
                              <p className="text-sm text-white/50">Email support for 1 week after the session.</p>
                            </div>
                          </div>
                          
                          <form onSubmit={(e) => handleServiceSubmit(e, 'Proposal Guidance', {})} className="max-w-md mx-auto space-y-4 text-left">
                            <div>
                              <label className="block text-sm font-medium text-white/70 mb-1.5">Email ID</label>
                              <input type="email" value={userEmail} onChange={e => setUserEmail(e.target.value)} className="w-full px-4 py-3 bg-black/40 border border-white/10 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none text-white" placeholder="your@email.com" required />
                            </div>
                            <div className="mb-6">
                              <label className="block text-sm font-medium text-white/70 mb-1.5">Phone Number</label>
                              <input type="tel" value={userPhone} onChange={e => setUserPhone(e.target.value)} className="w-full px-4 py-3 bg-black/40 border border-white/10 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none text-white" placeholder="Enter your phone number" required />
                            </div>
                            
                            <button type="submit" disabled={isLoading} className="w-full bg-emerald-600 hover:bg-emerald-500 text-white px-12 py-4 rounded-xl font-bold text-lg transition-all hover:scale-105 disabled:opacity-50 flex items-center justify-center gap-2">
                              {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : null}
                              {isLoading ? 'Submitting...' : 'Book Session - ₹1,999'}
                            </button>
                            <a
                              href="https://rzp.io/rzp/FE3KFRaz"
                              target="_blank"
                              rel="noopener noreferrer"
                              className="mt-3 w-full bg-white text-black hover:bg-emerald-400 px-12 py-3.5 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2"
                            >
                              Pay ₹1,999 Instantly via Razorpay
                            </a>
                            <a href="https://wa.me/917092884311?text=Hi%20SigmaMind%20Team,%20I%20am%20interested%20in%20Proposal%20Guidance." target="_blank" rel="noopener noreferrer" className="mt-4 flex items-center justify-center gap-2 text-emerald-400 hover:text-emerald-300 text-sm font-medium transition-colors">
                              <MessageSquare className="w-4 h-4" />
                              Contact via WhatsApp (+91 7092884311)
                            </a>
                          </form>
                        </>
                      )}
                    </div>
                  </motion.div>
                )}

                {mode === 'review' && !(adminPasscode === '7092' || adminPasscode === '8130') && (
                  <motion.div
                    key="review"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    className="max-w-4xl mx-auto py-12"
                  >
                    {isSubmitted ? (
                      <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-2xl p-12 text-center max-w-2xl mx-auto">
                        <CheckCircle2 className="w-16 h-16 text-emerald-500 mx-auto mb-6" />
                        <h3 className="text-2xl font-bold text-white mb-2">Request Submitted</h3>
                        <p className="text-white/60">We will contact you shortly to start the review process.</p>
                      </div>
                    ) : (
                      <>
                        <div className="text-center mb-16">
                          <h2 className="text-4xl font-bold mb-4">Expert Proposal Review</h2>
                          <p className="text-xl text-white/60 max-w-2xl mx-auto">Have your research proposal reviewed by our team of experienced researchers before submission.</p>
                        </div>
                        
                        <div className="bg-white/5 border border-white/10 rounded-3xl p-8 mb-12">
                          <h3 className="text-2xl font-bold mb-8 text-center">What's Included</h3>
                          <div className="space-y-4">
                            {[
                              "Detailed feedback on research gap and novelty",
                              "Methodology critique and suggestions",
                              "Formatting and structural review",
                              "Language and academic tone improvements",
                              "2 revision cycles"
                            ].map((item, i) => (
                              <div key={i} className="flex items-center gap-4 bg-black/40 p-4 rounded-xl border border-white/5">
                                <CheckCircle2 className="w-6 h-6 text-emerald-500 shrink-0" />
                                <span className="text-white/80">{item}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                        
                        <form onSubmit={(e) => handleServiceSubmit(e, 'Proposal Review', {})} className="max-w-md mx-auto space-y-4 text-left">
                          <div>
                            <label className="block text-sm font-medium text-white/70 mb-1.5">Email ID</label>
                            <input type="email" value={userEmail} onChange={e => setUserEmail(e.target.value)} className="w-full px-4 py-3 bg-black/40 border border-white/10 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none text-white" placeholder="your@email.com" required />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-white/70 mb-1.5">Phone Number</label>
                            <input type="tel" value={userPhone} onChange={e => setUserPhone(e.target.value)} className="w-full px-4 py-3 bg-black/40 border border-white/10 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none text-white" placeholder="Enter your phone number" required />
                          </div>
                          <div className="mb-6 p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-xl">
                            <p className="text-sm text-emerald-400 flex items-start gap-2">
                              <span className="text-lg">📧</span>
                              <span>After submitting this form, please email your proposal document (PDF/Word) directly to <strong>sigmamind20598@gmail.com</strong> for review.</span>
                            </p>
                          </div>
                          
                          <button type="submit" disabled={isLoading} className="w-full bg-emerald-600 hover:bg-emerald-500 text-white px-12 py-4 rounded-xl font-bold text-lg transition-all hover:scale-105 disabled:opacity-50 flex items-center justify-center gap-2">
                            {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : null}
                            {isLoading ? 'Submitting...' : 'Submit for Review - ₹2,499'}
                          </button>
                          <a
                            href="https://rzp.io/rzp/PFICzXm"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-3 w-full bg-white text-black hover:bg-emerald-400 px-12 py-3.5 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2"
                          >
                            Pay ₹2,499 Instantly via Razorpay
                          </a>
                          <a href="https://wa.me/917092884311?text=Hi%20SigmaMind%20Team,%20I%20am%20interested%20in%20a%20Proposal%20Review." target="_blank" rel="noopener noreferrer" className="mt-4 flex items-center justify-center gap-2 text-emerald-400 hover:text-emerald-300 text-sm font-medium transition-colors">
                            <MessageSquare className="w-4 h-4" />
                            Contact via WhatsApp (+91 7092884311)
                          </a>
                        </form>
                      </>
                    )}
                  </motion.div>
                )}

                {mode === 'mock' && (
                  <motion.div
                    key="mock"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    className="max-w-4xl mx-auto py-12"
                  >
                    {isSubmitted ? (
                      <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-2xl p-12 text-center max-w-2xl mx-auto">
                        <CheckCircle2 className="w-16 h-16 text-emerald-500 mx-auto mb-6" />
                        <h3 className="text-2xl font-bold text-white mb-2">Request Submitted</h3>
                        <p className="text-white/60">We will contact you shortly to schedule your mock interview.</p>
                      </div>
                    ) : (
                      <>
                        <div className="text-center mb-16">
                          <h2 className="text-4xl font-bold mb-4">Mock Interview & Feedback</h2>
                          <p className="text-xl text-white/60 max-w-2xl mx-auto">Prepare for your PhD interview with our expert panel. Get detailed feedback on your performance and proposal.</p>
                        </div>
                        
                        <div className="bg-white/5 border border-white/10 rounded-3xl p-8 mb-12">
                          <h3 className="text-2xl font-bold mb-8 text-center">What's Included</h3>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {[
                              "1-on-1 Mock Interview (45-60 mins)",
                              "Detailed performance feedback report",
                              "Proposal defense strategy",
                              "Common PhD interview questions prep",
                              "Confidence building & body language tips",
                              "Follow-up Q&A session"
                            ].map((item, i) => (
                              <div key={i} className="flex items-center gap-4 bg-black/40 p-4 rounded-xl border border-white/5">
                                <CheckCircle2 className="w-6 h-6 text-emerald-500 shrink-0" />
                                <span className="text-white/80 text-sm">{item}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                        
                        <form 
                          onSubmit={(e) => handleServiceSubmit(e, 'Mock Interview', {
                            bachelors: bachelorsDetails,
                            masters: mastersDetails,
                            dissertation: dissertationDetails,
                            projects: projectDetails,
                            job: jobDetails,
                            other: otherDetails
                          })} 
                          className="max-w-2xl mx-auto space-y-6 text-left"
                        >
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                              <label className="block text-sm font-medium text-white/70 mb-1.5">Bachelor's Details (CGPA, Major, Year)</label>
                              <textarea value={bachelorsDetails} onChange={e => setBachelorsDetails(e.target.value)} className="w-full px-4 py-3 bg-black/40 border border-white/10 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none text-white h-24 resize-none" placeholder="e.g. B.Tech in CSE, 8.5 CGPA, 2020" required />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-white/70 mb-1.5">Master's Details (CGPA, Major, Year)</label>
                              <textarea value={mastersDetails} onChange={e => setMastersDetails(e.target.value)} className="w-full px-4 py-3 bg-black/40 border border-white/10 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none text-white h-24 resize-none" placeholder="e.g. M.Tech in AI, 9.0 CGPA, 2022" required />
                            </div>
                          </div>

                          <div>
                            <label className="block text-sm font-medium text-white/70 mb-1.5">Dissertation Details (Topic & Brief)</label>
                            <textarea value={dissertationDetails} onChange={e => setDissertationDetails(e.target.value)} className="w-full px-4 py-3 bg-black/40 border border-white/10 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none text-white h-24 resize-none" placeholder="Briefly describe your Master's dissertation..." required />
                          </div>

                          <div>
                            <label className="block text-sm font-medium text-white/70 mb-1.5">Key Projects & Resume Highlights</label>
                            <textarea value={projectDetails} onChange={e => setProjectDetails(e.target.value)} className="w-full px-4 py-3 bg-black/40 border border-white/10 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none text-white h-32 resize-none" placeholder="List major projects, publications, or resume highlights..." required />
                          </div>

                          <div>
                            <label className="block text-sm font-medium text-white/70 mb-1.5">Job/Work Experience Details</label>
                            <textarea value={jobDetails} onChange={e => setJobDetails(e.target.value)} className="w-full px-4 py-3 bg-black/40 border border-white/10 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none text-white h-24 resize-none" placeholder="Current role, company, duration, and key responsibilities..." required />
                          </div>

                          <div>
                            <label className="block text-sm font-medium text-white/70 mb-1.5">Other Relevant Details (PhD Goals, etc.)</label>
                            <textarea value={otherDetails} onChange={e => setOtherDetails(e.target.value)} className="w-full px-4 py-3 bg-black/40 border border-white/10 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none text-white h-24 resize-none" placeholder="Anything else that will help us prepare for your interview..." />
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
                            <div>
                              <label className="block text-sm font-medium text-white/70 mb-1.5">Email ID</label>
                              <input type="email" value={userEmail} onChange={e => setUserEmail(e.target.value)} className="w-full px-4 py-3 bg-black/40 border border-white/10 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none text-white" placeholder="your@email.com" required />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-white/70 mb-1.5">Phone Number</label>
                              <input type="tel" value={userPhone} onChange={e => setUserPhone(e.target.value)} className="w-full px-4 py-3 bg-black/40 border border-white/10 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none text-white" placeholder="Enter your phone number" required />
                            </div>
                          </div>

                          <div className="mb-6 p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-xl">
                            <p className="text-sm text-emerald-400 flex items-start gap-2">
                              <span className="text-lg">📧</span>
                              <span>After submitting this form, please email your proposal document (PDF/Word) directly to <strong>sigmamind20598@gmail.com</strong> so we can review it before the interview.</span>
                            </p>
                          </div>
                          
                          <button type="submit" disabled={isLoading} className="w-full bg-emerald-600 hover:bg-emerald-500 text-white px-12 py-4 rounded-xl font-bold text-lg transition-all hover:scale-105 disabled:opacity-50 flex items-center justify-center gap-2">
                            {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : null}
                            {isLoading ? 'Submitting...' : 'Book Mock Interview - ₹1,000'}
                          </button>
                          <a
                            href="https://rzp.io/rzp/ImvgRhCu"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-3 w-full bg-white text-black hover:bg-emerald-400 px-12 py-3.5 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2"
                          >
                            Pay ₹1,000 Instantly via Razorpay
                          </a>
                          <a href="https://wa.me/917092884311?text=Hi%20SigmaMind%20Team,%20I%20am%20interested%20in%20a%20Mock%20Interview." target="_blank" rel="noopener noreferrer" className="mt-4 flex items-center justify-center gap-2 text-emerald-400 hover:text-emerald-300 text-sm font-medium transition-colors">
                            <MessageSquare className="w-4 h-4" />
                            Contact via WhatsApp (+91 7092884311)
                          </a>
                        </form>
                      </>
                    )}
                  </motion.div>
                )}

                {mode === 'contact' && (
                  <motion.div 
                    key="contact"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    className="max-w-4xl mx-auto py-12 px-4"
                  >
                    <div className="grid md:grid-cols-[1fr_1.5fr] gap-12 items-start">
                      <div className="space-y-6">
                        <div className="aspect-[3/4] rounded-[2rem] overflow-hidden border-4 border-emerald-500/30 shadow-2xl rotate-[-2deg] hover:rotate-0 transition-transform duration-500 bg-black/40">
                          <img 
                            src="/sarthak.jpg" 
                            alt="Sarthak Singh" 
                            className="w-full h-full object-cover grayscale hover:grayscale-0 transition-all duration-500"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src = "https://picsum.photos/seed/sarthak/800/1200";
                            }}
                          />
                        </div>
                        <div className="bg-emerald-500/10 p-6 rounded-2xl border border-emerald-500/20 backdrop-blur-sm">
                          <p className="text-[10px] font-black text-emerald-500 uppercase tracking-widest mb-2">Current Status</p>
                          <p className="text-sm text-white/80 leading-relaxed">
                            🧠 Analyzing neural correlates of procrastination while building this website for you.
                          </p>
                        </div>
                      </div>

                      <div className="space-y-8">
                        <div>
                          <h1 className="text-6xl font-black tracking-tighter text-white mb-2">
                            SARTHAK <span className="text-emerald-500">SINGH</span>
                          </h1>
                          <p className="text-xl font-medium text-emerald-500/60 italic tracking-tight">
                            The human behind the code (and the neurons)
                          </p>
                        </div>

                        <div className="space-y-6 text-white/70">
                          <p className="text-lg leading-relaxed">
                            Hey there! I'm a <strong className="text-white">2nd year PhD student</strong> at <strong className="text-white">IIT DELHI</strong> specializing in 
                            <span className="text-emerald-400 font-bold"> Psychology and Cognitive Neuroscience</span>. 
                          </p>
                          <p className="text-lg leading-relaxed">
                            I built this platform because I realized that writing PhD proposals is 10% research and 90% 
                            staring at a blank screen wondering if you're actually smart enough for this. (Spoiler: You are, 
                            you just need a better starting point).
                          </p>
                          <p className="text-lg leading-relaxed">
                            When I'm not overthinking about how your brain processes visual stimuli, I'm overthinking about 
                            why my code isn't working. It's a balanced lifestyle.
                          </p>
                        </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <a 
                              href="mailto:sigmamind20598@gmail.com"
                              className="flex items-center gap-4 p-5 bg-white/5 border border-white/10 rounded-2xl hover:border-emerald-500/50 hover:bg-white/10 transition-all group"
                            >
                              <div className="w-12 h-12 rounded-xl bg-emerald-500/20 flex items-center justify-center group-hover:bg-emerald-500 group-hover:text-black transition-all">
                                <Send size={20} className="text-emerald-500 group-hover:text-black" />
                              </div>
                              <div>
                                <p className="text-[8px] text-white/40 uppercase font-black tracking-widest">Email Me</p>
                                <p className="text-xs font-bold text-white">sigmamind20598@gmail.com</p>
                              </div>
                            </a>

                            <a 
                              href="https://wa.me/917092884311"
                              target="_blank"
                              rel="noreferrer"
                              className="flex items-center gap-4 p-5 bg-white/5 border border-white/10 rounded-2xl hover:border-emerald-500/50 hover:bg-white/10 transition-all group"
                            >
                              <div className="w-12 h-12 rounded-xl bg-emerald-500/20 flex items-center justify-center group-hover:bg-emerald-500 group-hover:text-black transition-all">
                                <MessageSquare size={20} className="text-emerald-500 group-hover:text-black" />
                              </div>
                              <div>
                                <p className="text-[8px] text-white/40 uppercase font-black tracking-widest">WhatsApp</p>
                                <p className="text-xs font-bold text-white">+91 7092884311</p>
                              </div>
                            </a>

                            <a 
                              href="https://t.me/sigmamindlab"
                              target="_blank"
                              rel="noreferrer"
                              className="flex items-center gap-4 p-5 bg-white/5 border border-white/10 rounded-2xl hover:border-emerald-500/50 hover:bg-white/10 transition-all group"
                            >
                              <div className="w-12 h-12 rounded-xl bg-emerald-500/20 flex items-center justify-center group-hover:bg-emerald-500 group-hover:text-black transition-all">
                                <Send size={20} className="text-emerald-500 group-hover:text-black rotate-[-45deg]" />
                              </div>
                              <div>
                                <p className="text-[8px] text-white/40 uppercase font-black tracking-widest">Telegram</p>
                                <p className="text-xs font-bold text-white">@sigmamindlab</p>
                              </div>
                            </a>

                            <a 
                              href="https://www.instagram.com/sigmamindlab?igsh=MTR4M3AydGhuaDJheQ=="
                              target="_blank"
                              rel="noreferrer"
                              className="flex items-center gap-4 p-5 bg-white/5 border border-white/10 rounded-2xl hover:border-emerald-500/50 hover:bg-white/10 transition-all group"
                            >
                              <div className="w-12 h-12 rounded-xl bg-emerald-500/20 flex items-center justify-center group-hover:bg-emerald-500 group-hover:text-black transition-all">
                                <Instagram size={20} className="text-emerald-500 group-hover:text-black" />
                              </div>
                              <div>
                                <p className="text-[8px] text-white/40 uppercase font-black tracking-widest">Instagram</p>
                                <p className="text-xs font-bold text-white">@sigmamindlab</p>
                              </div>
                            </a>
                          </div>

                        <div className="pt-8 border-t border-white/5">
                          <div className="flex items-center gap-4 mb-4">
                            <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10">
                              <div className={`w-1.5 h-1.5 rounded-full ${process.env.GEMINI_API_KEY ? 'bg-emerald-500 animate-pulse' : 'bg-red-500'}`}></div>
                              <span className="text-[8px] font-black uppercase tracking-widest text-white/40">
                                AI Status: {process.env.GEMINI_API_KEY ? 'Connected' : 'Key Missing'}
                              </span>
                            </div>
                            <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10">
                              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
                              <span className="text-[8px] font-black uppercase tracking-widest text-white/40">
                                Backend: Online
                              </span>
                            </div>
                          </div>
                          {lastError && (
                            <div className="mb-4 p-3 bg-red-500/10 rounded-xl border border-red-500/20">
                              <p className="text-[10px] text-red-400 font-bold uppercase mb-1 flex items-center gap-2">
                                <AlertCircle size={10} />
                                Last AI Error
                              </p>
                              <p className="text-[10px] text-red-300/60 font-mono break-all">{lastError}</p>
                            </div>
                          )}
                          <div className="mt-8 p-6 bg-white/5 rounded-2xl border border-white/10 backdrop-blur-sm">
                            <p className="text-[10px] font-black text-emerald-500 uppercase tracking-[0.2em] mb-3 flex items-center gap-2">
                              <AlertCircle size={12} />
                              Academic Health Warning
                            </p>
                            <p className="text-[11px] text-white/40 uppercase tracking-widest leading-relaxed font-medium">
                              🚧 <strong className="text-white/60">Brain Under Construction:</strong> This site is currently a work-in-progress, much like my thesis defense prep. 
                              Please <span className="text-emerald-500/60">verify every piece of information twice</span> before committing to anything. 
                              Since the research data and papers are powered by Artificial Intelligence, they might occasionally hallucinate more than a sleep-deprived grad student at 4 AM. 
                              Double-check the citations, triple-check the facts, and remember: AI is smart, but your own brain is still the primary investigator here.
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            )}
          </div>
        </main>
      </div>

      {showLeadModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xl p-4">
          <div className="bg-[#111] border border-white/10 rounded-3xl p-8 max-w-md w-full relative">
            <button 
              onClick={() => setShowLeadModal(false)}
              className="absolute top-4 right-4 text-white/40 hover:text-white"
            >
              ✕
            </button>
            <div className="w-16 h-16 bg-emerald-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
              <FileText size={32} className="text-emerald-500" />
            </div>
            <h3 className="text-2xl font-bold mb-2 text-center">
              {proposalsGenerated >= MAX_FREE_PROPOSALS && !isSuperUser(userEmail, userPhone) ? "Enter Your Details" : "Get Your Free Proposal"}
            </h3>
            <p className="text-white/60 mb-6 text-center text-sm">
              {proposalsGenerated >= MAX_FREE_PROPOSALS && !isSuperUser(userEmail, userPhone)
                ? "Please provide your contact details so we can send you the proposal after payment."
                : "Enter your details below. We'll generate your free AI proposal and send a copy to your email!"}
            </p>
            <form onSubmit={handleLeadSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-white/40 uppercase tracking-wider mb-2">Full Name</label>
                <input 
                  type="text" 
                  required
                  value={userName}
                  onChange={e => setUserName(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-emerald-500"
                  placeholder="John Doe"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-white/40 uppercase tracking-wider mb-2">Email Address</label>
                <input 
                  type="email" 
                  required
                  value={userEmail}
                  onChange={e => setUserEmail(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-emerald-500"
                  placeholder="john@example.com"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-white/40 uppercase tracking-wider mb-2">Phone Number (WhatsApp)</label>
                <input 
                  type="tel" 
                  required
                  value={userPhone}
                  onChange={e => setUserPhone(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-emerald-500"
                  placeholder="+91 98765 43210"
                />
              </div>
              <button 
                type="submit"
                className="w-full bg-emerald-600 hover:bg-emerald-500 text-white py-4 rounded-xl font-bold transition-all transform hover:scale-[1.02] active:scale-[0.98] mt-4"
              >
                {proposalsGenerated >= MAX_FREE_PROPOSALS && !isSuperUser(userEmail, userPhone) 
                  ? "Pay ₹99 & Save Your Career 🧠" 
                  : "Generate Free Proposal 🚀"}
              </button>
            </form>
          </div>
        </div>
      )}

      {showPricingModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xl p-4">
          <div className="bg-[#111] border border-white/10 rounded-3xl p-8 max-w-md w-full relative text-center">
            <button 
              onClick={() => setShowPricingModal(false)}
              className="absolute top-4 right-4 text-white/40 hover:text-white"
            >
              ✕
            </button>
            <div className="w-20 h-20 bg-emerald-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
              <Sparkles size={40} className="text-emerald-500 animate-bounce" />
            </div>
            <h3 className="text-2xl font-bold mb-4">Wait a second, Einstein! 🧠</h3>
            <p className="text-white/60 mb-6 leading-relaxed">
              Our AI is currently sweating bullets trying to calculate your future. 🥵
              <br /><br />
              To keep the servers from exploding, additional proposals cost just <strong className="text-emerald-400">₹{isSuperUser(userEmail, userPhone) ? 1 : 99}</strong>.
            </p>
            
            <div className="bg-white/5 border border-emerald-500/30 rounded-xl p-4 mb-6">
              <p className="text-sm text-white/80 mb-2">Scan to Pay ₹{isSuperUser(userEmail, userPhone) ? 1 : 99} via UPI</p>
              <img 
                src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=upi://pay?pa=8130330373@ibl&pn=SigmaMind&am=${isSuperUser(userEmail, userPhone) ? 1 : 99}&cu=INR`} 
                alt="UPI QR Code" 
                className="w-32 h-32 mx-auto rounded-lg mb-3 bg-white p-1"
              />
              <div className="flex items-center justify-center gap-2">
                <span className="font-mono text-emerald-400 font-bold tracking-wider text-sm">8130330373@ibl</span>
                <button 
                  onClick={handleCopyUpiId}
                  className="px-2 py-1 bg-white/10 hover:bg-white/20 text-white rounded text-[10px] font-medium flex items-center gap-1 transition-colors cursor-pointer"
                >
                  {upiCopied ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
                  {upiCopied ? "Copied!" : "Copy"}
                </button>
              </div>
              <a
                href="https://rzp.io/rzp/bPaasCM"
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 w-full bg-white text-black hover:bg-emerald-400 px-6 py-2.5 rounded-xl font-bold text-xs transition-all flex items-center justify-center gap-2"
              >
                Pay ₹99 Instantly via Razorpay
              </a>
            </div>

            {/* SCREENSHOT UPLOAD AREA */}
            <div className="bg-white/5 border border-white/10 rounded-xl p-4 mb-6 text-left">
              <p className="text-[9px] font-bold text-white/40 uppercase tracking-widest mb-2">Upload Payment Screenshot</p>
              
              {!screenshotBase64 ? (
                <label className="flex flex-col items-center justify-center border border-dashed border-white/20 rounded-xl p-4 cursor-pointer hover:border-emerald-500 hover:bg-emerald-500/5 transition-all text-center">
                  <Plus className="text-white/40 mb-1" size={18} />
                  <span className="text-[9px] text-white/60 font-bold uppercase tracking-wider">Select payment screenshot</span>
                  <input 
                    type="file" 
                    accept="image/*" 
                    onChange={handleScreenshotChange} 
                    className="hidden" 
                  />
                </label>
              ) : (
                <div className="space-y-3">
                  <div className="relative rounded-xl overflow-hidden border border-white/20 max-h-40 bg-black/40 flex items-center justify-center p-2">
                    <img src={screenshotBase64} alt="Screenshot Preview" className="object-contain max-h-32 rounded-lg" />
                    <button 
                      onClick={() => setScreenshotBase64(null)}
                      className="absolute top-2 right-2 w-5 h-5 bg-red-500 hover:bg-red-600 text-white rounded-full flex items-center justify-center text-[10px] font-bold transition-all shadow-md"
                      title="Remove image"
                    >
                      ✕
                    </button>
                  </div>
                  
                  {!paymentPending && (
                    <button
                      onClick={handleScreenshotSubmit}
                      disabled={isUploadingScreenshot}
                      className="w-full bg-emerald-600 hover:bg-emerald-500 text-white py-3 rounded-xl font-bold text-[10px] uppercase tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer"
                    >
                      {isUploadingScreenshot ? (
                        <>
                          <Loader2 size={12} className="animate-spin" />
                          Uploading screenshot...
                        </>
                      ) : "Submit Screenshot for Verification"}
                    </button>
                  )}
                </div>
              )}

              {paymentPending && (
                <div className="mt-3 p-3 bg-amber-500/10 border border-amber-500/20 rounded-xl text-center flex flex-col items-center gap-1.5 animate-pulse">
                  <p className="text-[9px] font-bold text-amber-400 uppercase tracking-wider">Verification Pending</p>
                  <p className="text-[8px] text-white/60 leading-tight">Our team has been notified. This screen will automatically unlock once verified!</p>
                </div>
              )}
            </div>

            <div className="flex flex-col gap-3 mb-6">
              <button 
                onClick={() => handleManualPaidRequest(isSuperUser(userEmail, userPhone) ? 1 : 99, 'single')}
                className="w-full bg-[#25D366] hover:bg-[#128C7E] text-white py-3.5 rounded-xl font-bold transition-all transform hover:scale-[1.01] active:scale-[0.99] flex items-center justify-center gap-2 text-xs md:text-sm cursor-pointer shadow-lg shadow-green-500/10"
              >
                <MessageSquare size={18} />
                Message Payment on WhatsApp (+91 7092884311)
              </button>
            </div>
            <button 
              onClick={() => {
                setShowPricingModal(false);
                setMode('guidance');
              }}
              className="w-full mt-3 bg-transparent border border-white/20 hover:bg-white/5 text-white py-3 rounded-xl font-bold transition-all"
            >
              I'll take my chances elsewhere
            </button>
          </div>
        </div>
      )}

      {showBrainAnimation && selectedProfessor && (
        <BrainMapAnimation 
          professorName={selectedProfessor.name}
          keywords={animationKeywords}
          specialization={selectedProfessor.specialization}
          publications={profDetails?.publications || []}
          onComplete={() => {
            setShowBrainAnimation(false);
            setView('topics');
          }}
        />
      )}

      {/* Lightbox screenshot viewer */}
      {viewingScreenshot && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 backdrop-blur-md p-4">
          <div className="bg-[#111] border border-white/10 rounded-3xl p-6 max-w-lg w-full relative flex flex-col max-h-[90vh]">
            <button
              onClick={() => setViewingScreenshot(null)}
              className="absolute top-4 right-4 w-8 h-8 bg-black/60 hover:bg-red-500 text-white rounded-full flex items-center justify-center text-sm transition-all cursor-pointer"
            >
              ✕
            </button>
            
            <h3 className="text-lg font-bold mb-1 text-white pr-10">{viewingScreenshot.name}'s Payment</h3>
            <p className="text-xs text-white/40 mb-4">Submitted ₹{viewingScreenshot.amount} for: {viewingScreenshot.topicTitle}</p>
            
            <div className="flex-1 overflow-auto bg-black rounded-xl p-2 flex items-center justify-center">
              <img
                src={viewingScreenshot.screenshot}
                alt="Payment Screenshot"
                className="max-h-[50vh] object-contain rounded-lg"
              />
            </div>
            
            {viewingScreenshot.status === 'pending' && (
              <div className="mt-4 grid grid-cols-2 gap-3">
                <button
                  onClick={() => {
                    handleApprovePayment(viewingScreenshot);
                    setViewingScreenshot(null);
                  }}
                  className="w-full bg-emerald-600 hover:bg-emerald-500 text-white py-3 rounded-xl font-bold text-xs uppercase tracking-wider transition-all cursor-pointer"
                >
                  Approve & Unlock
                </button>
                <button
                  onClick={() => {
                    handleRejectPayment(viewingScreenshot);
                    setViewingScreenshot(null);
                  }}
                  className="w-full bg-red-600 hover:bg-red-500 text-white py-3 rounded-xl font-bold text-xs uppercase tracking-wider transition-all cursor-pointer"
                >
                  Reject
                </button>
              </div>
            )}
          </div>
        </div>
      )}

    </div>
  );
}
