# Simple tracker using plate text to avoid duplicate logs
import time


class Tracker:
    def __init__(self):
        self.logged_items = {}
        self.cooldown = 60

    def should_log(self, key):
        now = time.time()

        if not key:
            return False

        if key in self.logged_items and now - self.logged_items[key] < self.cooldown:
            return False

        self.logged_items[key] = now
        return True