import { describe, expect, it } from 'vitest';
import {
  advanceToNextStage,
  canAccessStage,
  evaluateArenaAnswer,
  LOCAL_DEFAULT_CONTROL,
  REALTIME_DEFAULT_CONTROL,
  resetSessionControl,
  sanitizeControlState,
  sortArenaLeaderboard,
  toggleStageLock,
  unlockAllStages
} from './controlLogic';
import type { ArenaSubmission } from '../engine/types';

describe('Realtime Admin-Unlock Control Logic', () => {
  it('mặc định Local mở cả 6 phần, còn mặc định Realtime chỉ mở Phần I và ẩn đáp án', () => {
    expect(LOCAL_DEFAULT_CONTROL.unlockedStages).toEqual([1, 2, 3, 4, 5, 6]);
    expect(LOCAL_DEFAULT_CONTROL.arenaRevealed).toBe(false);
    expect(LOCAL_DEFAULT_CONTROL.arenaMode).toBe('pair_b');

    expect(REALTIME_DEFAULT_CONTROL.unlockedStages).toEqual([1]);
    expect(REALTIME_DEFAULT_CONTROL.currentLiveStage).toBe(1);
    expect(REALTIME_DEFAULT_CONTROL.autoFollow).toBe(true);
    expect(REALTIME_DEFAULT_CONTROL.arenaOpen).toBe(false);
    expect(REALTIME_DEFAULT_CONTROL.arenaRevealed).toBe(false);
    expect(REALTIME_DEFAULT_CONTROL.arenaMode).toBe('pair_b');
  });

  it('chặn khán giả vào phần chưa mở nhưng luôn cho phép Admin truy cập mọi phần', () => {
    expect(canAccessStage(1, REALTIME_DEFAULT_CONTROL, false)).toBe(true);
    expect(canAccessStage(2, REALTIME_DEFAULT_CONTROL, false)).toBe(false);
    expect(canAccessStage(5, REALTIME_DEFAULT_CONTROL, false)).toBe(false);
    expect(canAccessStage(5, REALTIME_DEFAULT_CONTROL, true)).toBe(true);
  });

  it('advanceToNextStage mở lần lượt Phần II..VI và tự cập nhật currentLiveStage', () => {
    let state = REALTIME_DEFAULT_CONTROL;
    state = advanceToNextStage(state);
    expect(state.unlockedStages).toEqual([1, 2]);
    expect(state.currentLiveStage).toBe(2);

    state = advanceToNextStage(state);
    expect(state.unlockedStages).toEqual([1, 2, 3]);
    expect(state.currentLiveStage).toBe(3);

    state = advanceToNextStage(advanceToNextStage(advanceToNextStage(state)));
    expect(state.unlockedStages).toEqual([1, 2, 3, 4, 5, 6]);
    expect(state.currentLiveStage).toBe(6);

    const stayedAtEnd = advanceToNextStage(state);
    expect(stayedAtEnd.currentLiveStage).toBe(6);
  });

  it('không cho khóa phần duy nhất còn lại và tự dời currentLiveStage nếu khóa phần đang chiếu', () => {
    const onlyOne = toggleStageLock(REALTIME_DEFAULT_CONTROL, 1);
    expect(onlyOne.unlockedStages).toEqual([1]);

    const openedTwo = { ...REALTIME_DEFAULT_CONTROL, unlockedStages: [1, 2] as const, currentLiveStage: 2 as const };
    const lockedTwo = toggleStageLock({ ...openedTwo, unlockedStages: [...openedTwo.unlockedStages] }, 2);
    expect(lockedTwo.unlockedStages).toEqual([1]);
    expect(lockedTwo.currentLiveStage).toBe(1);
  });

  it('unlockAllStages mở đủ 6 phần và resetSessionControl đưa về trạng thái sạch ban đầu', () => {
    const allOpen = unlockAllStages(REALTIME_DEFAULT_CONTROL);
    expect(allOpen.unlockedStages).toEqual([1, 2, 3, 4, 5, 6]);

    const reset = resetSessionControl();
    expect(reset.unlockedStages).toEqual([1]);
    expect(reset.currentLiveStage).toBe(1);
    expect(reset.arenaOpen).toBe(false);
    expect(reset.arenaEndsAt).toBeNull();
    expect(reset.arenaRevealed).toBe(false);
    expect(reset.arenaMode).toBe('pair_b');
  });

  it('sanitizeControlState làm sạch dữ liệu lỗi từ mạng và giữ invariant an toàn', () => {
    const cleaned = sanitizeControlState(
      {
        unlockedStages: [4, 2, 99, 2],
        currentLiveStage: 6,
        autoFollow: 'yes',
        arenaRevealed: true,
        arenaMode: 'invalid_mode'
      },
      REALTIME_DEFAULT_CONTROL
    );
    expect(cleaned.unlockedStages).toEqual([2, 4]);
    expect(cleaned.currentLiveStage).toBe(4);
    expect(cleaned.autoFollow).toBe(true);
    expect(cleaned.arenaRevealed).toBe(true);
    expect(cleaned.arenaMode).toBe('pair_b');
  });

  it('evaluateArenaAnswer chấm chính xác cả 3 chế độ câu hỏi Phần V', () => {
    expect(evaluateArenaAnswer('pair_b', ['D1', 'D3']).passed).toBe(true);
    expect(evaluateArenaAnswer('pair_b', ['D5', 'D7'])).toMatchObject({
      passed: false,
      kind: 'danger'
    });

    expect(evaluateArenaAnswer('pair_c', ['D2', 'D3']).passed).toBe(true);
    expect(evaluateArenaAnswer('pair_c', ['D1', 'D3']).passed).toBe(false);

    expect(evaluateArenaAnswer('min_4', ['D1', 'D2', 'D3', 'D5']).passed).toBe(true);
    expect(evaluateArenaAnswer('min_4', ['D1', 'D2', 'D3', 'D6']).passed).toBe(true);
    expect(evaluateArenaAnswer('min_4', ['D0', 'D1', 'D2', 'D3', 'D4'])).toMatchObject({
      passed: false,
      kind: 'warn'
    });
  });

  it('sortArenaLeaderboard ưu tiên đáp án đúng trước rồi mới đến nộp nhanh nhất', () => {
    const sample: ArenaSubmission[] = [
      { id: '100-a', studentName: 'An (Sai nhanh)', challengeTitle: 'Tìm cặp B', elapsedSeconds: 8, passed: false, note: 'D5, D7', createdAt: '09:01' },
      { id: '100-b', studentName: 'Bình (Đúng 45s)', challengeTitle: 'Tìm cặp B', elapsedSeconds: 45, passed: true, note: 'D1, D3', createdAt: '09:02' },
      { id: '100-c', studentName: 'Chi (Đúng 12s)', challengeTitle: 'Tìm cặp B', elapsedSeconds: 12, passed: true, note: 'D1, D3', createdAt: '09:01' },
      { id: '100-d', studentName: 'Dũng (Đúng 25s)', challengeTitle: 'Tìm cặp B', elapsedSeconds: 25, passed: true, note: 'D1, D3', createdAt: '09:01' }
    ];
    const ranked = sortArenaLeaderboard(sample);
    expect(ranked.map((r) => [r.submission.studentName, r.rank])).toEqual([
      ['Chi (Đúng 12s)', 1],
      ['Dũng (Đúng 25s)', 2],
      ['Bình (Đúng 45s)', 3],
      ['An (Sai nhanh)', null]
    ]);
  });
});
