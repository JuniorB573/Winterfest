"""Serveur local léger pour NordSecours (fichiers statiques + API partagée JSON)."""
import base64
import hashlib
import hmac
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
import os
from pathlib import Path
import sys
import threading
import time

ROOT = Path(__file__).resolve().parent
DATA_FILE = ROOT / "data_store.json"
STATE_LOCK = threading.Lock()


def empty_state():
    return {
        "schemaVersion": 6,
        "markers": [],
        "mutualAid": [],
        "units": [],
        "customBannerText": None,
        "bannerVisible": False,
        "updatedAt": None,
    }


def load_shared_state():
    if not DATA_FILE.exists():
        return empty_state()
    try:
        parsed = json.loads(DATA_FILE.read_text(encoding="utf-8"))
        if isinstance(parsed, dict) and parsed.get("schemaVersion") == 6:
            base = empty_state()
            base.update(parsed)
            return base
    except (OSError, json.JSONDecodeError):
        pass
    return empty_state()


def save_shared_state(state):
    state["updatedAt"] = time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())
    DATA_FILE.write_text(json.dumps(state, ensure_ascii=False, indent=2), encoding="utf-8")


def public_state(state):
    cleaned = dict(state)
    cleaned["markers"] = [
        {k: v for k, v in m.items() if k not in ("votedClients", "flaggedClients")}
        for m in state.get("markers", [])
    ]
    cleaned["kvConfigured"] = True
    return cleaned


def sign_token(secret):
    payload = base64.urlsafe_b64encode(
        json.dumps({"role": "responder", "exp": int(time.time()) + 43200}).encode("utf-8")
    ).decode("ascii").rstrip("=")
    sig = hmac.new(f"ns-session:{secret}".encode("utf-8"), payload.encode("ascii"), hashlib.sha256).digest()
    sig_b64 = base64.urlsafe_b64encode(sig).decode("ascii").rstrip("=")
    return f"{payload}.{sig_b64}"


def verify_token(token, secret):
    if not token or not secret or "." not in token:
        return False
    try:
        payload, sig_b64 = token.split(".", 1)
        expected = hmac.new(
            f"ns-session:{secret}".encode("utf-8"), payload.encode("ascii"), hashlib.sha256
        ).digest()
        expected_b64 = base64.urlsafe_b64encode(expected).decode("ascii").rstrip("=")
        if not hmac.compare_digest(sig_b64, expected_b64):
            return False
        padded = payload + "=" * (-len(payload) % 4)
        parsed = json.loads(base64.urlsafe_b64decode(padded).decode("utf-8"))
        return parsed.get("role") == "responder" and parsed.get("exp", 0) > time.time()
    except Exception:
        return False


