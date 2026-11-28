"""Regression tests for preserving the last good Telegram event snapshot."""
import unittest

from parse_telegram import _should_preserve_previous_snapshot


class TelegramSnapshotSafetyTests(unittest.TestCase):
    def test_preserve_when_every_source_fails(self):
        self.assertTrue(_should_preserve_previous_snapshot(0, 26, 0, 52))

    def test_preserve_when_too_few_sources_succeed(self):
        self.assertTrue(_should_preserve_previous_snapshot(8, 26, 14, 52))

    def test_preserve_when_parser_extracts_no_posts(self):
        self.assertTrue(_should_preserve_previous_snapshot(26, 26, 0, 52))

    def test_accept_normal_scrape(self):
        self.assertFalse(_should_preserve_previous_snapshot(26, 26, 120, 52))

    def test_allow_first_run_without_previous_events(self):
        self.assertFalse(_should_preserve_previous_snapshot(0, 26, 0, 0))

    def test_threshold_rounds_up(self):
        self.assertTrue(_should_preserve_previous_snapshot(10, 26, 20, 52))
        self.assertFalse(_should_preserve_previous_snapshot(11, 26, 20, 52))


if __name__ == "__main__":
    unittest.main()
