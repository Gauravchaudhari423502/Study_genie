import * as React from 'react';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { Dashboard } from './components/Dashboard';
import { UploadPage } from './components/UploadPage';
import { SyllabusPage } from './components/SyllabusPage';
import { FlashcardView } from './components/FlashcardView';
import { QuizView } from './components/QuizView';
import { AITutor } from './components/AITutor';
import { LoginPage } from './components/LoginPage';
import { CourseSelectionPage } from './components/CourseSelectionPage';
import { ExplorePage } from './components/ExplorePage';
import { Footer } from './components/Footer';
import { ProfilePage } from './components/ProfilePage';
import { SettingsPage } from './components/SettingsPage';
import { CommunityPage } from './components/CommunityPage';
import { UpgradeModal } from './components/UpgradeModal';
import type { StudySet, QuizQuestion, Notification, UserProfile, UploadHistoryItem, Level } from './types';
import { useStudyData } from './hooks/useStudyData';

export type Page = 'dashboard' | 'upload' | 'syllabus' | 'flashcards' | 'quiz' | 'tutor' | 'explore' | 'profile' | 'settings' | 'community';
export type Theme = 'light' | 'dark';

const App: React.FunctionComponent = () => {
  const [isLoggedIn, setIsLoggedIn] = React.useState(false);
  const [hasCompletedOnboarding, setHasCompletedOnboarding] = React.useState(false);
  const [currentPage, setCurrentPage] = React.useState<Page>('dashboard');
  const { 
    syllabus, 
    dashboardData, 
    userProfile, 
    allCourses, 
    uploadHistory, 
    communityChallenge,
    addStudySet, 
    toggleGoal, 
    addSubjects, 
    resetData, 
    incrementReviewedFlashcards, 
    recordQuizCompletion, 
    updateUserName,
    updateUserLevel,
    addUploadToHistory,
    generateAndFetchCommunityChallenge,
    recordCommunityQuizCompletion,
    completeCommunityFlashcards,
  } = useStudyData();
  const [activeStudySet, setActiveStudySet] = React.useState<StudySet | null>(null);
  
  const [notifications, setNotifications] = React.useState<Notification[]>([]);
  const [theme, setTheme] = React.useState<Theme>('light');
  const [isUpgradeModalOpen, setIsUpgradeModalOpen] = React.useState(false);

  React.useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  const addNotification = React.useCallback((text: string) => {
    const newNotification: Notification = {
      id: `notif-${Date.now()}`,
      text,
      read: false,
      timestamp: new Date().toISOString(),
    };
    setNotifications(prev => [newNotification, ...prev].slice(0, 10)); // Keep last 10
  }, []);

  const markAllNotificationsAsRead = React.useCallback(() => {
      setNotifications(prev => prev.map(n => ({...n, read: true})));
  }, []);

  const handleLogin = React.useCallback(() => {
    setIsLoggedIn(true);
    setCurrentPage('dashboard');
  }, []);

  const handleLogout = React.useCallback(() => {
    setIsLoggedIn(false);
    setHasCompletedOnboarding(false);
    setNotifications([]);
    resetData();
  }, [resetData]);
  
  const handleOnboardingComplete = React.useCallback((selectedSubjects: string[], level: Level) => {
    addSubjects(selectedSubjects);
    updateUserLevel(level);
    setHasCompletedOnboarding(true);
    setCurrentPage('dashboard');
  }, [addSubjects, updateUserLevel]);

  const handleNavigation = React.useCallback((page: Page) => {
    if (page === 'community') {
        generateAndFetchCommunityChallenge(userProfile.degree);
    }
    setCurrentPage(page);
  }, [generateAndFetchCommunityChallenge, userProfile.degree]);

  const handleUploadComplete = React.useCallback((newSet: StudySet, fileName: string, summary: string) => {
      addStudySet(newSet);
      addUploadToHistory({ fileName, summary, timestamp: new Date().toISOString() });
      addNotification(`New study set for "${fileName}" created!`);
      handleNavigation('upload');
  }, [addStudySet, addUploadToHistory, addNotification, handleNavigation]);
  
  const handleAddSubject = React.useCallback((subjectName: string) => {
      addSubjects([subjectName]);
  }, [addSubjects]);

  const handleStudySetSelect = React.useCallback((studySet: StudySet, mode: 'flashcards' | 'quiz') => {
    setActiveStudySet(studySet);
    setCurrentPage(mode);
  }, []);
  
  const handleBackFromFlashcards = React.useCallback((reviewedCount: number) => {
    incrementReviewedFlashcards(reviewedCount);
    setCurrentPage('syllabus');
  }, [incrementReviewedFlashcards]);

  const handleQuizComplete = React.useCallback((incorrectQuestions: QuizQuestion[]) => {
      if (activeStudySet) {
        const totalQuestions = activeStudySet.quiz.length;
        if (totalQuestions > 0) {
            const correctAnswers = totalQuestions - incorrectQuestions.length;
            recordQuizCompletion(correctAnswers, totalQuestions);
        }
      }
      
      const reviewPrompt = `I just took a quiz on "${activeStudySet?.title}" and got the following questions wrong. Can you explain the concepts behind them in a simple way?\n\n` +
          incorrectQuestions.map((q, i) => `${i+1}. Question: ${q.question}\nCorrect Answer: ${q.correctAnswer}\n`).join('\n');
      
      setCurrentPage('tutor');
      // A little trick to pass an initial prompt to the tutor
      setTimeout(() => {
        const event = new CustomEvent('tutor-prompt', { detail: reviewPrompt });
        window.dispatchEvent(event);
      }, 100);
  }, [activeStudySet, recordQuizCompletion]);


  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return <Dashboard data={dashboardData} onToggleGoal={toggleGoal} onNavigate={handleNavigation} onAddSubject={handleAddSubject} syllabus={syllabus} />;
      case 'upload':
        return <UploadPage onUploadComplete={handleUploadComplete} history={uploadHistory} />;
      case 'syllabus':
        return <SyllabusPage syllabus={syllabus} onSelect={handleStudySetSelect} onNavigate={handleNavigation} />;
      case 'community':
        return <CommunityPage challenge={communityChallenge} onCompleteQuiz={recordCommunityQuizCompletion} onCompleteFlashcards={completeCommunityFlashcards} />;
      case 'explore':
        return <ExplorePage courses={allCourses} userSyllabus={syllabus} onAddSubject={handleAddSubject} onBack={() => setCurrentPage('dashboard')} />;
      case 'profile':
        return <ProfilePage userProfile={userProfile} onUpdateProfile={updateUserName} />;
      case 'settings':
        return <SettingsPage currentTheme={theme} onThemeChange={setTheme} onLogout={handleLogout} onNavigate={handleNavigation} />;
      case 'flashcards':
        return activeStudySet ? <FlashcardView studySet={activeStudySet} onBack={handleBackFromFlashcards} /> : null;
      case 'quiz':
        return activeStudySet ? <QuizView studySet={activeStudySet} onComplete={handleQuizComplete} onBack={() => setCurrentPage('syllabus')} /> : null;
      case 'tutor':
        return <AITutor userProfile={userProfile} />;
      default:
        return <Dashboard data={dashboardData} onToggleGoal={toggleGoal} onNavigate={handleNavigation} onAddSubject={handleAddSubject} syllabus={syllabus} />;
    }
  };

  if (!isLoggedIn) {
    return <LoginPage onLogin={handleLogin} />;
  }
  
  if (!hasCompletedOnboarding) {
    return <CourseSelectionPage onComplete={handleOnboardingComplete} />;
  }

  return (
    <div className={`flex h-screen bg-[var(--brand-background)] text-[var(--brand-text-dark)] ${theme}`}>
      <Sidebar onNavigate={handleNavigation} currentPage={currentPage} onUpgradeClick={() => setIsUpgradeModalOpen(true)} />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header 
          userProfile={userProfile} 
          notifications={notifications} 
          onNavigate={handleNavigation}
          onMarkAllRead={markAllNotificationsAsRead}
          onLogout={handleLogout} 
        />
        <main className="flex-1 overflow-x-hidden overflow-y-auto p-6 md:p-8 bg-[var(--brand-background)]">
          {renderPage()}
        </main>
        <Footer />
      </div>
      <UpgradeModal isOpen={isUpgradeModalOpen} onClose={() => setIsUpgradeModalOpen(false)} />
    </div>
  );
};

export default App;