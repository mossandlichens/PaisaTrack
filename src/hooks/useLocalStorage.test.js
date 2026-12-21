import { act, renderHook } from '@testing-library/react';
import { useLocalStorage } from './useLocalStorage';

beforeEach(() => localStorage.clear());

describe('useLocalStorage', () => {
  it('returns the initial value when empty and saves changes', () => {
    const { result } = renderHook(() => useLocalStorage('k', [1]));
    expect(result.current[0]).toEqual([1]);
    act(() => result.current[1]([1, 2]));
    expect(JSON.parse(localStorage.getItem('k'))).toEqual([1, 2]);
  });

  it('reads stored values and survives invalid JSON', () => {
    localStorage.setItem('a', JSON.stringify({ x: 1 }));
    localStorage.setItem('b', '{not json');
    expect(renderHook(() => useLocalStorage('a', null)).result.current[0]).toEqual({ x: 1 });
    expect(renderHook(() => useLocalStorage('b', 'fallback')).result.current[0]).toBe('fallback');
  });
});
