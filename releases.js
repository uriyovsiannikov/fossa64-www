"use strict";

const repository = "uriyovsiannikov/fossa64";
const statusLine = document.querySelector("#news-status");
const list = document.querySelector("#news-list");

async function loadReleases() {
  const request = new AbortController();
  const timer = setTimeout(() => request.abort(), 10000);
  statusLine.textContent = "Checking GitHub for releases…";
  try {
    const response = await fetch(
      `https://api.github.com/repos/${repository}/releases?per_page=10`,
      { headers: { Accept: "application/vnd.github+json" }, signal: request.signal }
    );
    if (!response.ok) throw new Error("Release feed unavailable");
    const releases = await response.json();
    for (const release of releases) {
      const tag = release.tag_name;
      if (release.draft || typeof tag !== "string" || !tag) continue;
      const item = document.createElement("li");
      const date = new Date(release.published_at);
      if (release.published_at && !Number.isNaN(date.getTime())) {
        const time = document.createElement("time");
        time.dateTime = date.toISOString().slice(0, 10);
        time.textContent = time.dateTime;
        item.append(time, "  ");
      }
      const link = document.createElement("a");
      link.href = `https://github.com/${repository}/releases/tag/${encodeURIComponent(tag)}`;
      link.textContent = tag;
      item.append(link);
      if (release.prerelease) item.append(" (pre-release)");
      list.append(item);
    }
    statusLine.textContent = list.childElementCount ? "" : "No published releases yet.";
  } catch {
    statusLine.textContent = "The release feed is unavailable. Use the GitHub archive below.";
  } finally {
    clearTimeout(timer);
  }
}

loadReleases();
