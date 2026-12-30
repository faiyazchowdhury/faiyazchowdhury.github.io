// Two phones, one game. ChessLink keeps a direct (WebRTC) connection between the phone that made the
// invite (the host) and the one that opened it (the guest). PeerJS's free public server only introduces them.
//
// Phones cut connections whenever the page goes into the background (to send the invite, say), so both
// sides keep retrying until close() is called.
//
//   new ChessLink({ role: "host" | "guest", code, token, onStatus(s), onMessage(msg), onReady() })
//   link.why explains a wait: "away" (the host's game isn't open), "asleep" (open, but not answering),
//   "joining" (found each other), "blocked" (found each other, but a network stops the direct connection)
//   status: "connecting" (reaching the server), "waiting" (for the other phone), "on", "taken", "failed"
(function () {
  var PREFIX = "stochess-", loading;
  function load() {
    if (window.Peer) return Promise.resolve();
    return loading || (loading = new Promise(function (ok, no) {
      var s = document.createElement("script");
      s.src = "peerjs.min.js"; s.onload = ok;
      s.onerror = function () { loading = null; s.remove(); no(new Error("load")); };
      document.head.appendChild(s);
    }));
  }

  function ChessLink(o) {
    this.o = o; this.run = 0; this.conn = null; this.peer = null; this.last = 0; this.tries = 0; this.dead = false; this.status = "";
    var self = this;
    this.beat = setInterval(function () {
      if (!self.conn) return;
      if (Date.now() - self.last > 13000) self.lost();
      else self.raw({ t: "ping" });
    }, 4000);
    this.wake = function () {
      if (document.visibilityState === "hidden" || self.dead) return;
      // Back from the background: the old connection is probably gone.
      if (!self.conn || Date.now() - self.last > 6000) self.start();
    };
    document.addEventListener("visibilitychange", this.wake);
    window.addEventListener("online", this.wake);
    this.start();
  }
  ChessLink.prototype.set = function (s) { if (s !== this.status) { this.status = s; this.o.onStatus(s); } };
  ChessLink.prototype.because = function (w) { if (w !== this.why) { this.why = w; this.o.onStatus(this.status); } };
  ChessLink.prototype.raw = function (m) { try { if (this.conn && this.conn.open) this.conn.send(m); } catch (e) {} };
  ChessLink.prototype.send = function (m) { this.raw(m); };
  ChessLink.prototype.drop = function () {
    var c = this.conn, p = this.peer;
    this.conn = this.peer = null;
    try { if (c) c.close(); } catch (e) {}
    try { if (p) p.destroy(); } catch (e) {}
  };
  ChessLink.prototype.retry = function (ms) {
    var self = this, run = ++this.run; // anything still pending from the old attempt is now ignored
    this.drop();
    setTimeout(function () { if (!self.dead && run === self.run) self.start(); }, ms);
  };
  ChessLink.prototype.lost = function () {
    if (this.dead) return;
    if (this.o.role === "host") { // stay reachable, the guest will call back
      var c = this.conn; this.conn = null;
      try { if (c) c.close(); } catch (e) {}
      if (!this.peer || this.peer.disconnected || this.peer.destroyed) this.retry(500);
      this.set("waiting");
    } else { this.set("waiting"); this.retry(800); }
  };
  ChessLink.prototype.start = function () {
    var self = this, run = ++this.run, host = this.o.role === "host";
    function live() { return !self.dead && run === self.run; }
    this.drop();
    if (this.status !== "waiting") this.set("connecting");
    load().then(function () {
      if (!live()) return;
      // A phone that was in the background leaves its old connection behind on the server for up to 90 seconds.
      // The same token lets the host take its name back at once instead of waiting that out.
      var opts = Object.assign({}, window.PEER_OPTIONS); if (host) opts.token = self.o.token;
      var p = self.peer = host ? new window.Peer(PREFIX + self.o.code, opts) : new window.Peer(opts);
      p.on("open", function () {
        if (!live()) return;
        self.set("waiting");
        if (host) return;
        var c = p.connect(PREFIX + self.o.code, { reliable: true, serialization: "json" });
        self.wire(c, live);
        setTimeout(function () {
          if (!live() || self.conn) return;
          self.tries++;
          self.because(c.peerConnection && c.peerConnection.remoteDescription ? "blocked" : "asleep");
          if (self.tries >= 3) self.set("failed");
          self.retry(1500);
        }, 12000);
      });
      if (host) p.on("connection", function (c) { 
        if (!live()) { c.close(); return; }
        self.wire(c, live);
        if (self.conn) return;
        if (self.why !== "blocked") self.because("joining");
        setTimeout(function () { if (live() && !self.conn && !c.open) self.because("blocked"); }, 12000);
      });
      p.on("disconnected", function () {
        // Lost the introduction server. A running game doesn't need it, but the host must stay findable.
        if (!live() || p.destroyed) return;
        setTimeout(function () { if (live() && !p.destroyed && p.disconnected) { try { p.reconnect(); } catch (e) { self.retry(3000); } } }, 2000);
      });
      p.on("error", function (e) {
        if (!live()) return;
        if (e.type === "browser-incompatible") { self.set("failed"); return; }
        if (e.type === "webrtc" || (self.conn && self.conn.open)) return;
        if (e.type === "peer-unavailable") { self.set("waiting"); self.because("away"); self.retry(3000); return; }
        if (e.type !== "unavailable-id") self.set("connecting"); // else: our own previous connection is still timing out
        self.retry(4000);
      });
    }, function () { if (live()) { self.set("connecting"); self.retry(4000); } });
  };
  ChessLink.prototype.wire = function (c, live) {
    var self = this, host = this.o.role === "host", seated = false;
    function sit() { // this connection is now the game's connection
      var old = self.conn; self.conn = c; seated = true; self.last = Date.now(); self.tries = 0;
      if (old && old !== c) try { old.close(); } catch (e) {}
      self.why = ""; self.set("on"); self.o.onReady();
    }
    c.on("open", function () { if (live() && !host) c.send({ t: "hello", token: self.o.token }); });
    c.on("data", function (m) {
      if (!live() || !m || typeof m !== "object") return;
      if (!seated) {
        if (host && m.t === "hello" && typeof m.token === "string" && m.token.length < 60) {
          // The first phone to open the invite gets the seat. Others are turned away.
          if (self.o.seat(m.token)) { c.send({ t: "welcome" }); sit(); }
          else { c.send({ t: "taken" }); setTimeout(function () { c.close(); }, 1000); }
        } else if (!host && m.t === "welcome") sit();
        else if (!host && m.t === "taken") { self.set("taken"); self.dead = true; self.drop(); }
        return;
      }
      if (c !== self.conn) return;
      self.last = Date.now();
      if (m.t !== "ping") self.o.onMessage(m);
    });
    c.on("close", function () { if (live() && c === self.conn) self.lost(); });
  };
  ChessLink.prototype.close = function () {
    var self = this;
    this.dead = true; this.run++;
    clearInterval(this.beat);
    document.removeEventListener("visibilitychange", this.wake);
    window.removeEventListener("online", this.wake);
    setTimeout(function () { self.drop(); }, 300); // let a last message out
  };
  window.ChessLink = ChessLink;
})();
