"""Import the CSGT question bank and the three appendices of CV 2262."""

import argparse
import json
import re
from pathlib import Path

from PIL import Image
import pymupdf

ROOT = Path(__file__).resolve().parents[1]
QUESTION = re.compile(r"^Câu\s+(\d+)\s*[.:]\s*", re.IGNORECASE)
OPTION = re.compile(r"^([1-4])\s*[.)]\s*")
TABLE_ROW = re.compile(r"\s*\d+(?: +\d+)+\s*")
FIGURE_LABELS = re.compile(r"^1\s{4,}2$")
CHAPTER_CONTINUATIONS = {
    "GIAO THÔNG ĐƯỜNG BỘ",
    "NĂNG PHÒNG CHÁY, CHỮA CHÁY VÀ CỨU HỘ, CỨU NẠN",
    "TÌNH HUỐNG GIAO THÔNG",
}


def numbers_in_tables(text):
    return [
        [int(value) for value in line.split()]
        for line in text.splitlines()
        if TABLE_ROW.fullmatch(line)
    ]


def read_appendices(file):
    with pymupdf.open(file) as guide:
        moto, moto_critical = guide[3].get_text(sort=True).split("6. Nhóm", 1)
        three, three_critical = guide[4].get_text(sort=True).split("6. Nhóm", 1)
        sizes = (250, 20, 300, 30, 60)
        texts = (moto, moto_critical, three, three_critical, guide[5].get_text(sort=True))
        sets = []
        for size, content in zip(sizes, texts):
            ids = [number for row in numbers_in_tables(content) for number in row]
            if len(ids) != size or len(set(ids)) != size or any(not 1 <= i <= 600 for i in ids):
                raise ValueError(f"Invalid appendix: expected {size} unique IDs, got {len(ids)}")
            sets.append(ids)
    return dict(zip(("moto", "motoCritical", "three", "threeCritical", "critical"), sets))


def read_page(page):
    underlines = [
        path["rect"] for path in page.get_drawings()
        if path["rect"].height < 1.25 and path["rect"].width > 12
    ]
    lines = []
    labels = []
    for block in page.get_text("rawdict", flags=pymupdf.TEXTFLAGS_DICT & ~pymupdf.TEXT_PRESERVE_IMAGES)["blocks"]:
        for line in block["lines"]:
            characters = [char for span in line["spans"] for char in span["chars"]]
            raw = "".join(char["c"] for char in characters)
            content = raw.strip()
            if not content or content.isdecimal() or content in CHAPTER_CONTINUATIONS or content.startswith(("CHƯƠNG ", "Chương ")):
                continue
            x0, top, x1, bottom = line["bbox"]
            if FIGURE_LABELS.fullmatch(content):
                labels.append(pymupdf.Rect(line["bbox"]))
                continue
            if OPTION.match(content) and re.search(r" {4,}(?=[2-4]\. )", raw):
                parts = list(re.finditer(r"(?:^| {4,})([1-4]\. .+?)(?= {4,}[2-4]\. |$)", raw))
                for part in parts:
                    start = characters[part.start(1)]["bbox"][0]
                    end = characters[part.end(1) - 1]["bbox"][2]
                    marked = any(abs(bottom - rect.y1) < 2 and rect.x0 < end and rect.x1 > start for rect in underlines)
                    lines.append((top, start, part[1].strip(), marked, None))
                continue
            marked = any(abs(bottom - rect.y1) < 2 and rect.x0 < x1 and rect.x1 > x0 for rect in underlines)
            lines.append((top, x0, content, marked, None))
    for image in page.get_image_info():
        x0, top, x1, bottom = image["bbox"]
        if bottom - top > 20 and x1 - x0 > 20:
            lines.append((top, x0, "", False, image["bbox"]))
    for label in labels:
        panels = [entry for entry in lines if entry[4] and 0 <= label.y0 - entry[4][3] <= 7]
        if len(panels) != 2:
            raise ValueError(f"Unexpected diagram layout on page {page.number + 1}")
        diagram = label
        for panel in panels:
            diagram |= pymupdf.Rect(panel[4])
            lines.remove(panel)
        lines.append((diagram.y0, diagram.x0, "", False, tuple(diagram)))
    return sorted(lines)


