"""Viewer-only compatibility layer for local course files and inline figures.

No Python code is executed on import from the site until a human selects Run.
The JavaScript helper only loads bounded, same-origin files in the script folder.
"""
import builtins as _builtins
import io as _io
import os as _os
import posixpath as _posixpath
import re as _re
import sys as _sys
import importlib.abc as _abc
import importlib.machinery as _machinery
from importlib import invalidate_caches as _invalidate_caches

_viewer_original_open = _builtins.open
_viewer_original_io_open = _io.open
_viewer_original_import = _builtins.__import__
_viewer_images = []
_viewer_patching = False

_viewer_workspace = "/home/pyodide/workspace"
_viewer_original_stat = _os.stat
_viewer_foreign = _re.compile(r"^(\\\\|[A-Za-z]:[\\/]|/(Users|Volumes)/)")

def _viewer_name(path):
    """The path relative to the workspace, or a path from another machine; else None."""
    try:
        value = _os.fspath(path)
        if not isinstance(value, (str, bytes)):
            return None
        value = _os.fsdecode(value)
        if not value or "\0" in value:
            return None
        if not value.startswith("/"):
            if _viewer_foreign.match(value):
                return value
            value = _os.getcwd() + "/" + value
        if value.startswith(_viewer_workspace + "/"):
            value = value[len(_viewer_workspace) + 1:]
            while value.startswith("./"):
                value = value[2:]
            if _viewer_foreign.match(value):
                return value
            return _posixpath.normpath(value)
        return value if _viewer_foreign.match(value) else None
    except (TypeError, ValueError, OSError):
        return None

def _viewer_basename(name):
    return _re.split(r"[\\/]+", name)[-1]

def _viewer_has_extension(name):
    return _re.search(r"[^\\/]\.[A-Za-z0-9]{1,8}$", name) is not None

def _viewer_find(name):
    if name is None or not _viewer_has_extension(name):
        return None
    found = _viewer_locate_file(name)
    return _viewer_workspace + "/" + found if found else None

def _viewer_open(file, mode="r", *args, **kwargs):
    writing = isinstance(mode, str) and any(flag in mode for flag in ("w", "a", "x", "+"))
    if isinstance(file, int):
        return _viewer_original_open(file, mode, *args, **kwargs)
    name = _viewer_name(file)
    # A path from the owner's PC: read the file of that name here, or write one for download.
    if name is not None and ("\\" in name or _viewer_foreign.match(name)):
        if not writing:
            found = _viewer_find(name)
            if found:
                return _viewer_original_open(found, mode, *args, **kwargs)
        elif _viewer_basename(name):
            return _viewer_original_open(
                _viewer_workspace + "/" + _viewer_basename(name), mode, *args, **kwargs)
    try:
        return _viewer_original_open(file, mode, *args, **kwargs)
    except FileNotFoundError:
        if writing:
            raise
        found = _viewer_find(name)
        if not found:
            raise
        return _viewer_original_open(found, mode, *args, **kwargs)

# numpy, pandas and pathlib look before they open, so the look-up must answer there too.
def _viewer_stat(path, *args, **kwargs):
    try:
        return _viewer_original_stat(path, *args, **kwargs)
    except FileNotFoundError:
        if isinstance(path, int) or args or kwargs.get("dir_fd") is not None:
            raise
        name = _viewer_name(path)
        if name is None:
            raise
        if _viewer_has_extension(name):
            found = _viewer_find(name)
            if found:
                return _viewer_original_stat(found)
        elif _viewer_foreign.match(name):
            # The folder a result is to be saved in: the workspace stands in for it.
            return _viewer_original_stat(_viewer_workspace)
        raise

for _viewer_set in (_os.supports_dir_fd, _os.supports_fd, _os.supports_follow_symlinks):
    if _viewer_original_stat in _viewer_set:
        _viewer_set.add(_viewer_stat)
_os.stat = _viewer_stat

# pathlib uses io.open(), while normal scripts use builtins.open().
_builtins.open = _viewer_open
_io.open = _viewer_open

# Names some notebooks expect from the viewer they were written for. As built-ins,
# a definition in the code itself always wins.
_builtins.NB_BASE = _viewer_workspace + "/"
class _ViewerNotebookState(dict):
    """Old name for what the viewer knows: state["base_url"] and state.base_url are the same."""
    __getattr__ = dict.get
    __setattr__ = dict.__setitem__
setattr(_builtins, "__NBSTATE", _ViewerNotebookState(base_url=_builtins.NB_BASE))
try:
    import pyodide as _viewer_pyodide
    import pyodide_js as _viewer_pyodide_js
    for _viewer_attribute in ("loadPackage", "loadPackagesFromImports"):
        if not hasattr(_viewer_pyodide, _viewer_attribute):
            setattr(_viewer_pyodide, _viewer_attribute,
                    getattr(_viewer_pyodide_js, _viewer_attribute))
except ImportError:
    pass

class _ViewerSiblingFinder(_abc.MetaPathFinder):
    def find_spec(self, fullname, path=None, target=None):
        # Built-in and installed modules have already had a chance to resolve:
        # the finder is appended, not prepended.
        stem = fullname.replace(".", "/")
        for candidate in (stem + ".py", stem + "/__init__.py"):
            if _viewer_fetch_module(candidate):
                _invalidate_caches()
                return _machinery.PathFinder.find_spec(fullname, path)
        return None

_sys.meta_path.append(_ViewerSiblingFinder())


