from collections import OrderedDict
from threading import Lock
from time import monotonic


class TTLCache:
    """Bounded result cache with one loader per dataset, even under concurrent requests."""

    def __init__(self, capacity=32, clock=monotonic):
        self.capacity = capacity
        self.clock = clock
        self.entries = OrderedDict()
        self.guard = Lock()
        self.locks = tuple(Lock() for _ in range(32))

    def get(self, key, ttl, loader, *, refresh=False):
        with self.locks[hash(key) % len(self.locks)]:
            now = self.clock()
            with self.guard:
                entry = self.entries.get(key)
                if entry and now - entry[0] < (20 if refresh else ttl):
                    self.entries.move_to_end(key)
                    return entry[1]
            result = loader()
            with self.guard:
                self.entries[key] = (self.clock(), result)
                self.entries.move_to_end(key)
                if len(self.entries) > self.capacity:
                    self.entries.popitem(last=False)
            return result
