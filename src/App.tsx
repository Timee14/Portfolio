import { TechGridBackground } from './components/hud';
import { DesignSystemLab } from './components/DesignSystemLab';

export function App() {
  return (
    <div className="relative min-h-screen bg-void text-ink-primary">
      <TechGridBackground />
      <DesignSystemLab />
    </div>
  );
}

export default App;
