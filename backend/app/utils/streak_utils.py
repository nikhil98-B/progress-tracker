"""
Pure calculation helpers for streaks, heatmap levels, and analytics.
Kept separate from routes so the logic is easy to test/reason about.
"""
from datetime import date, timedelta


def calculate_streaks(active_dates: set[str]) -> tuple[int, int]:
    """
    active_dates: set of 'YYYY-MM-DD' strings where the user completed
    at least one task.
    Returns (current_streak, longest_streak).
    """
    if not active_dates:
        return 0, 0

    sorted_dates = sorted(date.fromisoformat(d) for d in active_dates)

    longest = 1
    run = 1
    for i in range(1, len(sorted_dates)):
        if (sorted_dates[i] - sorted_dates[i - 1]).days == 1:
            run += 1
        else:
            longest = max(longest, run)
            run = 1
    longest = max(longest, run)

    # current streak: count backwards from today (or yesterday, so missing
    # "today" doesn't zero out the streak before the day is over)
    today = date.today()
    date_set = set(sorted_dates)
    current = 0
    cursor = today
    if today not in date_set:
        cursor = today - timedelta(days=1)
    while cursor in date_set:
        current += 1
        cursor -= timedelta(days=1)

    return current, longest


def level_for_ratio(ratio: float) -> int:
    """Maps a completion ratio (0-1) to a 0-4 heatmap intensity level."""
    if ratio <= 0:
        return 0
    if ratio < 0.25:
        return 1
    if ratio < 0.5:
        return 2
    if ratio < 0.75:
        return 3
    return 4
