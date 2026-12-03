import { describe, expect, it } from 'vitest';
import {
  advanceToNextStage,
  canAccessStage,
  LOCAL_DEFAULT_CONTROL,
  REALTIME_DEFAULT_CONTROL,
  resetSessionControl,
  sanitizeControlState,
  toggleStageLock,
  unlockAllStages
} from './controlLogic';

describe('Realtime Admin-Unlock Control Logic', () => {
  it('mặc định Local mở cả 6 phần, còn mặc định Realtime chỉ mở Phần I', () => {
    expect(LOCAL_DEFAULT_CONTROL.unlockedStages).toEqual([1, 2, 3, 4, 5, 6]);
    expect(REALTIME_DEFAULT_CONTROL.unlockedStages).toEqual([1]);
    expect(REALTIME_DEFAULT_CONTROL.currentLiveStage).toBe(1);
    expect(REALTIME_DEFAULT_CONTROL.autoFollow).toBe(true);
    expect(REALTIME_DEFAULT_CONTROL.arenaOpen).toBe(false);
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

  it('unlockAllStages mở đủ 6 phần và resetSessionControl đưa về chỉ mở Phần I', () => {
    const allOpen = unlockAllStages(REALTIME_DEFAULT_CONTROL);
    expect(allOpen.unlockedStages).toEqual([1, 2, 3, 4, 5, 6]);

    const reset = resetSessionControl();
    expect(reset.unlockedStages).toEqual([1]);
    expect(reset.currentLiveStage).toBe(1);
    expect(reset.arenaOpen).toBe(false);
    expect(reset.arenaEndsAt).toBeNull();
  });

  it('sanitizeControlState làm sạch dữ liệu lỗi từ mạng và giữ invariant an toàn', () => {
    const cleaned = sanitizeControlState(
      { unlockedStages: [4, 2, 99, 2], currentLiveStage: 6, autoFollow: 'yes' },
      REALTIME_DEFAULT_CONTROL
    );
    expect(cleaned.unlockedStages).toEqual([2, 4]);
    expect(cleaned.currentLiveStage).toBe(4);
    expect(cleaned.autoFollow).toBe(true);
  });
});
