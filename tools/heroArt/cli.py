import argparse
from pathlib import Path

from constants import ICON_FORM
from contact import contact
from draw import draw
from icons import contact_icons, draw_icons, icon_prompt, load_icon_sheet, missing, pack_icons
from models import load_design, load_sheet
from pack import pack
from prompts import prompt_for
from scaffold import new_sheet
from services import accept, drafts


def run_icons(args: argparse.Namespace) -> None:
    if args.action == "prompt":
        print("\n\n".join(icon_prompt(args.hero, load_icon_sheet(args.hero, name)) for name in args.sheets))
    if args.action == "draw":
        draw_icons(args.hero, args.sheets, args.times)
    if args.action == "accept":
        print("\n".join(str(accept(args.hero, ICON_FORM, name, args.draft)) for name in args.sheets))
    if args.action == "missing":
        print("\n".join(missing(args.hero)))
    if args.action == "pack":
        pack_icons(args.hero)
    if args.action == "contact":
        print(contact_icons(args.hero))


def main() -> None:
    parser = argparse.ArgumentParser(description="Draw, cut and pack the frame by frame hero sheets")
    commands = parser.add_subparsers(dest="command", required=True)

    draw_cmd = commands.add_parser("draw", help="draw sheets with Codex into raw/")
    draw_cmd.add_argument("hero")
    draw_cmd.add_argument("form")
    draw_cmd.add_argument("sheets", nargs="+")
    draw_cmd.add_argument("--times", type=int, default=1, help="drafts of each sheet")

    new_cmd = commands.add_parser("new", help="write a new sheet file to fill in")
    new_cmd.add_argument("hero")
    new_cmd.add_argument("form")
    new_cmd.add_argument("sheet")
    new_cmd.add_argument("frames", nargs="*", help="the 8 frame names in reading order")

    prompt_cmd = commands.add_parser("prompt", help="print the prompt of a sheet")
    prompt_cmd.add_argument("hero")
    prompt_cmd.add_argument("form")
    prompt_cmd.add_argument("sheet")

    drafts_cmd = commands.add_parser("drafts", help="list the raw drafts of a sheet")
    drafts_cmd.add_argument("hero")
    drafts_cmd.add_argument("form")
    drafts_cmd.add_argument("sheet")

    accept_cmd = commands.add_parser("accept", help="accept a draft (the newest by default) as the sheet")
    accept_cmd.add_argument("hero")
    accept_cmd.add_argument("form")
    accept_cmd.add_argument("sheet")
    accept_cmd.add_argument("draft", nargs="?", type=Path)

    pack_cmd = commands.add_parser("pack", help="cut every accepted sheet of a form into the game sheet")
    pack_cmd.add_argument("hero")
    pack_cmd.add_argument("form")

    contact_cmd = commands.add_parser("contact", help="write a contact sheet of a form at game size")
    contact_cmd.add_argument("hero")
    contact_cmd.add_argument("form")

    icons_cmd = commands.add_parser("icons", help="draw, accept and pack the technique icons of a hero")
    icons_cmd.add_argument("action", choices=["prompt", "draw", "accept", "missing", "pack", "contact"])
    icons_cmd.add_argument("hero")
    icons_cmd.add_argument("sheets", nargs="*", help="icon sheet names from heroes/<hero>/icons.json")
    icons_cmd.add_argument("--times", type=int, default=1)
    icons_cmd.add_argument("--draft", type=Path, help="the draft to accept, the newest by default")

    args = parser.parse_args()
    if args.command == "icons":
        run_icons(args)
    if args.command == "draw":
        draw(args.hero, args.form, args.sheets, args.times)
    if args.command == "new":
        print(new_sheet(args.hero, args.form, args.sheet, args.frames))
    if args.command == "prompt":
        print(prompt_for(load_design(args.hero, args.form), load_sheet(args.hero, args.form, args.sheet)))
    if args.command == "drafts":
        print("\n".join(str(p) for p in drafts(args.hero, args.form, args.sheet)))
    if args.command == "accept":
        print(accept(args.hero, args.form, args.sheet, args.draft))
    if args.command == "pack":
        pack(args.hero, args.form)
    if args.command == "contact":
        print(contact(args.hero, args.form))


if __name__ == "__main__":
    main()
