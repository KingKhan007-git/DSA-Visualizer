import { useState } from 'react';
import { VaultProvider, useVault } from './store/vaultStore';
import { VaultLayout } from './layouts/VaultLayout';
import type { NavSection } from './types/dsa';
import { DashboardPage } from './pages/DashboardPage';
import { RoadmapPage } from './pages/RoadmapPage';
import { PatternsPage } from './pages/PatternsPage';
import { ProblemsPage } from './pages/ProblemsPage';
import { PlaygroundPage } from './pages/PlaygroundPage';
import { RevisionCenterPage } from './pages/RevisionCenterPage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { NotesPage } from './pages/NotesPage';
import { CyclicSortModulePage } from './pages/CyclicSortModulePage';
import { VisualizerWorkspace } from './components/VisualizerWorkspace';

function VaultAppShell() {
  const { problems } = useVault();
  const [activeSection, setActiveSection] = useState<NavSection>('dashboard');
  const [searchQuery, setSearchQuery] = useState('');

  // Active sub-views
  const [activeProblemState, setActiveProblemState] = useState<{
    problemId: string;
    mode: 'learning' | 'recall';
    blind: boolean;
  } | null>(null);
  const [selectedTopicId, setSelectedTopicId] = useState<string | null>(null);
  const [selectedPatternId, setSelectedPatternId] = useState<string | null>(null);

  const handleNavigate = (section: NavSection) => {
    setActiveProblemState(null);
    if (section !== 'roadmap') setSelectedTopicId(null);
    setActiveSection(section);
  };

  const handleOpenProblem = (
    problemId: string,
    mode: 'learning' | 'recall' = 'learning',
    blind = false
  ) => {
    setActiveProblemState({ problemId, mode, blind });
  };

  const handleOpenTopic = (topicId: string) => {
    setActiveProblemState(null);
    setSelectedTopicId(topicId);
    setActiveSection('roadmap');
  };

  const handleOpenPattern = (patternId: string) => {
    setActiveProblemState(null);
    setSelectedPatternId(patternId);
    setActiveSection('patterns');
  };

  const activeProblem = activeProblemState
    ? problems.find((p) => p.id === activeProblemState.problemId) ?? null
    : null;

  return (
    <VaultLayout
      activeSection={activeSection}
      onNavigate={handleNavigate}
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      onOpenProblem={(id) => handleOpenProblem(id, 'learning', false)}
      onOpenTopic={handleOpenTopic}
      onOpenPattern={handleOpenPattern}
    >
      {activeProblem && activeProblemState ? (
        <VisualizerWorkspace
          key={`${activeProblem.id}-${activeProblemState.mode}-${activeProblemState.blind}`}
          problem={activeProblem}
          initialMode={activeProblemState.mode}
          blindMode={activeProblemState.blind}
          onBack={() => setActiveProblemState(null)}
        />
      ) : activeSection === 'dashboard' ? (
        <DashboardPage
          onNavigate={handleNavigate}
          onOpenProblem={(id, mode) => handleOpenProblem(id, mode, false)}
          onOpenTopic={handleOpenTopic}
        />
      ) : activeSection === 'roadmap' ? (
        <RoadmapPage
          selectedTopicId={selectedTopicId}
          onSelectTopic={setSelectedTopicId}
          onOpenProblem={(id, mode) => handleOpenProblem(id, mode, false)}
          onNavigate={handleNavigate}
        />
      ) : activeSection === 'cyclic-sort' ? (
        <CyclicSortModulePage
          onOpenProblemWorkspace={(id, mode) => handleOpenProblem(id, mode, false)}
        />
      ) : activeSection === 'patterns' ? (
        <PatternsPage
          selectedPatternId={selectedPatternId}
          onSelectPattern={setSelectedPatternId}
          onOpenProblem={(id, mode) => handleOpenProblem(id, mode, false)}
        />
      ) : activeSection === 'problems' ? (
        <ProblemsPage
          searchQuery={searchQuery}
          onOpenProblem={(id, mode) => handleOpenProblem(id, mode, false)}
        />
      ) : activeSection === 'playground' ? (
        <PlaygroundPage />
      ) : activeSection === 'revision' ? (
        <RevisionCenterPage
          onOpenProblem={(id, mode, blind) => handleOpenProblem(id, mode, blind)}
        />
      ) : activeSection === 'analytics' ? (
        <AnalyticsPage />
      ) : (
        <NotesPage />
      )}
    </VaultLayout>
  );
}

export default function App() {
  return (
    <VaultProvider>
      <VaultAppShell />
    </VaultProvider>
  );
}
