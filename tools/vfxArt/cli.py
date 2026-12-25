import argparse
from pathlib import Path

from PIL import Image

from constants import SHEET_LIST, SHEETS, SHEETS_BY_NAME
from contact import contact
from generate import generate
from pack import pack
from prompts import sheet_prompt


def accept(name: str, raw: Path) -> None:
    SHEETS.mkdir(parents=True, exist_ok=True)
    Image.open(raw).convert("L").save(SHEETS / f"{name}.webp", quality=92, method=6)
    print(f"{name}: {raw.name} accepted")


def main() -> None:
    parser = argparse.ArgumentParser(description="Generate, accept and pack the painted effect flipbooks")
    parser.add_argument("command", choices=["prompt", "generate", "accept", "pack", "contact"])
    parser.add_argument("--sheets", nargs="*", default=[], help="only these sheets")
    parser.add_argument("--missing", action="store_true", help="only sheets not accepted yet")
    parser.add_argument("--raw", type=Path, help="the generated image to accept")
    parser.add_argument("--workers", type=int, default=3)
    parser.add_argument("--out", type=Path, default=Path("/tmp/vfx-contact.png"))
    args = parser.parse_args()

    chosen = [SHEETS_BY_NAME[name] for name in args.sheets] if args.sheets else list(SHEET_LIST)
    if args.missing:
        chosen = [sheet for sheet in chosen if not (SHEETS / f"{sheet.name}.webp").exists()]
    if args.command == "prompt":
        for sheet in chosen:
            print(sheet_prompt(sheet), end="\n\n")
    if args.command == "generate":
        generate(chosen, args.workers)
    if args.command == "accept":
        if not args.raw or len(chosen) != 1:
            parser.error("accept takes one --sheets name and --raw")
        accept(chosen[0].name, args.raw)
    if args.command in ("accept", "pack"):
        pack()
    if args.command == "contact":
        contact(args.out)


if __name__ == "__main__":
    main()
