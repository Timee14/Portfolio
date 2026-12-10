import assert from 'node:assert/strict';
import test, { describe } from 'node:test';
import { PORTFOLIO_DATA } from '../src/data/portfolioData.js';
import {
  SPIDER_THEMES,
  getInitialProMode,
  getInitialSoundEnabled,
  getInitialTheme,
} from '../src/hooks/useSpiderPreferences.js';
import {
  ALLOWED_TERMINAL_COMMANDS,
  executeSpiderTerminalCommand,
} from '../src/utils/terminalEngine.js';

describe('Phase 10 — Interactive Terminal, Multiverse Themes & Sound Defaults', () => {
  test('supports all 11 predefined safe terminal commands and rejects arbitrary commands', () => {
    assert.equal(ALLOWED_TERMINAL_COMMANDS.length, 11);

    const help = executeSpiderTerminalCommand('help', PORTFOLIO_DATA);
    assert.equal(help.handled, true);
    assert.ok(help.outputLines.some((l) => l.includes('whoami')));

    const whoami = executeSpiderTerminalCommand('whoami', PORTFOLIO_DATA);
    assert.equal(whoami.handled, true);
    assert.ok(whoami.outputLines.some((l) => l.includes('Shreyansh Gupta')));

    const skills = executeSpiderTerminalCommand('skills', PORTFOLIO_DATA);
    assert.ok(skills.outputLines.some((l) => l.includes('Redis')));

    const projects = executeSpiderTerminalCommand('projects', PORTFOLIO_DATA);
    assert.ok(projects.outputLines.some((l) => l.includes('Enterprise RAG Knowledge Platform')));

    const experience = executeSpiderTerminalCommand('experience', PORTFOLIO_DATA);
    assert.ok(experience.outputLines.some((l) => l.includes('Stealth Startup')));

    const education = executeSpiderTerminalCommand('education', PORTFOLIO_DATA);
    assert.ok(education.outputLines.some((l) => l.includes('JSS Academy')));

    const resume = executeSpiderTerminalCommand('resume', PORTFOLIO_DATA);
    assert.equal(resume.action, 'open-resume');

    const github = executeSpiderTerminalCommand('github', PORTFOLIO_DATA);
    assert.equal(github.externalUrl, 'https://github.com/Timee14');

    const arcade = executeSpiderTerminalCommand('arcade', PORTFOLIO_DATA);
    assert.equal(arcade.action, 'scroll-arcade');

    const contact = executeSpiderTerminalCommand('contact', PORTFOLIO_DATA);
    assert.equal(contact.action, 'scroll-contact');

    const clear = executeSpiderTerminalCommand('clear', PORTFOLIO_DATA);
    assert.equal(clear.clear, true);

    // Arbitrary / system injection commands must be blocked cleanly
    const arbitrary = executeSpiderTerminalCommand('cat /etc/passwd; rm -rf /', PORTFOLIO_DATA);
    assert.equal(arbitrary.handled, false);
    assert.match(arbitrary.outputLines[0], /not allowed or unrecognized/i);
  });

  test('defines all 4 Multiverse themes and keeps Sound Effects disabled by default', () => {
    const ids = SPIDER_THEMES.map((t) => t.id);
    assert.deepEqual(ids, ['classic', 'stark', 'symbiote', 'spiderverse']);
    assert.equal(getInitialTheme(), 'classic');
    assert.equal(getInitialProMode(), false);
    assert.equal(getInitialSoundEnabled(), false);
  });
});
