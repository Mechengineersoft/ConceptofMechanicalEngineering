import React from "react";
import { Routes, Route } from "react-router-dom";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import FloatingButtons from "./components/FloatingButtons";
import ChatbotWidget from "./components/ChatbotWidget";
import Protected from "./components/Protected";
import AdminLayout from "./components/admin/AdminLayout";

import Home from "./pages/Home";
import About from "./pages/About";
import Study from "./pages/Study";
import SubjectPage from "./pages/SubjectPage";
import TopicPage from "./pages/TopicPage";
import LessonPage from "./pages/LessonPage";
import YouTubePage from "./pages/YouTubePage";
import Resources from "./pages/Resources";
import Contact from "./pages/Contact";
import Privacy from "./pages/Privacy";
import Terms from "./pages/Terms";
import NotFound from "./pages/NotFound";
import Bookmarks from "./pages/Bookmarks";
import SubscribeConfirm from "./pages/SubscribeConfirm";
import Unsubscribe from "./pages/Unsubscribe";
import Preferences from "./pages/Preferences";

import AdminLogin from "./pages/admin/AdminLogin";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminCategories from "./pages/admin/AdminCategories";
import AdminPrograms from "./pages/admin/AdminPrograms";
import AdminSubjects from "./pages/admin/AdminSubjects";
import AdminUnits from "./pages/admin/AdminUnits";
import AdminTopics from "./pages/admin/AdminTopics";
import AdminSubtopics from "./pages/admin/AdminSubtopics";
import AdminLessons from "./pages/admin/AdminLessons";
import AdminLessonEditor from "./pages/admin/AdminLessonEditor";
import AdminQuizzes from "./pages/admin/AdminQuizzes";
import AdminYouTube from "./pages/admin/AdminYouTube";
import AdminMedia from "./pages/admin/AdminMedia";
import AdminSubscribers from "./pages/admin/AdminSubscribers";
import AdminEnquiries from "./pages/admin/AdminEnquiries";
import AdminFounder from "./pages/admin/AdminFounder";
import AdminSettings from "./pages/admin/AdminSettings";
import AdminChatbot from "./pages/admin/AdminChatbot";
import AdminContentGaps from "./pages/admin/AdminContentGaps";
import AdminNotifications from "./pages/admin/AdminNotifications";
import AdminUsers from "./pages/admin/AdminUsers";
import AdminAuditLogs from "./pages/admin/AdminAuditLogs";
import AdminTestimonials from "./pages/admin/AdminTestimonials";
import AdminAnalytics from "./pages/admin/AdminAnalytics";
import AdminDataTools from "./pages/admin/AdminDataTools";
import AdminFormulaSheet from "./pages/admin/AdminFormulaSheet";
import AdminQuestionBank from "./pages/admin/AdminQuestionBank";
import AdminPermissions from "./pages/admin/AdminPermissions";

function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:z-[100] focus:top-2 focus:left-2 focus:bg-white focus:text-black focus:px-3 focus:py-2 focus:rounded">Skip to main content</a>
      <Navbar />
      <main id="main-content" className="min-h-[70vh]">{children}</main>
      <Footer />
      <FloatingButtons />
      <ChatbotWidget />
    </>
  );
}

function admin(page: React.ReactNode) {
  return (
    <Protected>
      <AdminLayout>{page}</AdminLayout>
    </Protected>
  );
}

export default function App() {
  return (
    <Routes>
      {/* Public site */}
      <Route path="/" element={<PublicLayout><Home /></PublicLayout>} />
      <Route path="/about" element={<PublicLayout><About /></PublicLayout>} />
      <Route path="/study" element={<PublicLayout><Study /></PublicLayout>} />
      <Route path="/study/topic/:slug" element={<PublicLayout><TopicPage /></PublicLayout>} />
      <Route path="/study/lesson/:slug" element={<PublicLayout><LessonPage /></PublicLayout>} />
      <Route path="/study/:slug" element={<PublicLayout><SubjectPage /></PublicLayout>} />
      <Route path="/youtube" element={<PublicLayout><YouTubePage /></PublicLayout>} />
      <Route path="/resources" element={<PublicLayout><Resources /></PublicLayout>} />
      <Route path="/contact" element={<PublicLayout><Contact /></PublicLayout>} />
      <Route path="/privacy" element={<PublicLayout><Privacy /></PublicLayout>} />
      <Route path="/terms" element={<PublicLayout><Terms /></PublicLayout>} />
      <Route path="/bookmarks" element={<PublicLayout><Bookmarks /></PublicLayout>} />
      <Route path="/subscribe/confirm" element={<PublicLayout><SubscribeConfirm /></PublicLayout>} />
      <Route path="/unsubscribe" element={<PublicLayout><Unsubscribe /></PublicLayout>} />
      <Route path="/preferences" element={<PublicLayout><Preferences /></PublicLayout>} />

      {/* Admin */}
      <Route path="/admin/login" element={<AdminLogin />} />
      <Route path="/admin" element={admin(<AdminDashboard />)} />
      <Route path="/admin/categories" element={admin(<AdminCategories />)} />
      <Route path="/admin/programs" element={admin(<AdminPrograms />)} />
      <Route path="/admin/subjects" element={admin(<AdminSubjects />)} />
      <Route path="/admin/units" element={admin(<AdminUnits />)} />
      <Route path="/admin/topics" element={admin(<AdminTopics />)} />
      <Route path="/admin/subtopics" element={admin(<AdminSubtopics />)} />
      <Route path="/admin/lessons" element={admin(<AdminLessons />)} />
      <Route path="/admin/lessons/:id" element={admin(<AdminLessonEditor />)} />
      <Route path="/admin/quizzes" element={admin(<AdminQuizzes />)} />
      <Route path="/admin/youtube" element={admin(<AdminYouTube />)} />
      <Route path="/admin/media" element={admin(<AdminMedia />)} />
      <Route path="/admin/subscribers" element={admin(<AdminSubscribers />)} />
      <Route path="/admin/enquiries" element={admin(<AdminEnquiries />)} />
      <Route path="/admin/founder" element={admin(<AdminFounder />)} />
      <Route path="/admin/settings" element={admin(<AdminSettings />)} />
      <Route path="/admin/chatbot" element={admin(<AdminChatbot />)} />
      <Route path="/admin/content-gaps" element={admin(<AdminContentGaps />)} />
      <Route path="/admin/notifications" element={admin(<AdminNotifications />)} />
      <Route path="/admin/users" element={admin(<AdminUsers />)} />
      <Route path="/admin/audit-logs" element={admin(<AdminAuditLogs />)} />
      <Route path="/admin/testimonials" element={admin(<AdminTestimonials />)} />
      <Route path="/admin/analytics" element={admin(<AdminAnalytics />)} />
      <Route path="/admin/data-tools" element={admin(<AdminDataTools />)} />
      <Route path="/admin/formula-sheet" element={admin(<AdminFormulaSheet />)} />
      <Route path="/admin/question-bank" element={admin(<AdminQuestionBank />)} />
      <Route path="/admin/permissions" element={admin(<AdminPermissions />)} />

      <Route path="*" element={<PublicLayout><NotFound /></PublicLayout>} />
    </Routes>
  );
}
