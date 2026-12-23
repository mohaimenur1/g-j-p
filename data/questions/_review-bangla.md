# Review: bangla-1..4.csv (132 questions)

Notes on method: every question was checked against my own knowledge of Bangla grammar and literature (standard NCTB/Bangla Academy textbook answers). I did NOT run web searches; no question needed a fact that I could not settle from textbook knowledge, but the "disputed" rows below are exactly the ones where textbooks differ, so a source check would be worth doing before publishing them.

Convention check: the `correct` column holds the letters A-D (A=first option ... D=fourth), NOT a 0-based index. Spot-checked on rows such as 1:2 (C = Haraprasad Shastri), 1:5 (D = Luipa), 4:8 (C = adham). All consistent. Line numbers below equal CSV line numbers (no multi-line records).

## Problem rows

| file | line | question (first 60 chars) | keyed | should be | evidence | suggested fix |
|---|---|---|---|---|---|---|
| bangla-3 | 14 | পীতাম্বর কোন সমাস? | D (বহুব্রীহি) | disputed | "পীত অম্বর" alone is কর্মধারয় (option B); only the sense "পীত অম্বর যার = বিষ্ণু" makes it বহুব্রীহি. NCTB answer is বহুব্রীহি | Reword: "পীতাম্বর (বিষ্ণু অর্থে) কোন সমাস?" or swap in an unambiguous word like "নীলকণ্ঠ"/"দশানন" with no কর্মধারয় option |
| bangla-3 | 28 | ঢাকাই শব্দে কোন প্রত্যয় আছে? | D (আই) | disputed | Textbooks split: ঢাকা + ই (ই প্রত্যয়) vs ঢাকা + আই. Both "ই" (C) and "আই" (D) are options | Remove one of C/D (e.g. replace C with "ঈ") or drop the question; explanation "ঢাকা + আই" is not universally accepted |
| bangla-4 | 10 | সুলভ শব্দের বিপরীত শব্দ কোনটি? | C (দুর্লভ) | ambiguous | সুলভ = cheap/easily available; মহার্ঘ (B, = costly) is also a valid antonym | Replace option B (e.g. with "সুন্দর"), or reword to "সহজলভ্য-এর বিপরীত" |
| bangla-4 | 12 | জঙ্গম শব্দের বিপরীত শব্দ কোনটি? | D (স্থাবর) | ambiguous | জঙ্গম = চলনশীল; both অচল (C) and স্থাবর (D) are accepted antonyms in dictionaries; textbook key is স্থাবর | Replace option C "অচল" with an unrelated word |
| bangla-4 | 14 | যা বলা হয়নি - এক কথায় প্রকাশ কোনটি? | D (অকথিত) | ambiguous | Common textbook key is "অনুক্ত" (option B = যা বলা হয়নি); "অকথিত" is a loose synonym and "অব্যক্ত" (A) also appears in some books | Key B (অনুক্ত) and replace D with an unrelated word, or reword "যা বলা হয়নি" to a clearer gloss |

## Minor / non-blocking notes (not counted as errors)

- bangla-4 line 30 (সমীচীন, "কোনটি শুদ্ধ বানান?") and line 37 ("শুদ্ধ বানান চিহ্নিত করুন (সমীচীন)") test the same word: near-duplicate; delete one.
- bangla-3 line 3: নীরব is given as নিঃ + রব; many textbooks write নির্ + রব. Only one form is offered so no conflict, but the explanation "বিসর্গ সন্ধি" is the textbook-A view.
- bangla-3 line 24: কু is listed as a Bangla upasarga (NCTB view); some grammars class it as Sanskrit. Acceptable as is.
- bangla-3 line 30: 39 consonants follows Bangla Academy; some older books say 35 or 41 (option B/C). Acceptable for current textbooks.
- bangla-1 line 11: Krittibas as "first translator of the Ramayana" is the standard textbook claim; fine.
- bangla-2 line 18: Pramatha Chowdhury as pioneer of the chalit style is the standard key, though earlier writers (Peary Chand Mitra, Kaliprasanna Singha) used colloquial prose.
- bangla-2 line 14: explanation text looks truncated in my view only because I clipped it; no issue found.

## Counts

- Total checked: 132
- OK: 127
- Wrong keyed answer: 0
- Ambiguous / disputed: 5 (bangla-3 lines 14, 28; bangla-4 lines 10, 12, 14)
- Near-duplicate (info only): 1 pair (bangla-4 lines 30 and 37)
