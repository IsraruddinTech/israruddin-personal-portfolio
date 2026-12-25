import test from 'node:test';
import assert from 'node:assert/strict';
import { executeTerminalCommand } from './terminalEngine';

test('whoami returns forensic subject profile identity', () => {
  const result = executeTerminalCommand('whoami', 't1');
  assert.equal(result.action, 'append');
  assert.ok(
    result.lines.some((line) => line.text === 'Information Systems Student & Web Developer')
  );
  assert.ok(result.lines.some((line) => line.text.includes('ISR-001')));
});

test('objective, status, and cases return investigation logs copy', () => {
  const obj = executeTerminalCommand('objective', 't2');
  assert.ok(obj.lines.some((l) => l.text === 'Build meaningful digital experiences.'));

  const status = executeTerminalCommand('status', 't3');
  assert.ok(status.lines.some((l) => l.text === 'ALWAYS LEARNING. ALWAYS BUILDING.'));

  const cases = executeTerminalCommand('cases', 't4');
  const casesText = cases.lines.map((l) => l.text).join('\n');
  assert.ok(casesText.includes('CASE 001 · CodePath'));
  assert.ok(casesText.includes('CASE 004 · CIGAP'));
});

test('places lists SMK Letris, UIN Jakarta, Apotek Parakan, and PT Digital Hasanah Indonesia Alamanda Tower', () => {
  const res = executeTerminalCommand('places', 't5');
  const joined = res.lines.map((l) => l.text).join('\n');
  assert.ok(joined.includes('SMK Letris Indonesia 2'));
  assert.ok(joined.includes('UIN Syarif Hidayatullah Jakarta'));
  assert.ok(joined.includes('Apotek Parakan'));
  assert.ok(joined.includes('PT Digital Hasanah Indonesia'));
  assert.ok(joined.includes('Alamanda Tower'));
  assert.equal(joined.toLowerCase().includes('cisauk'), false);
});

test('clear clears output and rejects arbitrary shell commands safely', () => {
  assert.equal(executeTerminalCommand('clear', 't6').action, 'clear');
  const unsafe = executeTerminalCommand('rm -rf / && eval(1)', 't7');
  assert.equal(unsafe.lines[1].kind, 'error');
});
