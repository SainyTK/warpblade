from dataclasses import dataclass
from typing import Literal

Pivot = Literal["center", "floor", "left"]


@dataclass(frozen=True)
class Book:
    name: str
    pivot: Pivot
    subject: str
    first: str
    second: str
    third: str
    fourth: str

    @property
    def steps(self) -> tuple[str, str, str, str]:
        return (self.first, self.second, self.third, self.fourth)


@dataclass(frozen=True)
class Sheet:
    name: str
    top: Book
    bottom: Book

    @property
    def books(self) -> tuple[Book, Book]:
        return (self.top, self.bottom)
