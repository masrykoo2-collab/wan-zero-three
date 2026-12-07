# Caveman Compression (project-local NLP subset)

Vendored from [wilpel/caveman-compression](https://github.com/wilpel/caveman-compression), retrieved 2026-12-06.

This project keeps the upstream offline NLP compressor only. It uses spaCy locally; it does not need an API key. The upstream README declares MIT licensing; see `LICENSE`.

Install dependencies in `.venv` with `requirements-nlp.txt` and the spaCy `en_core_web_sm` model. The compressor currently supports English reliably. Keep paths, identifiers, numbers, and relationships unchanged when using compressed text in project maps.

On Windows, run the compressor with `python.exe -X utf8` so its statistics print correctly in PowerShell.