def read_bank(file, image_dir=ROOT / "public" / "questions", fingerprints=None, shared_images=None):
    questions = []
    image_dir.mkdir(parents=True, exist_ok=True)
    current = None
    option = None
    with pymupdf.open(file) as book:
        for page in book:
            page_images = page.get_image_info(hashes=True) if fingerprints is not None or shared_images is not None else ()
            for _, _, content, marked, image in read_page(page):
                match = QUESTION.match(content)
                if match:
                    current = {
                        "id": int(match[1]), "text": [content[match.end():]], "options": {},
                        "correct": [], "images": [], "page": page.number + 1
                    }
                    questions.append(current)
                    option = None
                elif current and image:
                    name = f"{current['id']}-{len(current['images']) + 1}.webp"
                    area = pymupdf.Rect(image)
                    signature = tuple(item["digest"] for item in page_images if area.contains(pymupdf.Rect(item["bbox"])))
                    if fingerprints is not None:
                        fingerprints[name] = signature
                    if shared_images is not None and signature and shared_images.get(name) == signature:
                        current["images"].append("/questions/" + name)
                        continue
                    pixmap = page.get_pixmap(matrix=pymupdf.Matrix(1.8, 1.8), clip=area)
                    Image.frombytes("RGB", (pixmap.width, pixmap.height), pixmap.samples).save(
                        image_dir / name, "WEBP", quality=90
                    )
                    current["images"].append(f"/{image_dir.name}/{name}")
                elif current and content and current["id"] <= 600:
                    match = OPTION.match(content)
                    if match:
                        option = int(match[1]) - 1
                        if option in current["options"]:
                            raise ValueError(f"Unexpected option at question {current['id']}: {content}")
                        current["options"][option] = [content[match.end():]]
                    elif option is None:
                        current["text"].append(content)
                    else:
                        current["options"][option].append(content)
                    if marked and option is not None and option not in current["correct"]:
                        current["correct"].append(option)

    if [item["id"] for item in questions] != list(range(1, 601)):
        ids = [item["id"] for item in questions]
        raise ValueError(f"Unexpected question sequence. Count {len(ids)}, missing {sorted(set(range(1, 601)) - set(ids))}")
    for item in questions:
        item["text"] = " ".join(item["text"])
        item["options"] = [" ".join(item["options"][index]) for index in range(len(item["options"]))]
        if len(item["correct"]) != 1 or not 2 <= len(item["options"]) <= 4:
            raise ValueError(f"Check question {item['id']} on page {item['page']}: {item['correct']}, {item['options']}")
    return questions


def write_reference(file, questions, fingerprints):
    image_dir = ROOT / "public" / "questions-daotaolaixehd"
    reference = read_bank(file, image_dir, shared_images=fingerprints)
    variants = {}
    for original, alternate in zip(questions, reference):
        if original["correct"] != alternate["correct"] or len(original["options"]) != len(alternate["options"]):
            raise ValueError(f"Reference answer layout differs at question {original['id']}")
        changes = {key: alternate[key] for key in ("text", "options", "images") if alternate[key] != original[key]}
        if changes:
            variants[original["id"]] = changes
    data = {"pages": [question["page"] for question in reference], "variants": variants}
    (ROOT / "data" / "daotaolaixehd.json").write_text(
        json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )
    print(f"{len(reference)} reference pages mapped, {len(variants)} question variants")


if __name__ == "__main__":
    args = argparse.ArgumentParser(description=__doc__)
    args.add_argument("questions_pdf")
    args.add_argument("guide_pdf")
    args.add_argument("--reference-pdf", help="PDF copy published by Đào Tạo Lái Xe HD")
    inputs = args.parse_args()
    fingerprints = {} if inputs.reference_pdf else None
    questions = read_bank(inputs.questions_pdf, fingerprints=fingerprints)
    groups = read_appendices(inputs.guide_pdf)
    if inputs.reference_pdf:
        write_reference(inputs.reference_pdf, questions, fingerprints)
    output = ROOT / "data" / "questions.json"
    output.write_text(json.dumps({"questions": questions, "groups": groups}, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(f"{len(questions)} questions, {sum(len(q['images']) for q in questions)} images")