def apply_citizen_action(state, body):
    action = str(body.get("type", ""))
    client_id = str(body.get("clientId", "anon"))[:64]

    if action == "add_marker" and isinstance(body.get("marker"), dict):
        m = body["marker"]
        cap_max = int(m["capacityMax"]) if m.get("type") == "shelter" and int(m.get("capacityMax") or 0) > 0 else None
        cap_used = max(0, min(cap_max, int(m.get("capacityUsed") or 0))) if cap_max else None
        sanitized = {
            "id": str(m.get("id") or f"m-{int(time.time()*1000)}")[:64],
            "isCustom": True,
            "countryCode": str(m.get("countryCode") or "INTL")[:8],
            "type": m.get("type") if m.get("type") in ("shelter", "ice", "power", "help") else "ice",
            "title": str(m.get("title") or "")[:140],
            "zone": str(m.get("zone") or "")[:140],
            "x": m.get("x", 500),
            "y": m.get("y", 320),
            "lat": m.get("lat"),
            "lng": m.get("lng"),
            "severity": m.get("severity") if m.get("severity") in ("critical", "moderate", "info") else "moderate",
            "status": "open",
            "description": str(m.get("description") or "")[:600],
            "capacityMax": cap_max,
            "capacityUsed": cap_used,
            "amenities": m.get("amenities") if isinstance(m.get("amenities"), list) else None,
            "confirmations": 1,
            "flags": 0,
            "votedClients": [client_id],
            "flaggedClients": [],
            "verifiedByResponder": False,
            "updatedAt": {"en": "Just now", "fr": "À l'instant", "de": "Gerade eben", "nl": "Zojuist", "it": "Adesso"},
            "assignedUnit": None,
        }
        if not sanitized["title"]:
            return {"ok": False, "error": "Title required"}
        state["markers"] = [sanitized, *state.get("markers", [])][:500]
        return {"ok": True}

    if action == "confirm_marker":
        mid = str(body.get("markerId", ""))
        changed = False
        for m in state.get("markers", []):
            if m.get("id") == mid:
                voted = m.setdefault("votedClients", [])
                if client_id not in voted:
                    voted.append(client_id)
                    m["confirmations"] = int(m.get("confirmations") or 0) + 1
                    changed = True
        return {"ok": changed}

    if action == "flag_marker":
        mid = str(body.get("markerId", ""))
        changed = False
        for m in state.get("markers", []):
            if m.get("id") == mid:
                flagged = m.setdefault("flaggedClients", [])
                if client_id not in flagged:
                    flagged.append(client_id)
                    m["flags"] = int(m.get("flags") or 0) + 1
                    if m["flags"] >= 3 and not m.get("verifiedByResponder"):
                        m["status"] = "flagged"
                    changed = True
        return {"ok": changed}

    if action == "adjust_shelter":
        mid = str(body.get("markerId", ""))
        delta = 1 if int(body.get("delta") or 0) > 0 else -1
        for m in state.get("markers", []):
            if m.get("id") == mid and m.get("type") == "shelter" and m.get("capacityMax"):
                m["capacityUsed"] = max(0, min(int(m["capacityMax"]), int(m.get("capacityUsed") or 0) + delta))
        return {"ok": True}

    if action == "add_aid" and isinstance(body.get("post"), dict):
        p = body["post"]
        post = {
            "id": str(p.get("id") or f"a-{int(time.time()*1000)}")[:64],
            "kind": "offer" if p.get("kind") == "offer" else "request",
            "urgent": bool(p.get("urgent")),
            "title": str(p.get("title") or "")[:140],
            "zone": str(p.get("zone") or "")[:140],
            "author": str(p.get("author") or "")[:80],
            "details": str(p.get("details") or "")[:600],
            "status": "open",
            "helper": None,
            "time": {"en": "Just now", "fr": "À l'instant", "de": "Gerade eben", "nl": "Zojuist", "it": "Adesso"},
        }
        state["mutualAid"] = [post, *state.get("mutualAid", [])][:300]
        return {"ok": True}

    if action == "match_aid":
        pid = str(body.get("postId", ""))
        helper = str(body.get("helper", "")).strip()[:80]
        for p in state.get("mutualAid", []):
            if p.get("id") == pid and helper:
                p["status"] = "matched"
                p["helper"] = helper
        return {"ok": bool(helper)}

    return {"ok": False, "error": "Unknown action"}


def apply_responder_action(state, body):
    action = str(body.get("type", ""))
    if action == "broadcast":
        text = str(body.get("text", "")).strip()[:280]
        if not text:
            return {"ok": False, "error": "Text required"}
        state["customBannerText"] = text
        state["bannerVisible"] = True
        return {"ok": True}
    if action == "clear_broadcast":
        state["customBannerText"] = None
        state["bannerVisible"] = False
        return {"ok": True}
    if action == "verify_marker":
        mid = str(body.get("markerId", ""))
        for m in state.get("markers", []):
            if m.get("id") == mid:
                m["verifiedByResponder"] = True
                if m.get("status") == "flagged":
                    m["status"] = "open"
        return {"ok": True}
    if action == "reject_marker":
        mid = str(body.get("markerId", ""))
        state["markers"] = [m for m in state.get("markers", []) if m.get("id") != mid]
        return {"ok": True}
    if action in ("resolve_marker", "reopen_marker"):
        mid = str(body.get("markerId", ""))
        next_status = "resolved" if action == "resolve_marker" else "open"
        for m in state.get("markers", []):
            if m.get("id") == mid:
                m["status"] = next_status
        return {"ok": True}
    if action == "assign_unit":
        mid = str(body.get("markerId", ""))
        unit = body.get("unit") or None
        for m in state.get("markers", []):
            if m.get("id") == mid:
                m["assignedUnit"] = unit
                if unit and m.get("status") == "open":
                    m["status"] = "in_progress"
        return {"ok": True}
    if action == "add_unit" and isinstance(body.get("unit"), dict):
        u = body["unit"]
        unit = {
            "id": str(u.get("id") or f"u-{int(time.time()*1000)}")[:64],
            "name": str(u.get("name") or "").strip()[:80],
            "type": str(u.get("type") or "").strip()[:80],
            "zone": str(u.get("zone") or "").strip()[:80],
            "statusKey": "statusAvailable",
        }
        state["units"] = [*state.get("units", []), unit][:100]
        return {"ok": True}
    if action == "update_unit_status":
        uid = str(body.get("unitId", ""))
        sk = body.get("statusKey")
        for u in state.get("units", []):
            if u.get("id") == uid and sk in ("statusAvailable", "statusInIntervention", "statusDeployed"):
                u["statusKey"] = sk
        return {"ok": True}
    if action == "remove_unit":
        uid = str(body.get("unitId", ""))
        state["units"] = [u for u in state.get("units", []) if u.get("id") != uid]
        return {"ok": True}
    return {"ok": False, "error": "Unknown responder action"}


class NordSecoursHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def send_json(self, payload, status=200):
        raw = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(raw)))
        self.end_headers()
        self.wfile.write(raw)

    def read_json_body(self):
        length = int(self.headers.get("Content-Length", "0"))
        if length <= 0 or length > 1_000_000:
            return None
        raw = self.rfile.read(length)
        return json.loads(raw.decode("utf-8"))

    def do_GET(self):
        if self.path.split("?", 1)[0] == "/api/state":
            with STATE_LOCK:
                self.send_json(public_state(load_shared_state()), 200)
            return
        super().do_GET()

    def do_POST(self):
        path = self.path.split("?", 1)[0]
        try:
            body = self.read_json_body()
        except (UnicodeDecodeError, json.JSONDecodeError):
            self.send_json({"error": "Invalid JSON"}, 400)
            return
        if body is None:
            self.send_json({"error": "Invalid body"}, 400)
            return

        if path == "/api/state":
            with STATE_LOCK:
                DATA_FILE.write_text(json.dumps(body, ensure_ascii=False, indent=2), encoding="utf-8")
            self.send_json({"ok": True}, 200)
            return

        if path == "/api/action":
            with STATE_LOCK:
                state = load_shared_state()
                res = apply_citizen_action(state, body)
                if not res.get("ok"):
                    self.send_json(res, 400)
                    return
                save_shared_state(state)
                self.send_json({**res, "kvConfigured": True, "state": public_state(state)}, 200)
            return

        if path == "/api/responder/auth":
            secret = os.environ.get("NORDSECOURS_RESPONDER_CODE", "").strip()
            if not secret:
                self.send_json({"ok": False, "error": "Not configured"}, 503)
                return
            if str(body.get("code", "")).strip() != secret:
                self.send_json({"ok": False, "error": "Invalid code"}, 401)
                return
            self.send_json({"ok": True, "token": sign_token(secret)}, 200)
            return

        if path == "/api/responder/action":
            secret = os.environ.get("NORDSECOURS_RESPONDER_CODE", "").strip()
            auth = self.headers.get("Authorization", "")
            token = auth[7:].strip() if auth.startswith("Bearer ") else ""
            if not verify_token(token, secret):
                self.send_json({"ok": False, "error": "Unauthorized"}, 401)
                return
            with STATE_LOCK:
                state = load_shared_state()
                res = apply_responder_action(state, body)
                if not res.get("ok"):
                    self.send_json(res, 400)
                    return
                save_shared_state(state)
                self.send_json({"ok": True, "kvConfigured": True, "state": public_state(state)}, 200)
            return

        self.send_json({"error": "Endpoint not found"}, 404)


def main():
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8000
    server = ThreadingHTTPServer(("127.0.0.1", port), NordSecoursHandler)
    print(f"NordSecours disponible sur http://127.0.0.1:{port}")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nArrêt du serveur.")
        server.server_close()


if __name__ == "__main__":
    main()
