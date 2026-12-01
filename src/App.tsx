import { useRoute } from './router';
import { Layout } from './components/Layout';
import { Dashboard } from './pages/Dashboard';
import { GrammarPage } from './pages/Grammar';
import { VocabularyPage } from './pages/Vocabulary';
import { FillPage, FindErrorPage, MorePage, QcmPage, ReadingPage, SynonymsPage, TrainPage } from './pages/Modules';
import { TopicsPage, MethodsPage } from './pages/Topics';
import { ExamPage } from './pages/Exam';
import { SessionPage } from './pages/Session';
import { ErrorLogPage } from './pages/ErrorLog';
import { ProgressPage } from './pages/Progress';
import { AboutPage } from './pages/About';
import { Empty } from './components/ui';
import { href } from './router';

function Page() {
  const route = useRoute();
  switch (route.path[0] ?? '') {
    case '':
      return <Dashboard />;
    case 'train':
      return <TrainPage />;
    case 'more':
      return <MorePage />;
    case 'grammar':
      return <GrammarPage />;
    case 'vocabulary':
      return <VocabularyPage />;
    case 'qcm':
      return <QcmPage />;
    case 'fill':
      return <FillPage />;
    case 'find-the-error':
      return <FindErrorPage />;
    case 'synonyms':
      return <SynonymsPage />;
    case 'reading':
      return <ReadingPage />;
    case 'topics':
      return <TopicsPage />;
    case 'methods':
      return <MethodsPage />;
    case 'exam':
      return <ExamPage />;
    case 'session':
      return <SessionPage />;
    case 'errors':
      return <ErrorLogPage />;
    case 'progress':
      return <ProgressPage />;
    case 'about':
      return <AboutPage />;
    default:
      return (
        <div className="page page--narrow">
          <Empty title="Page introuvable">
            <a className="btn" href={href('/')}>
              Retour au tableau de bord
            </a>
          </Empty>
        </div>
      );
  }
}

export function App() {
  return (
    <Layout>
      <Page />
    </Layout>
  );
}
