from __future__ import annotations

import os
import shutil
import signal
import subprocess
from pathlib import Path

from app.config import Settings

PDF_MAGIC = b"%PDF-"

_REGISTRY_MODIFICATIONS_XCU = """<?xml version="1.0" encoding="UTF-8"?>
<oor:items xmlns:oor="http://openoffice.org/2001/registry"
           xmlns:xs="http://www.w3.org/2001/XMLSchema"
           xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">
  <item oor:path="/org.openoffice.Office.Common/Security/Scripting">
    <prop oor:name="MacroSecurityLevel" oor:op="fuse">
      <value>3</value>
    </prop>
  </item>
  <item oor:path="/org.openoffice.Office.Common/Security/Scripting">
    <prop oor:name="BlockUntrustedRefererLinks" oor:op="fuse">
      <value>true</value>
    </prop>
  </item>
</oor:items>
"""


class ConversionError(RuntimeError):
    """Raised when document conversion fails."""

    def __init__(self, message: str, status_code: int = 422) -> None:
        super().__init__(message)
        self.message = message
        self.status_code = status_code


class ConverterUnavailableError(ConversionError):
    """Raised when LibreOffice (soffice) is not installed or cannot be located."""

    def __init__(self, message: str) -> None:
        super().__init__(message, status_code=503)


class ConversionTimeoutError(ConversionError):
    """Raised when LibreOffice takes longer than the configured timeout."""

    def __init__(self, message: str) -> None:
        super().__init__(message, status_code=504)


def find_soffice(configured_path: str | None = None) -> str | None:
    """Locate the LibreOffice soffice executable."""
    if configured_path:
        path = Path(configured_path)
        if path.is_file():
            return str(path)
        return shutil.which(configured_path)

    for candidate in ("soffice", "libreoffice"):
        found = shutil.which(candidate)
        if found:
            return found

    common_paths = (
        Path(r"C:\Program Files\LibreOffice\program\soffice.exe"),
        Path(r"C:\Program Files (x86)\LibreOffice\program\soffice.exe"),
        Path("/usr/bin/soffice"),
        Path("/usr/bin/libreoffice"),
        Path("/usr/local/bin/soffice"),
        Path("/Applications/LibreOffice.app/Contents/MacOS/soffice"),
    )
    for path in common_paths:
        if path.is_file():
            return str(path)
    return None


def _write_hardened_profile(profile_dir: Path) -> None:
    user_dir = profile_dir / "user"
    user_dir.mkdir(parents=True, exist_ok=True)
    (user_dir / "registrymodifications.xcu").write_text(
        _REGISTRY_MODIFICATIONS_XCU, encoding="utf-8"
    )


def _build_sanitized_env(job_dir: Path) -> dict[str, str]:
    """Pass only minimal environment variables so secrets are not leaked to LibreOffice."""
    allowed_keys = (
        "PATH",
        "LANG",
        "LC_ALL",
        "SYSTEMROOT",
        "WINDIR",
        "COMSPEC",
        "TEMP",
        "TMP",
    )
    env = {key: os.environ[key] for key in allowed_keys if key in os.environ}
    env["HOME"] = str(job_dir)
    env.setdefault("LANG", "C.UTF-8")
    env["SAL_USE_VCLPLUGIN"] = "svp"
    return env


def _kill_process_tree(proc: subprocess.Popen[bytes]) -> None:
    """Terminate the LibreOffice process and any child processes it spawned."""
    if os.name == "nt":
        try:
            subprocess.run(
                ["taskkill", "/F", "/T", "/PID", str(proc.pid)],
                stdout=subprocess.DEVNULL,
                stderr=subprocess.DEVNULL,
                timeout=5,
                check=False,
            )
        except Exception:
            proc.kill()
    else:
        try:
            os.killpg(os.getpgid(proc.pid), signal.SIGKILL)
        except ProcessLookupError:
            pass
        except Exception:
            proc.kill()
    try:
        proc.wait(timeout=5)
    except Exception:
        pass


