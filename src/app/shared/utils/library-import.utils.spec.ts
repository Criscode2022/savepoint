import { describe, expect, it } from 'vitest';
import { parseLibraryImportJson } from './library-import.utils';

describe('parseLibraryImportJson', () => {
  it('reads an export file, whichever of its two shapes it has', () => {
    const games = [{ title: 'Celeste', status: 'completed', rating: 9.5, platform: 'PC' }];
    for (const file of [games, { exportedAt: '2026-01-01', games }]) {
      const result = parseLibraryImportJson(JSON.stringify(file));
      expect(result.errors).toEqual([]);
      expect(result.games).toHaveLength(1);
      expect(result.games[0]).toMatchObject({
        title: 'Celeste',
        status: 'completed',
        rating: 9.5,
        platformName: 'PC',
      });
    }
  });

  it('reads the spreadsheet column names and the status as the app shows it', () => {
    const row = { Title: ' Hades ', Status: 'Not started', 'Playtime (hours)': '12.5', Tags: 'roguelike; #Cozy' };
    expect(parseLibraryImportJson(JSON.stringify([row])).games[0]).toMatchObject({
      title: 'Hades',
      status: 'not_started',
      playtimeHours: 12.5,
      tags: ['roguelike', 'Cozy'],
    });
  });

  it('skips the rows it cannot use, says which, and keeps the rest', () => {
    const result = parseLibraryImportJson(JSON.stringify([{ title: 'Braid' }, 'text', { rating: 5 }]));
    expect(result.games.map((game) => game.title)).toEqual(['Braid']);
    expect(result.skipped).toBe(2);
    expect(result.errors).toEqual(['Row 2: not an object', 'Row 3: missing title']);
  });

  it('refuses a file that is not a list of games', () => {
    expect(parseLibraryImportJson('{oops').errors).toEqual(['File is not valid JSON.']);
    expect(parseLibraryImportJson('{"a":1}').errors).toHaveLength(1);
  });
});
