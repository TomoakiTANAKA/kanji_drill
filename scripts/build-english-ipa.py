#!/usr/bin/env python3
"""英単語の発音記号（IPA・アメリカ英語）を作る。

  python3 scripts/build-english-ipa.py <cmudict.dict のパス>

- 入力: content/english/words.csv
- 出力: content/english/ipa.csv（id,english,ipa）
- 辞書: CMU Pronouncing Dictionary（https://github.com/cmusphinx/cmudict ・BSD 系ライセンス。
  content/english/CMUDICT-LICENSE.txt）。ARPAbet を IPA に変換し、強勢記号（ˈ ˌ）を音節の頭に置く
- 辞書にない語・意味がちがう読みが先に出る語（read の過去形など）は OVERRIDES で直す
"""
import csv, re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
WORDS = ROOT / "content/english/words.csv"
OUT = ROOT / "content/english/ipa.csv"

# 辞書にない語と、この単語リストの意味に合わせて直す語
OVERRIDES = {
    "excuse": "ɪkˈskjuːz", "wind": "wɪnd", "read": "riːd", "live": "lɪv", "close": "kloʊz", "use": "juːz",
    "sometimes": "ˈsʌmtaɪmz", "subject": "ˈsʌbdʒɪkt", "baseball": "ˈbeɪsbɔːl", "July": "dʒʊˈlaɪ",
    "Korea": "kəˈriːə", "Korean": "kəˈriːən", "February": "ˈfɛbjuɛri", "the U.S.A.": "ðə ˌjuːɛsˈeɪ",
    "enjoy": "ɪnˈdʒɔɪ", "enjoyed": "ɪnˈdʒɔɪd", "thirty": "ˈθɝːti", "parfait": "pɑːrˈfeɪ",
    "miso soup": "ˈmiːsoʊ suːp", "P.E.": "ˌpiːˈiː", "dodgeball": "ˈdɑːdʒbɔːl", "kendo": "ˈkɛndoʊ",
    "zookeeper": "ˈzuːkiːpɚ", "yukata": "juˈkɑːtə", "Setsubun": "sɛtsuˈbʊn",
}

V = {"AA": "ɑ", "AE": "æ", "AO": "ɔ", "AW": "aʊ", "AY": "aɪ", "EH": "ɛ", "EY": "eɪ", "IH": "ɪ", "IY": "i",
     "OW": "oʊ", "OY": "ɔɪ", "UH": "ʊ", "UW": "u"}
C = {"B": "b", "CH": "tʃ", "D": "d", "DH": "ð", "F": "f", "G": "ɡ", "HH": "h", "JH": "dʒ", "K": "k", "L": "l",
     "M": "m", "N": "n", "NG": "ŋ", "P": "p", "R": "r", "S": "s", "SH": "ʃ", "T": "t", "TH": "θ", "V": "v",
     "W": "w", "Y": "j", "Z": "z", "ZH": "ʒ"}
# 語頭に来られる子音のかたまり（強勢記号をどこまで前に置くか）
ONSETS = {"pl", "pr", "bl", "br", "tr", "dr", "kl", "kr", "ɡl", "ɡr", "fl", "fr", "θr", "ʃr", "sp", "st", "sk",
          "sm", "sn", "sl", "sw", "spr", "str", "skr", "spl", "skw", "tw", "kw", "dw", "ɡw", "θw", "pj", "bj",
          "kj", "fj", "mj", "hj", "vj", "skj", "spj", "ɡj", "lj", "nj", "dj", "tj"}
VOWEL_IPA = "ɑæɔaɛeɪiouʊʌəɚɝ"


def load_cmu(path):
    cmu = {}
    for line in open(path, encoding="latin-1"):
        line = line.split("#")[0].strip()
        if not line:
            continue
        w, *ph = line.split()
        if "(" in w:  # 2つ目以降の読みは使わない
            continue
        cmu[w.lower()] = ph
    return cmu


def word_ipa(ph):
    segs = []  # [音, 強勢 '0'/'1'/'2'（子音は None）, ARPAbet]
    for p in ph:
        b, st = re.match(r"([A-Z]+)(\d)?$", p).groups()
        segs.append([None, st, b])
    vowels = [i for i, s in enumerate(segs) if s[1] is not None]
    prim = [i for i in vowels if segs[i][1] == "1"]
    for i in prim[:-1]:
        segs[i][1] = "2"  # 第1強勢が2つ → 前は第2強勢
    last = prim[-1] if prim else -1
    for i in vowels:
        if segs[i][1] == "2" and i > last:
            segs[i][1] = "0"  # 第1強勢より後ろの第2強勢は付けない
    for i, s in enumerate(segs):
        b, st = s[2], s[1]
        nxt = segs[i + 1][2] if i + 1 < len(segs) else None
        if b == "AH":
            x = "ʌ" if st in ("1", "2") else "ə"
        elif b == "ER":
            x = "ɝː" if st in ("1", "2") else "ɚ"
        elif b == "IY" and nxt == "R":
            x = "ɪ"  # ear, here は ɪr
        elif b in ("IY", "UW", "AA", "AO") and st in ("1", "2"):
            x = V[b] + "ː"
        elif b in V:
            x = V[b]
        else:
            x = C[b]
        s[0] = x
    marks = {}
    if len(vowels) > 1:
        for i in vowels:
            if segs[i][1] not in ("1", "2"):
                continue
            j = i
            while j > 0 and segs[j - 1][1] is None:
                if all(s[1] is None for s in segs[:i]):
                    j -= 1  # 語頭の子音はぜんぶ
                elif i - (j - 1) == 1 or "".join(s[0] for s in segs[j - 1:i]) in ONSETS:
                    j -= 1
                else:
                    break
            marks[j] = "ˈ" if segs[i][1] == "1" else "ˌ"
    ipa = "".join(marks.get(i, "") + s[0] for i, s in enumerate(segs))
    # 弱い ɚ のあとに母音が続くときは ə + r（giraffe: dʒɚˈæf → dʒəˈræf）
    ipa = re.sub(rf"ɚ([ˈˌ]?)(?=[{VOWEL_IPA}])", r"ə\1r", ipa)
    return ipa


def main():
    cmu = load_cmu(sys.argv[1])
    rows = list(csv.DictReader(open(WORDS, encoding="utf-8-sig")))
    out, missing = [], []
    for r in rows:
        en = r["english"]
        if en in OVERRIDES:
            out.append((r["id"], en, OVERRIDES[en]))
            continue
        parts = []
        for p in en.replace("-", " ").split():
            ph = cmu.get(p.lower()) or cmu.get(p.lower().strip(".").rstrip("'"))
            if not ph:
                break
            parts.append(word_ipa(ph))
        else:
            out.append((r["id"], en, " ".join(parts)))
            continue
        missing.append(en)
        out.append((r["id"], en, ""))
    with open(OUT, "w", encoding="utf-8") as f:
        f.write("id,english,ipa\n")
        for row in out:
            assert "," not in row[1]
            f.write(",".join(row) + "\n")
    print(f"{len(out)} words → {OUT.relative_to(ROOT)}")
    if missing:
        print("辞書になかった語（OVERRIDES に足す）:", missing)


main()