def _viewer_import_sources(source, workspace="/home/pyodide/workspace"):
    """Inspect nearby import sources without executing imported student code.

    Every fetch is constrained by the existing JS same-folder/NTNU allowlist.
    Size, depth and file count are independently bounded.
    """
    import ast
    import re
    import posixpath

    checked = set()
    collected = []
    total_bytes = 0
    queue = [(str(source), "", 0)]
    while queue and len(collected) < 32:
        text, parent, depth = queue.pop(0)
        if depth > 5:
            continue
        try:
            tree = ast.parse(text)
        except (SyntaxError, ValueError, TypeError):
            continue
        for node in ast.walk(tree):
            if isinstance(node, ast.Import):
                names = [entry.name for entry in node.names]
            elif isinstance(node, ast.ImportFrom):
                prefix = ("." * node.level) + (node.module or "")
                names = [prefix] if node.module else []
                # "from . import helper" and "from package import module"
                # may import submodules that themselves need Pyodide packages.
                names += [prefix + ("." if node.module else "") + entry.name
                          for entry in node.names if entry.name != "*"]
            else:
                continue
            for name in names:
                if len(checked) >= 80 or len(collected) >= 32:
                    break
                dots = len(name) - len(name.lstrip("."))
                if dots:
                    # A relative import cannot climb past the source folder.
                    ancestors = parent.split("/")[:-1] if parent else []
                    if dots > len(ancestors) + 1:
                        continue
                    parts = ancestors[:len(ancestors) + 1 - dots]
                    tail = name[dots:]
                    if tail:
                        parts.extend(tail.split("."))
                else:
                    parts = name.split(".")
                if not parts or len(parts) > 10 or any(
                    not re.fullmatch(r"[^\W\d]\w*", part, flags=re.UNICODE)
                    for part in parts
                ):
                    continue
                stem = "/".join(parts)
                candidates = ["/".join(parts[:i]) + "/__init__.py"
                              for i in range(1, len(parts))]
                candidates += [stem + ".py", stem + "/__init__.py"]
                for candidate in candidates:
                    if candidate in checked or len(collected) >= 32:
                        continue
                    checked.add(candidate)
                    path = posixpath.join(workspace, candidate)
                    try:
                        _viewer_original_stat(path)
                    except OSError:
                        if not _viewer_fetch_module(candidate):
                            continue
                    try:
                        with _viewer_original_open(path, "rb") as handle:
                            data = handle.read(500_001)
                        if len(data) > 500_000:
                            continue
                        child_source = data.decode("utf-8-sig")
                    except (OSError, UnicodeError):
                        continue
                    total_bytes += len(data)
                    if total_bytes > 2_000_000:
                        return collected
                    collected.append(child_source)
                    queue.append((child_source, candidate, depth + 1))
    return collected

def _viewer_capture(fig):
    import base64
    from matplotlib.backends.backend_agg import FigureCanvasAgg
    if len(_viewer_images) >= 12:
        return
    buffer = _io.BytesIO()
    FigureCanvasAgg(fig).print_png(buffer)
    if buffer.tell() > 4_000_000:
        raise ValueError("Figure preview larger than 4 MB")
    source = "data:image/png;base64," + base64.b64encode(buffer.getvalue()).decode("ascii")
    _viewer_images.append(source)
    _viewer_emit_image(source)

def _viewer_patch_pyplot():
    global _viewer_patching
    pyplot = _sys.modules.get("matplotlib.pyplot")
    if pyplot is None or _viewer_patching or not callable(getattr(pyplot, "show", None)) or getattr(pyplot.show, "_folk_viewer_show", False):
        return
    _viewer_patching = True
    try:
        from matplotlib.figure import Figure
        def inline_show(*args, **kwargs):
            for number in list(pyplot.get_fignums()):
                figure = pyplot.figure(number)
                _viewer_capture(figure)
                pyplot.close(figure)

        def inline_figure_show(self, *args, **kwargs):
            _viewer_capture(self)
            pyplot.close(self)

        inline_show._folk_viewer_show = True
        pyplot.show = inline_show
        Figure.show = inline_figure_show
        pyplot._folk_viewer_patched = True
    finally:
        _viewer_patching = False

def _viewer_import(name, globals=None, locals=None, fromlist=(), level=0):
    result = _viewer_original_import(name, globals, locals, fromlist, level)
    if name.split(".")[0] == "matplotlib" and not _viewer_patching:
        # A script written for a desktop may ask for a window (TkAgg, QtAgg). There is none here.
        package = _sys.modules.get("matplotlib")
        if callable(getattr(package, "use", None)):
            package.use = lambda *args, **kwargs: None
    if not _viewer_patching and (
        name in ("matplotlib.pyplot", "pylab") or
        (name == "matplotlib" and "pyplot" in (fromlist or ()))
    ):
        _viewer_patch_pyplot()
    return result

# Pyodide's own matplotlib backend draws in the page and fails in a worker.
import logging as _viewer_logging
import os as _viewer_os
_viewer_os.environ["MPLBACKEND"] = "agg"
_viewer_logging.getLogger("matplotlib.font_manager").setLevel(_viewer_logging.ERROR)
_builtins.__import__ = _viewer_import

def _viewer_complete_figures():
    if "matplotlib.pyplot" in _sys.modules:
        _viewer_patch_pyplot()
        _sys.modules["matplotlib.pyplot"].show()
    return list(_viewer_images)