def _classify_libreoffice_error(stderr_text: str, stdout_text: str) -> str:
    combined = f"{stderr_text}\n{stdout_text}".lower()
    if any(token in combined for token in ("password", "encrypted", "wrong password")):
        return "This file is password-protected and cannot be converted."
    if any(token in combined for token in ("corrupt", "broken", "could not be loaded", "invalid")):
        return "This document appears to be corrupted or unsupported by LibreOffice."
    return "Conversion failed. The file may be corrupted or use an unsupported feature."


def _select_pdf_filter(ext: str) -> str:
    lower = ext.lower()
    if lower in {".xlsx", ".xls", ".ods", ".csv"}:
        return "pdf:calc_pdf_Export"
    if lower in {".pptx", ".ppt", ".odp"}:
        return "pdf:impress_pdf_Export"
    return "pdf:writer_pdf_Export"


def convert_to_pdf_with_filter(
    input_path: Path,
    output_dir: Path,
    job_dir: Path,
    settings: Settings,
    convert_filter: str,
    *,
    infilter: str | None = None,
) -> Path:
    """Convert input_path to PDF using an explicit LibreOffice export filter."""
    soffice = find_soffice(settings.soffice_path)
    if not soffice:
        raise ConverterUnavailableError(
            "LibreOffice (soffice) is not installed on the server. "
            "Install LibreOffice or run this app with Docker."
        )

    output_dir.mkdir(parents=True, exist_ok=True)
    profile_dir = job_dir / "lo_profile"
    _write_hardened_profile(profile_dir)

    cmd = [
        soffice,
        f"-env:UserInstallation={profile_dir.resolve().as_uri()}",
        "--headless",
        "--invisible",
        "--nodefault",
        "--nofirststartwizard",
        "--nolockcheck",
        "--norestore",
    ]
    if infilter:
        cmd.append(f"--infilter={infilter}")
    cmd.extend([
        "--convert-to",
        convert_filter,
        "--outdir",
        str(output_dir.resolve()),
        str(input_path.resolve()),
    ])

    popen_kwargs: dict[str, object] = {
        "stdout": subprocess.PIPE,
        "stderr": subprocess.PIPE,
        "env": _build_sanitized_env(job_dir),
        "cwd": str(job_dir),
        "shell": False,
    }
    if os.name == "nt":
        popen_kwargs["creationflags"] = subprocess.CREATE_NEW_PROCESS_GROUP
    else:
        popen_kwargs["start_new_session"] = True

    try:
        proc = subprocess.Popen(cmd, **popen_kwargs)  # type: ignore[arg-type]
    except FileNotFoundError as exc:
        raise ConverterUnavailableError(
            "LibreOffice executable could not be started."
        ) from exc
    except OSError as exc:
        raise ConversionError("Failed to start the conversion process.", status_code=500) from exc

    try:
        stdout_bytes, stderr_bytes = proc.communicate(timeout=settings.conversion_timeout_seconds)
    except subprocess.TimeoutExpired as exc:
        _kill_process_tree(proc)
        raise ConversionTimeoutError(
            f"Conversion timed out after {settings.conversion_timeout_seconds} seconds."
        ) from exc

    stdout_text = stdout_bytes.decode("utf-8", errors="replace")
    stderr_text = stderr_bytes.decode("utf-8", errors="replace")

    expected_pdf = output_dir / f"{input_path.stem}.pdf"
    if proc.returncode != 0 or not expected_pdf.is_file():
        raise ConversionError(_classify_libreoffice_error(stderr_text, stdout_text))

    if expected_pdf.stat().st_size < len(PDF_MAGIC):
        raise ConversionError("The converter produced an empty PDF file.")

    with expected_pdf.open("rb") as handle:
        header = handle.read(len(PDF_MAGIC))
    if header != PDF_MAGIC:
        raise ConversionError("The converter output is not a valid PDF file.")

    return expected_pdf


def convert_to_pdf(input_path: Path, output_dir: Path, job_dir: Path, settings: Settings) -> Path:
    """Convert input_path to PDF inside output_dir using an isolated LibreOffice process."""
    return convert_to_pdf_with_filter(
        input_path,
        output_dir,
        job_dir,
        settings,
        _select_pdf_filter(input_path.suffix),
    )
