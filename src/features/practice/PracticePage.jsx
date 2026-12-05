// @ts-check

import usePractice from './usePractice.js';
import PracticeHub from './components/PracticeHub.jsx';
import PracticeSetup from './components/PracticeSetup.jsx';
import PracticeSaved from './components/PracticeSaved.jsx';
import PracticeResults from './components/PracticeResults.jsx';
import PracticeSession from './components/PracticeSession.jsx';

export default function PracticePage() {
  const practice = usePractice();

  if (practice.view === 'setup' && practice.topic) {
    return (
      <PracticeSetup
        topic={practice.topic}
        topicId={practice.topic.id}
        topicScore={practice.topicScore}
        level={practice.level}
        length={practice.length}
        loading={practice.session.loading}
        onLevel={practice.setLevel}
        onLength={practice.setLength}
        onBegin={practice.beginSession}
        onBack={practice.backToHub}
      />
    );
  }

  if (practice.view === 'saved') {
    return (
      <PracticeSaved
        savedQuestions={practice.savedQuestions}
        savedLoading={practice.savedLoading}
        loading={practice.session.loading}
        onStart={practice.startSavedSession}
        onRemove={practice.toggleSaved}
        onBack={practice.backToHub}
      />
    );
  }

  if (practice.view === 'results') {
    return (
      <PracticeResults
        answers={practice.answers}
        correctCount={practice.correctCount}
        onRetry={practice.beginSession}
        onBack={practice.backToHub}
      />
    );
  }

  if (practice.view === 'session' && practice.topic) {
    return (
      <PracticeSession
        topic={practice.topic}
        current={practice.current}
        index={practice.session.index}
        poolLength={practice.session.pool.length}
        selected={practice.session.selected}
        checked={practice.session.checked}
        currentSaved={practice.currentSaved}
        correctCount={practice.correctCount}
        answerCount={practice.answers.length}
        onSelect={practice.selectOption}
        onSubmit={practice.checkAnswer}
        onNext={practice.nextQuestion}
        onExit={practice.backToHub}
        onToggleSaved={practice.toggleSaved}
      />
    );
  }

  return (
    <PracticeHub
      filter={practice.filter}
      onFilter={practice.setFilter}
      stats={practice.stats}
      progress={practice.progress}
      topics={practice.visibleTopics}
      resetArmed={practice.resetArmed}
      onReset={practice.handleReset}
      onOpenSaved={practice.openSaved}
      onOpenTopic={practice.openTopic}
    />
  );
}
