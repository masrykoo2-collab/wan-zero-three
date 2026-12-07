---
name: caveman-compression
description: Use when creating compact internal architecture maps or technical summaries for this project. Preserve facts, identifiers, routes, paths, and constraints. Do not use for user-facing Arabic, legal content, or security-critical instructions.
---

# Caveman Compression

Use the project's offline NLP compressor at `.tools/caveman-compression/caveman_compress_nlp.py` with its `.venv` Python. It needs spaCy and the local English model `en_core_web_sm`; it does not need an API key.

```powershell
& .tools/caveman-compression/.venv/Scripts/python.exe -X utf8 .tools/caveman-compression/caveman_compress_nlp.py compress -f <input-file> -o <output-file> -l en
```

Use it to shorten English technical notes. Keep the full routes, file paths, identifiers, quantities, direction of arrows, and important caveats outside the compressor when needed. Compare the compressed result with the source facts before publishing it. Write Arabic map labels and user-facing explanations clearly; do not run them through the English NLP model.
